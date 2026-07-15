import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { CHAPTERS_JS, getChapterJS, getNextChapterJS, getPreviousChapterJS } from '@/lib/chapters-javascript';
import { notFound } from 'next/navigation';
import ChapterContent from '@/components/ChapterContent';

const chaptersDirectory = path.join(process.cwd(), 'content/javascript/chapters');

export async function generateStaticParams() {
  return CHAPTERS_JS.map((chapter) => ({
    slug: chapter.slug,
  }));
}

export default async function JavaScriptChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const chapter = getChapterJS(slug);

  if (!chapter) {
    notFound();
  }

  const fullPath = path.join(chaptersDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    notFound();
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { content } = matter(fileContents);

  const nextChapter = getNextChapterJS(slug);
  const prevChapter = getPreviousChapterJS(slug);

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
