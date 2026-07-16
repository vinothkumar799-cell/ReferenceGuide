import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { CHEAT_SHEETS, getCheatSheet } from '@/lib/reference';
import { notFound } from 'next/navigation';
import CheatSheetContent from '@/components/CheatSheetContent';

const cheatSheetsDirectory = path.join(process.cwd(), 'content/reference/cheat-sheets');

export async function generateStaticParams() {
  return CHEAT_SHEETS.map((sheet) => ({ slug: sheet.slug }));
}

function getCheatSheetContent(slug: string) {
  const fullPath = path.join(cheatSheetsDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { content } = matter(fileContents);
  return content;
}

export default async function CheatSheetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cheatSheet = getCheatSheet(slug);
  if (!cheatSheet) notFound();

  const markdownContent = getCheatSheetContent(slug);
  if (!markdownContent) notFound();

  return <CheatSheetContent cheatSheet={cheatSheet} markdownContent={markdownContent} />;
}
