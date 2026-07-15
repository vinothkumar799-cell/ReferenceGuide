import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { TOOLS_DATA, getTool } from '@/lib/tools-data';
import { notFound } from 'next/navigation';
import ToolContent from '@/components/ToolContent';

const toolsDirectory = path.join(process.cwd(), 'content/tools');

export async function generateStaticParams() {
  return TOOLS_DATA.map((tool) => ({
    slug: tool.slug,
  }));
}

function getToolContent(slug: string) {
  const fullPath = path.join(toolsDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { content } = matter(fileContents);
  return content;
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);

  if (!tool) {
    notFound();
  }

  const markdownContent = getToolContent(slug);

  if (!markdownContent) {
    notFound();
  }

  return <ToolContent tool={tool} markdownContent={markdownContent} />;
}
