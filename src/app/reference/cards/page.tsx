import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { REFERENCE_CARDS, getReferenceCard } from '@/lib/reference';
import type { ReferenceCard } from '@/lib/reference';
import { notFound } from 'next/navigation';
import ReferenceCards from '@/components/ReferenceCards';

interface CardWithContent extends ReferenceCard {
  content: string;
}

const cardsDirectory = path.join(process.cwd(), 'content/reference/cards');

function getCardContent(slug: string) {
  const fullPath = path.join(cardsDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;
  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { content } = matter(fileContents);
  return content;
}

export default async function CardsPage() {
  const cardsWithContent: CardWithContent[] = REFERENCE_CARDS.map((card) => {
    const content = getCardContent(card.slug);
    return { ...card, content };
  }).filter((c): c is CardWithContent => c.content !== null);

  if (cardsWithContent.length === 0) notFound();

  return <ReferenceCards cards={cardsWithContent} />;
}
