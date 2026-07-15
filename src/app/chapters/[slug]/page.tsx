import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { CHAPTERS, getChapter, getNextChapter, getPreviousChapter } from '@/lib/chapters';
import { notFound } from 'next/navigation';
import ChapterContent from '@/components/ChapterContent';

const chaptersDirectory = path.join(process.cwd(), 'content/chapters');

export async function generateStaticParams() {
  return CHAPTERS.map((chapter) => ({
    slug: chapter.slug,
  }));
}

async function getChapterContent(slug: string) {
  const fullPath = path.join(chaptersDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { data, content } = matter(fileContents);
  return { data, content };
}

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getChapter(slug);

  if (!chapter) {
    notFound();
  }

  const chapterContent = await getChapterContent(slug);

  if (!chapterContent) {
    notFound();
  }

  const nextChapter = getNextChapter(slug);
  const prevChapter = getPreviousChapter(slug);

  return (
    <ChapterContent
      chapter={chapter}
      markdownContent={chapterContent.content}
      nextChapter={nextChapter ? { number: nextChapter.number, title: nextChapter.title, slug: nextChapter.slug } : undefined}
      prevChapter={prevChapter ? { number: prevChapter.number, title: prevChapter.title, slug: prevChapter.slug } : undefined}
    />
  );
}
