export interface Book {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  slug: string;
  chapterPrefix: string;
  chaptersRoute: string;
  apiRoute: string;
  estimatedHours: number;
  chapterCount: number;
  numberPrefix: string;
}

export function formatChapterNumber(bookId: string, num: number): string {
  const prefix =
    bookId === 'zero-to-prod' ? 'ZP' :
    bookId === 'javascript' ? 'JS' :
    bookId === 'python' ? 'PY' :
    'AI';
  return `${prefix}-${String(num).padStart(2, '0')}`;
}

export const BOOKS: Book[] = [
  {
    id: 'ai-agents',
    title: "AI Developer's Reference Guide",
    subtitle: 'Build Production-Grade Software with AI Agents',
    description: 'A complete textbook for beginners. Learn to orchestrate specialized AI agents to architect, code, test, deploy, and operate real applications — from prototype to production.',
    slug: '/',
    chapterPrefix: '',
    chaptersRoute: '/chapters',
    apiRoute: '/api/chapter-content',
    estimatedHours: 60,
    chapterCount: 24,
    numberPrefix: 'AI',
  },
  {
    id: 'zero-to-prod',
    title: 'From Zero to Production',
    subtitle: 'The Complete Blueprint for Building Web & Mobile Apps',
    description: 'A comprehensive reference for complete beginners. Master frontend, backend, database, DevOps, and deployment — from a blank folder to a live, production-grade application.',
    slug: '/zero-to-prod',
    chapterPrefix: 'zero-to-prod',
    chaptersRoute: '/zero-to-prod/chapters',
    apiRoute: '/api/zero-to-prod/chapter-content',
    estimatedHours: 80,
    chapterCount: 26,
    numberPrefix: 'ZP',
  },
  {
    id: 'javascript',
    title: 'JavaScript Language Mastery',
    subtitle: 'From Variables to Production Patterns',
    description: 'A complete JavaScript learning path — from your first script to modern design patterns, bundlers, and testing. Covers browser APIs, Node.js, and the async event loop.',
    slug: '/javascript',
    chapterPrefix: 'javascript',
    chaptersRoute: '/javascript/chapters',
    apiRoute: '/api/javascript/chapter-content',
    estimatedHours: 17,
    chapterCount: 12,
    numberPrefix: 'JS',
  },
  {
    id: 'python',
    title: 'Python Language Mastery',
    subtitle: 'From First Script to Automation & APIs',
    description: 'A complete Python learning path — from your first program to automation scripts, web scraping, and API clients. Covers OOP, the standard library, and pytest.',
    slug: '/python',
    chapterPrefix: 'python',
    chaptersRoute: '/python/chapters',
    apiRoute: '/api/python/chapter-content',
    estimatedHours: 17,
    chapterCount: 12,
    numberPrefix: 'PY',
  },
];

export function getBookByPath(pathname: string): Book {
  if (pathname.startsWith('/python')) return BOOKS[3];
  if (pathname.startsWith('/javascript')) return BOOKS[2];
  if (pathname.startsWith('/zero-to-prod')) return BOOKS[1];
  return BOOKS[0];
}
