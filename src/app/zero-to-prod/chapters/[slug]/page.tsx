import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { CHAPTERS_ZTP, getChapterZTP, getNextChapterZTP, getPreviousChapterZTP } from '@/lib/chapters-zero-to-prod';
import { notFound } from 'next/navigation';
import ChapterContent from '@/components/ChapterContent';

const chaptersDirectory = path.join(process.cwd(), 'content/zero-to-prod');

export async function generateStaticParams() {
  return CHAPTERS_ZTP.map((chapter) => ({
    slug: chapter.slug,
  }));
}

async function getChapterContent(slug: string) {
  const fullPath = path.join(chaptersDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath) || slug.startsWith('ch')) {
    const altPath = path.join(chaptersDirectory, `ch${String(getChapterZTP(slug)?.number).padStart(2, '0')}-${slug}.md`);
    if (fs.existsSync(altPath)) {
      const fileContents = fs.readFileSync(altPath, 'utf8');
      const { data, content } = matter(fileContents);
      return { data, content };
    }
    return null;
  }
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);
  return { data, content };
}

async function findChapterFile(slug: string): Promise<string | null> {
  const chapter = getChapterZTP(slug);
  if (!chapter) return null;

  const patterns = [
    path.join(chaptersDirectory, `${slug}.md`),
    path.join(chaptersDirectory, `ch${String(chapter.number).padStart(2, '0')}-${slug}.md`),
  ];

  for (const p of patterns) {
    if (fs.existsSync(p)) return p;
  }

  const files = fs.readdirSync(chaptersDirectory);
  const match = files.find(f => f.endsWith(`${slug}.md`));
  return match ? path.join(chaptersDirectory, match) : null;
}

export default async function ZeroToProdChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getChapterZTP(slug);

  if (!chapter) {
    notFound();
  }

  const filePath = await findChapterFile(slug);
  if (!filePath) {
    notFound();
  }

  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { content } = matter(fileContents);

  const nextChapter = getNextChapterZTP(slug);
  const prevChapter = getPreviousChapterZTP(slug);

  return (
    <ChapterContent
      chapter={{
        number: chapter.number,
        title: chapter.title,
        subtitle: chapter.subtitle,
        description: chapter.description,
        estimatedTime: chapter.estimatedTime,
        difficulty: chapter.difficulty as 'Beginner' | 'Intermediate' | 'Advanced',
        prerequisites: chapter.prerequisites,
        learningObjectives: chapter.learningObjectives,
        keyConcepts: chapter.keyConcepts,
        slug: chapter.slug,
      }}
      markdownContent={content}
      nextChapter={nextChapter ? { number: nextChapter.number, title: nextChapter.title, slug: nextChapter.slug } : undefined}
      prevChapter={prevChapter ? { number: prevChapter.number, title: prevChapter.title, slug: prevChapter.slug } : undefined}
    />
  );
}
