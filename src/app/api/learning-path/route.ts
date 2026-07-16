import { NextRequest, NextResponse } from 'next/server';
import { CHAPTERS } from '@/lib/chapters';
import { CHAPTERS_ZTP } from '@/lib/chapters-zero-to-prod';
import { CHAPTERS_JS } from '@/lib/chapters-javascript';
import { CHAPTERS_PY } from '@/lib/chapters-python';

export const dynamic = 'force-dynamic';

interface ChapterMeta {
  number: number;
  title: string;
  subtitle: string;
  description: string;
  difficulty: string;
  estimatedTime: string;
  prerequisites: string[];
  keyConcepts: string[];
  slug: string;
  bookId: string;
  bookTitle: string;
}

interface LearningPathResponse {
  learningPath: ChapterMeta[][];
  estimatedTotalHours: number;
  pathDescription: string;
}

function getAllChapters(): ChapterMeta[] {
  const all: ChapterMeta[] = [];

  // 1. AI Agents
  CHAPTERS.forEach(c => {
    all.push({
      number: c.number,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      difficulty: c.difficulty,
      estimatedTime: c.estimatedTime,
      prerequisites: c.prerequisites,
      keyConcepts: c.keyConcepts,
      slug: c.slug,
      bookId: 'ai-agents',
      bookTitle: getBookTitle('ai-agents'),
    });
  });

  // 2. Zero to Prod
  CHAPTERS_ZTP.forEach(c => {
    all.push({
      number: c.number,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      difficulty: c.difficulty,
      estimatedTime: c.estimatedTime,
      prerequisites: c.prerequisites,
      keyConcepts: c.keyConcepts,
      slug: c.slug,
      bookId: 'zero-to-prod',
      bookTitle: getBookTitle('zero-to-prod'),
    });
  });

  // 3. JavaScript
  CHAPTERS_JS.forEach(c => {
    all.push({
      number: c.number,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      difficulty: c.difficulty,
      estimatedTime: c.estimatedTime,
      prerequisites: c.prerequisites,
      keyConcepts: c.keyConcepts,
      slug: c.slug,
      bookId: 'javascript',
      bookTitle: getBookTitle('javascript'),
    });
  });

  // 4. Python
  CHAPTERS_PY.forEach(c => {
    all.push({
      number: c.number,
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      difficulty: c.difficulty,
      estimatedTime: c.estimatedTime,
      prerequisites: c.prerequisites,
      keyConcepts: c.keyConcepts,
      slug: c.slug,
      bookId: 'python',
      bookTitle: getBookTitle('python'),
    });
  });

  return all.sort((a, b) => a.number - b.number);
}

function getBookTitle(bookId: string): string {
  const titles: Record<string, string> = {
    'ai-agents': "AI Developer's Reference Guide",
    'zero-to-prod': 'From Zero to Production',
    'javascript': 'JavaScript Language Mastery',
    'python': 'Python Language Mastery',
  };
  return titles[bookId] || bookId;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const goal = searchParams.get('goal') || 'full-stack';
  const experience = searchParams.get('experience') || 'beginner';
  const bookId = searchParams.get('book') || 'ai-agents';

  const allChapters = getAllChapters().filter(c => c.bookId === bookId);

  if (allChapters.length === 0) {
    return NextResponse.json({ error: 'No chapters found' }, { status: 404 });
  }

  const beginner = allChapters.filter(c => c.difficulty === 'Beginner');
  const intermediate = allChapters.filter(c => c.difficulty === 'Intermediate');
  const advanced = allChapters.filter(c => c.difficulty === 'Advanced');

  let pathDescription: string;
  let learningPath: ChapterMeta[][];

  if (experience === 'beginner') {
    pathDescription = `You're starting as a beginner with the goal of "${goal}". We recommend starting with beginner-friendly chapters, then progressing to intermediate and advanced topics.`;
    learningPath = [
      ...allChapters.filter(c => c.difficulty === 'Beginner').map(c => [c]),
      ...allChapters.filter(c => c.difficulty === 'Intermediate').map(c => [c]),
      ...allChapters.filter(c => c.difficulty === 'Advanced').map(c => [c]),
    ];
  } else if (experience === 'intermediate') {
    pathDescription = `With intermediate experience, you can skip basic chapters and focus on intermediate concepts, then advanced topics.`;
    learningPath = [
      ...allChapters.filter(c => c.difficulty === 'Intermediate').map(c => [c]),
      ...allChapters.filter(c => c.difficulty === 'Advanced').map(c => [c]),
    ];
  } else {
    pathDescription = `As an experienced developer, dive directly into advanced topics and specialized chapters.`;
    learningPath = [
      ...allChapters.filter(c => c.difficulty === 'Advanced').map(c => [c]),
      ...allChapters.filter(c => c.difficulty === 'Intermediate').map(c => [c]),
    ];
  }

  if (learningPath.length === 0) {
    learningPath = allChapters.map(c => [c]);
    pathDescription = `Explore all ${allChapters.length} chapters in sequence.`;
  }

  const estimatedHours = allChapters.reduce((sum, c) => {
    const match = c.estimatedTime.match(/(\d+(?:\.\d+)?)\s*(hour|hr|min)/i);
    if (match) {
      const val = parseFloat(match[1]);
      return sum + (match[2].toLowerCase().startsWith('h') ? val * 60 : val);
    }
    return sum + 60;
  }, 0);

  return NextResponse.json({
    goal,
    experience,
    book: bookId,
    bookTitle: getBookTitle(bookId),
    learningPath,
    estimatedTotalHours: Math.round(estimatedHours / 60 * 10) / 10,
    pathDescription,
    totalChapters: allChapters.length,
  } as LearningPathResponse);
}