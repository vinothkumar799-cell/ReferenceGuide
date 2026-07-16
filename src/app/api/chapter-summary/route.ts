import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export const dynamic = 'force-dynamic';

interface SummaryResult {
  summary: string;
  keyTakeaways: string[];
  difficulty: string;
  estimatedTime: string;
  prerequisites: string[];
}

const BOOK_DIRS: Record<string, string> = {
  'ai-agents': 'content/chapters',
  'zero-to-prod': 'content/zero-to-prod',
  'javascript': 'content/javascript/chapters',
  'python': 'content/python/chapters',
};

function extractKeySections(content: string): { title: string; text: string }[] {
  const sections: { title: string; text: string }[] = [];
  const lines = content.split('\n');
  let currentTitle = 'Introduction';
  let currentText: string[] = [];

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (currentText.length > 0) {
        sections.push({ title: currentTitle, text: currentText.join('\n').trim() });
      }
      currentTitle = line.replace('## ', '').trim();
      currentText = [];
    } else {
      currentText.push(line);
    }
  }
  if (currentText.length > 0) {
    sections.push({ title: currentTitle, text: currentText.join('\n').trim() });
  }

  return sections;
}

function getFrontmatter(bookId: string, slug: string) {
  const dir = path.join(process.cwd(), BOOK_DIRS[bookId] || 'content/chapters');
  const prefix = bookId === 'zero-to-prod' ? 'zero-to-prod-' : bookId === 'javascript' ? 'javascript-' : bookId === 'python' ? 'python-' : '';
  const fileName = slug.replace(prefix, '') + '.md';
  const filePath = path.join(dir, fileName);

  if (!fs.existsSync(filePath)) return null;

  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContents);
  return { frontmatter: data, content };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const bookId = searchParams.get('book') || 'ai-agents';
    const slug = searchParams.get('slug');

    if (!slug) {
      return NextResponse.json({ error: 'Missing slug parameter' }, { status: 400 });
    }

    const chapter = getFrontmatter(bookId, slug);
    if (!chapter) {
      return NextResponse.json({ error: 'Chapter not found' }, { status: 404 });
    }

    const { frontmatter, content } = chapter;
    const sections = extractKeySections(content);

    const title = frontmatter.title || '';
    const subtitle = frontmatter.subtitle || '';

    const summary: SummaryResult = {
      summary: `This chapter covers ${title}${subtitle ? ': ' + subtitle : ''}. ${frontmatter.description || ''}`,
      keyTakeaways: frontmatter.learningObjectives || [],
      difficulty: frontmatter.difficulty || 'Beginner',
      estimatedTime: frontmatter.estimatedTime || '1 hour',
      prerequisites: frontmatter.prerequisites || [],
    };

    return NextResponse.json({
      chapterNumber: frontmatter.number || null,
      title: title || null,
      subtitle: subtitle || null,
      summary,
      sections: sections.map(s => ({
        title: s.title,
        preview: s.text.substring(0, 200),
      })),
      keyConcepts: frontmatter.keyConcepts || [],
    });
  } catch (error) {
    console.error('Chapter summary error:', error);
    return NextResponse.json({ error: 'Failed to generate chapter summary' }, { status: 500 });
  }
}