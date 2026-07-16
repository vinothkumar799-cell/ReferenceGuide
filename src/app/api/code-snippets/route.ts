import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export const dynamic = 'force-dynamic';

interface CodeSnippet {
  id: string;
  code: string;
  language: string;
  context: string;
  chapterSlug: string;
  chapterTitle: string;
  chapterNumber: number;
  bookId: string;
  lineCount: number;
  hasFunction: boolean;
  hasClass: boolean;
  hasImport: boolean;
  tags: string[];
}

function extractCodeSnippets(content: string): { code: string; language: string }[] {
  const snippets: { code: string; language: string }[] = [];
  const regex = /```(\w*)\n([\s\S]*?)```/g;
  let match;

  while ((match = regex.exec(content)) !== null) {
    const language = match[1] || 'text';
    const code = match[2].trim();
    if (code.length > 20 && !code.startsWith('$ ') && !code.startsWith('> ')) {
      snippets.push({ code, language });
    }
  }

  return snippets;
}

function extractTags(code: string, language: string): string[] {
  const tags: string[] = [];
  tags.push(language);

  if (code.includes('function') || code.includes('=>')) tags.push('function');
  if (code.includes('class ')) tags.push('class');
  if (code.includes('import') || code.includes('require')) tags.push('import');
  if (code.includes('async') || code.includes('await') || code.includes('Promise')) tags.push('async');
  if (code.includes('try') || code.includes('catch')) tags.push('error-handling');
  if (code.includes('for ') || code.includes('while ')) tags.push('loop');
  if (code.includes('if ')) tags.push('conditional');
  if (code.includes('const ') || code.includes('let ') || code.includes('var ')) tags.push('variable');
  if (code.includes('export')) tags.push('export');
  if (code.includes('return ')) tags.push('return');
  if (code.includes('<') && code.includes('>') && (code.includes('div') || code.includes('component'))) tags.push('jsx');
  if (code.includes('http') || code.includes('fetch') || code.includes('axios') || code.includes('request')) tags.push('api');
  if (code.includes('SELECT') || code.includes('INSERT') || code.includes('UPDATE') || code.includes('DELETE') || code.includes('CREATE TABLE')) tags.push('sql');
  if (code.includes('docker') || code.includes('Dockerfile')) tags.push('docker');
  if (code.includes('npm') || code.includes('yarn ') || code.includes('pip ')) tags.push('package-manager');

  return [...new Set(tags)];
}

let cachedSnippets: CodeSnippet[] | null = null;

function loadAllSnippets(): CodeSnippet[] {
  if (cachedSnippets) return cachedSnippets;

  const allSnippets: CodeSnippet[] = [];
  const books: { id: string; dir: string }[] = [
    { id: 'ai-agents', dir: 'content/chapters' },
    { id: 'zero-to-prod', dir: 'content/zero-to-prod' },
    { id: 'javascript', dir: 'content/javascript/chapters' },
    { id: 'python', dir: 'content/python/chapters' },
  ];

  let snippetId = 0;

  for (const { id: bookId, dir } of books) {
    const fullDir = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullDir)) continue;

    const files = fs.readdirSync(fullDir).filter(f => f.endsWith('.md'));
    for (const file of files) {
      try {
        const filePath = path.join(fullDir, file);
        const content = fs.readFileSync(filePath, 'utf8');
        const { data, content: mdContent } = matter(content);
        const slug = file.replace('.md', '');

        const snippets = extractCodeSnippets(mdContent);
        for (const snippet of snippets) {
          const lines = snippet.code.split('\n');
          allSnippets.push({
            id: `snippet-${snippetId++}`,
            code: snippet.code,
            language: snippet.language || 'text',
            context: `${data.title || ''}: ${data.subtitle || ''}`,
            chapterSlug: slug,
            chapterTitle: data.title || file.replace('.md', ''),
            chapterNumber: data.number || 0,
            bookId,
            lineCount: lines.length,
            hasFunction: snippet.code.includes('function') || snippet.code.includes('=>') || snippet.code.includes('def '),
            hasClass: snippet.code.includes('class '),
            hasImport: snippet.code.includes('import') || snippet.code.includes('require'),
            tags: extractTags(snippet.code, snippet.language || 'text'),
          });
        }
      } catch (e) {
        console.error(`Error processing ${file} for ${bookId}:`, e);
      }
    }
  }

  cachedSnippets = allSnippets;
  return allSnippets;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q')?.toLowerCase().trim() || '';
  const language = searchParams.get('language') || '';
  const tag = searchParams.get('tag') || '';
  const book = searchParams.get('book') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = 20;

  try {
    let allSnippets = loadAllSnippets();

    if (query) {
      allSnippets = allSnippets.filter(s =>
        s.code.toLowerCase().includes(query) ||
        s.context.toLowerCase().includes(query) ||
        s.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    if (language) {
      allSnippets = allSnippets.filter(s => s.language === language);
    }

    if (tag) {
      allSnippets = allSnippets.filter(s => s.tags.includes(tag));
    }

    if (book) {
      allSnippets = allSnippets.filter(s => s.bookId === book);
    }

    const total = allSnippets.length;
    const totalPages = Math.ceil(total / pageSize);
    const paged = allSnippets.slice((page - 1) * pageSize, page * pageSize);

    const allLanguages = [...new Set(allSnippets.map(s => s.language))].sort();
    const allTags = [...new Set(allSnippets.flatMap(s => s.tags))].sort();

    return NextResponse.json({
      snippets: paged,
      total,
      page,
      totalPages,
      languages: allLanguages,
      tags: allTags,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load code snippets' }, { status: 500 });
  }
}