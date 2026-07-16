import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

interface SearchResult {
  id: string;
  book: string;
  chapterSlug: string;
  chapterNumber: number;
  chapterTitle: string;
  sectionTitle: string;
  text: string;
  score: number;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function simpleEmbed(text: string): number[] {
  const dims = 128;
  const vec: number[] = new Array(dims).fill(0);
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/);

  let idx = 0;
  for (const word of words) {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = ((hash << 5) - hash) + word.charCodeAt(i);
      hash &= hash;
    }
    const pos = Math.abs(hash) % dims;
    vec[pos] += 1;
    idx++;
  }

  const mag = Math.sqrt(vec.reduce((s, v) => s + v * v, 0));
  if (mag > 0) {
    for (let i = 0; i < dims; i++) vec[i] /= mag;
  }
  return vec;
}

function chunkText(text: string): { sectionTitle: string; text: string }[] {
  const chunks: { sectionTitle: string; text: string }[] = [];
  const sections = text.split(/^#+ /m);

  for (const section of sections) {
    const trimmed = section.trim();
    if (trimmed.length < 50) continue;
    const lines = trimmed.split('\n');
    const sectionTitle = lines[0] || 'General';
    const words = trimmed.split(/\s+/);

    for (let i = 0; i < words.length; i += 200) {
      const chunkText = words.slice(i, i + 200).join(' ');
      chunks.push({ sectionTitle, text: chunkText });
    }
  }

  if (chunks.length === 0) {
    chunks.push({ sectionTitle: 'Full Content', text });
  }
  return chunks;
}

function loadSearchIndex() {
  const indexPath = path.join(process.cwd(), 'public/search-index.json');
  if (!fs.existsSync(indexPath)) return {};
  return JSON.parse(fs.readFileSync(indexPath, 'utf8'));
}

function getChaptersMetadata() {
  return [
    { book: 'ai-agents', dir: path.join(process.cwd(), 'content/chapters'), prefix: '' },
    { book: 'zero-to-prod', dir: path.join(process.cwd(), 'content/zero-to-prod'), prefix: 'zero-to-prod-' },
    { book: 'javascript', dir: path.join(process.cwd(), 'content/javascript/chapters'), prefix: 'javascript-' },
    { book: 'python', dir: path.join(process.cwd(), 'content/python/chapters'), prefix: 'python-' },
  ];
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q')?.trim();
  const book = searchParams.get('book') || 'all';
  const topK = parseInt(searchParams.get('topK') || '8');

  if (!query) {
    return NextResponse.json({ results: [] });
  }

  const index = loadSearchIndex();
  const queryVec = simpleEmbed(query);
  const results: SearchResult[] = [];
  const seen = new Set<string>();

  for (const { book: bookId, dir, prefix } of getChaptersMetadata()) {
    if (book !== 'all' && book !== bookId) continue;
    if (!fs.existsSync(dir)) continue;

    const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
    for (const file of files) {
      const slug = prefix + file.replace('.md', '');
      const content = index[slug];
      if (!content) continue;

      const chunks = chunkText(content);
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const chunkVec = simpleEmbed(chunk.text);
        const score = cosineSimilarity(queryVec, chunkVec);

        if (score > 0.15) {
          const dedupKey = `${slug}-${chunk.sectionTitle}-${Math.floor(chunk.text.length / 50)}`;
          if (!seen.has(dedupKey)) {
            seen.add(dedupKey);
            results.push({
              id: `${slug}-${i}`,
              book: bookId,
              chapterSlug: slug,
              chapterNumber: parseInt(slug.match(/\d+/)?.[0] || '0'),
              chapterTitle: slug.replace(/^[a-z-]+-/, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
              sectionTitle: chunk.sectionTitle,
              text: chunk.text.substring(0, 300),
              score,
            });
          }
        }
      }
    }
  }

  results.sort((a, b) => b.score - a.score);
  const topResults = results.slice(0, topK);

  return NextResponse.json({
    query,
    results: topResults,
    totalResults: results.length,
  });
}

export const maxDuration = 30;