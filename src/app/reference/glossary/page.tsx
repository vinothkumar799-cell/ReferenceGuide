import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { notFound } from 'next/navigation';
import GlossaryContent from '@/components/GlossaryContent';

const glossaryPath = path.join(process.cwd(), 'content/reference/glossary.md');

function getGlossaryContent() {
  if (!fs.existsSync(glossaryPath)) return null;
  const fileContents = fs.readFileSync(glossaryPath, 'utf8');
  const { content } = matter(fileContents);
  return content;
}

export default async function GlossaryPage() {
  const content = getGlossaryContent();
  if (!content) notFound();
  return <GlossaryContent markdownContent={content} />;
}
