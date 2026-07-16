import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export const dynamic = 'force-dynamic';

const BOOK_DIRS: Record<string, { dir: string; prefix: string; title: string }> = {
  'ai-agents': { dir: 'content/chapters', prefix: '', title: "AI Developer's Reference Guide" },
  'zero-to-prod': { dir: 'content/zero-to-prod', prefix: 'zero-to-prod-', title: 'From Zero to Production' },
  'javascript': { dir: 'content/javascript/chapters', prefix: 'javascript-', title: 'JavaScript Language Mastery' },
  'python': { dir: 'content/python/chapters', prefix: 'python-', title: 'Python Language Mastery' },
};

interface ChapterMeta {
  number: number;
  title: string;
  subtitle: string;
  difficulty: string;
  estimatedTime: string;
  prerequisites: string[];
  keyConcepts: string[];
  slug: string;
  bookId: string;
  bookTitle: string;
  bookSlug: string;
}

function loadChapters(bookId: string): ChapterMeta[] {
  const config = BOOK_DIRS[bookId];
  if (!config) return [];

  const fullDir = path.join(process.cwd(), config.dir);
  if (!fs.existsSync(fullDir)) return [];

  const files = fs.readdirSync(fullDir).filter(f => f.endsWith('.md'));
  const chapters: ChapterMeta[] = files.map(f => {
    const filePath = path.join(fullDir, f);
    const content = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(content);
    const slug = config.prefix + f.replace('.md', '');

    return {
      number: data.number || 0,
      title: data.title || '',
      subtitle: data.subtitle || '',
      difficulty: data.difficulty || 'Beginner',
      estimatedTime: data.estimatedTime || '1 hour',
      prerequisites: data.prerequisites || [],
      keyConcepts: data.keyConcepts || [],
      slug,
      bookId,
      bookTitle: config.title,
      bookSlug: config.prefix.replace('-', ''),
    };
  });

  return chapters.sort((a, b) => a.number - b.number);
}

export async function POST(request: NextRequest) {
  try {
    const { completedChapters, currentChapterSlug, bookId = 'ai-agents' } = await request.json();

    const allChapters = loadChapters(bookId);
    const currentChapter = allChapters.find(c => c.slug === currentChapterSlug);

    const completedSlugs = (completedChapters || []) as string[];

    const uncompletedChapters = allChapters.filter(c => !completedSlugs.includes(c.slug));

    const scoredChapters = uncompletedChapters.map(chapter => {
      let score = 0;

      if (currentChapter) {
        const currentIdx = allChapters.findIndex(c => c.slug === currentChapterSlug);
        const chapterIdx = allChapters.findIndex(c => c.slug === chapter.slug);

        if (chapterIdx === currentIdx + 1) score += 50;
        else if (chapterIdx > currentIdx + 1 && chapterIdx <= currentIdx + 3) score += 30;
        else if (chapterIdx > currentIdx + 3) score += 10;

        const sharedPrereqs = chapter.prerequisites.filter(p =>
          currentChapter.keyConcepts.some(k => k.toLowerCase().includes(p.toLowerCase()))
        );
        score += sharedPrereqs.length * 15;

        const sharedConcepts = chapter.keyConcepts.filter(k =>
          currentChapter.keyConcepts.some(ck => ck.toLowerCase() === k.toLowerCase())
        );
        score += sharedConcepts.length * 20;
      }

      if (chapter.difficulty === 'Beginner') score += 5;

      const prevChaptersCount = completedSlugs.filter(slug => {
        const idx = allChapters.findIndex(c => c.slug === slug);
        const chapterIdx = allChapters.findIndex(c => c.slug === chapter.slug);
        return idx < chapterIdx;
      }).length;
      if (prevChaptersCount >= chapter.number - 1) score += 10;
      if (completedSlugs.length >= chapter.number) score += 5;

      return { chapter, score };
    });

    scoredChapters.sort((a, b) => b.score - a.score);

    const recommendations = scoredChapters.slice(0, 5).map(({ chapter, score }) => ({
      ...chapter,
      recommendationScore: Math.round(score),
    }));

    const progress = allChapters.length > 0
      ? Math.round((completedSlugs.length / allChapters.length) * 100)
      : 0;

    const batchRecommendations: { label: string; chapters: ChapterMeta[] }[] = [];

    if (progress < 30) {
      batchRecommendations.push({
        label: 'Foundation Building',
        chapters: allChapters.slice(0, Math.ceil(allChapters.length * 0.3)),
      });
    } else if (progress < 70) {
      batchRecommendations.push({
        label: 'Core Concepts',
        chapters: allChapters.slice(Math.ceil(allChapters.length * 0.3), Math.ceil(allChapters.length * 0.7)),
      });
    } else {
      batchRecommendations.push({
        label: 'Advanced Topics',
        chapters: allChapters.slice(Math.ceil(allChapters.length * 0.7)),
      });
    }

    return NextResponse.json({
      recommendations,
      batchRecommendations,
      progress,
      completedCount: completedSlugs.length,
      totalCount: allChapters.length,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate recommendations' }, { status: 500 });
  }
}