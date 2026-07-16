import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { APPENDICES, getAppendix } from '@/lib/reference';
import { notFound } from 'next/navigation';
import AppendixContent from '@/components/AppendixContent';

const appendicesDirectory = path.join(process.cwd(), 'content/reference/appendices');

export async function generateStaticParams() {
  return APPENDICES.map((app) => ({ slug: app.slug }));
}

function getAppendixContent(slug: string) {
  const fullPath = path.join(appendicesDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { content } = matter(fileContents);
  return content;
}

export default async function AppendixPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const appendix = getAppendix(slug);
  if (!appendix) notFound();

  const markdownContent = getAppendixContent(slug);
  if (!markdownContent) notFound();

  return <AppendixContent appendix={appendix} markdownContent={markdownContent} />;
}
