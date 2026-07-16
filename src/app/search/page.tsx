'use client';

import React, { Suspense, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, FileText, ArrowRight, X } from 'lucide-react';
import { CHAPTERS } from '@/lib/chapters';
import { CHAPTERS_ZTP } from '@/lib/chapters-zero-to-prod';
import { CHAPTERS_JS } from '@/lib/chapters-javascript';
import { CHAPTERS_PY } from '@/lib/chapters-python';
import { formatChapterNumber } from '@/lib/books';
import { cn } from '@/lib/utils';

interface GlossaryEntry {
  term: string;
  definition: string;
  letter: string;
}

function parseGlossary(markdown: string): GlossaryEntry[] {
  const entries: GlossaryEntry[] = [];
  const lines = markdown.split('\n');
  let currentLetter = '';
  let pendingTerm: string | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const letterMatch = line.match(/^##\s+(\w)/);
    if (letterMatch) {
      currentLetter = letterMatch[1].toUpperCase();
      pendingTerm = null;
      continue;
    }

    const termMatch = line.match(/^\*\*(.+?)\*\*/);
    if (termMatch) {
      const term = termMatch[1].trim();
      const afterBold = line.substring(termMatch[0].length).trim();
      const separatorMatch = afterBold.match(/^[—–:-]\s*(.+)$/);

      if (separatorMatch) {
        const def = separatorMatch[1].trim();
        entries.push({ term, definition: def, letter: currentLetter });
        pendingTerm = null;
      } else {
        pendingTerm = term;
      }
      continue;
    }

    if (pendingTerm && line.startsWith(':')) {
      const def = line.substring(1).trim();
      entries.push({ term: pendingTerm, definition: def, letter: currentLetter });
      pendingTerm = null;
    }
  }
  return entries;
}

interface SearchResult {
  chapterNumber: number;
  chapterTitle: string;
  chapterSlug: string;
  chapterPrefix: string;
  section: string;
  snippet: string;
  matches: number;
  bookTitle: string;
}

interface BookConfig {
  chapters: typeof CHAPTERS;
  contentDir: string;
  apiRoute: string;
  chaptersRoute: string;
  storageKey: string;
  slugPrefix: string;
  title: string;
}

const BOOKS: BookConfig[] = [
  {
    chapters: CHAPTERS,
    contentDir: 'chapters',
    apiRoute: '/api/chapter-content',
    chaptersRoute: '/chapters',
    storageKey: 'completedChapters',
    slugPrefix: '',
    title: "AI Developer's Guide",
  },
  {
    chapters: CHAPTERS_ZTP,
    contentDir: 'zero-to-prod',
    apiRoute: '/api/zero-to-prod/chapter-content',
    chaptersRoute: '/zero-to-prod/chapters',
    storageKey: 'completedChaptersZTP',
    slugPrefix: 'zero-to-prod-',
    title: 'Zero to Production',
  },
  {
    chapters: CHAPTERS_JS,
    contentDir: 'javascript/chapters',
    apiRoute: '/api/javascript/chapter-content',
    chaptersRoute: '/javascript/chapters',
    storageKey: 'completedChaptersJS',
    slugPrefix: 'javascript-',
    title: 'JavaScript',
  },
  {
    chapters: CHAPTERS_PY,
    contentDir: 'python/chapters',
    apiRoute: '/api/python/chapter-content',
    chaptersRoute: '/python/chapters',
    storageKey: 'completedChaptersPY',
    slugPrefix: 'python-',
    title: 'Python',
  },
];

function SearchPageInner() {
  const searchParams = useSearchParams();
  const bookParam = searchParams.get('book');

  const initialBookFilter = bookParam === 'zero-to-prod' ? 'zero-to-prod' : 'all';

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [allContent, setAllContent] = useState<Record<string, string>>({});
  const [bookFilter, setBookFilter] = useState(initialBookFilter);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeBooks = bookFilter === 'all' ? BOOKS : BOOKS.filter(b => {
    if (bookFilter === 'javascript') return b.slugPrefix === 'javascript-';
    if (bookFilter === 'python') return b.slugPrefix === 'python-';
    if (bookFilter === 'zero-to-prod') return b.slugPrefix === 'zero-to-prod-';
    if (bookFilter === 'ai-agents') return !b.slugPrefix;
    return false;
  });

  useEffect(() => {
    async function loadContent() {
      try {
        const res = await fetch('/search-index.json');
        if (res.ok) {
          const data = await res.json();
          setAllContent(data);
        }
      } catch {
        // silently fail
      }
      setLoaded(true);
    }
    loadContent();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!query.trim() || !loaded) {
      setResults([]);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      const found: SearchResult[] = [];

      for (const book of activeBooks) {
        for (const chapter of book.chapters) {
          const key = `${book.slugPrefix}${chapter.slug}`;
          const content = allContent[key];
          if (!content) continue;

          const lower = content.toLowerCase();
          if (!lower.includes(q)) continue;

          const sections = content.split(/^## /m);
          let totalMatches = 0;

          for (const section of sections) {
            if (!section.toLowerCase().includes(q)) continue;
            const sectionTitle = section.split('\n')[0].trim() || '(top)';

            const idx = section.toLowerCase().indexOf(q);
            const start = Math.max(0, idx - 40);
            const end = Math.min(section.length, idx + q.length + 40);
            const snippet = (start > 0 ? '...' : '') +
              section.substring(start, end).replace(/\n/g, ' ') +
              (end < section.length ? '...' : '');

            const matchCount = section.toLowerCase().split(q).length - 1;
            totalMatches += matchCount;

            found.push({
              chapterNumber: (chapter as any).number,
              chapterTitle: (chapter as any).title,
              chapterSlug: (chapter as any).slug,
              chapterPrefix: book.chaptersRoute,
              section: sectionTitle,
              snippet,
              matches: matchCount,
              bookTitle: book.title,
            });
          }
        }
      }

      // Search glossary terms
      const glossaryMarkdown = allContent['glossary'];
      if (glossaryMarkdown && (bookFilter === 'all' || bookFilter === 'ai-agents')) {
        const glossaryEntries = parseGlossary(glossaryMarkdown);
        for (const entry of glossaryEntries) {
          const termLower = entry.term.toLowerCase();
          const defLower = entry.definition.toLowerCase();
          
          if (termLower.includes(q) || defLower.includes(q)) {
            let matches = 0;
            matches += termLower.split(q).length - 1;
            matches += defLower.split(q).length - 1;
            
            const termSlug = entry.term.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            found.push({
              chapterNumber: 0,
              chapterTitle: entry.term,
              chapterSlug: `glossary#term-${termSlug}`,
              chapterPrefix: '/reference',
              section: 'Glossary Definition',
              snippet: entry.definition,
              matches,
              bookTitle: 'Glossary',
            });
          }
        }
      }

      setResults(found.sort((a, b) => b.matches - a.matches).slice(0, 20));
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, allContent, loaded, activeBooks, bookFilter]);

  return (
    <div className="min-h-[calc(100vh-64px)] bg-textbook-bg transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-2">
            Search
          </h1>
          <p className="text-textbook-muted">Search across all chapters in both textbooks</p>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setBookFilter('all')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
              bookFilter === 'all'
                ? "bg-primary-600 border-primary-600 text-white"
                : "bg-textbook-card border-textbook-border text-textbook-muted hover:text-textbook-text"
            )}
          >
            All Books
          </button>
          <button
            onClick={() => setBookFilter('ai-agents')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
              bookFilter === 'ai-agents'
                ? "bg-primary-600 border-primary-600 text-white"
                : "bg-textbook-card border-textbook-border text-textbook-muted hover:text-textbook-text"
            )}
          >
            AI Guide
          </button>
          <button
            onClick={() => setBookFilter('zero-to-prod')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
              bookFilter === 'zero-to-prod'
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-textbook-card border-textbook-border text-textbook-muted hover:text-textbook-text"
            )}
          >
            Zero to Prod
          </button>
          <button
            onClick={() => setBookFilter('javascript')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
              bookFilter === 'javascript'
                ? "bg-amber-600 border-amber-600 text-white"
                : "bg-textbook-card border-textbook-border text-textbook-muted hover:text-textbook-text"
            )}
          >
            JavaScript
          </button>
          <button
            onClick={() => setBookFilter('python')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border",
              bookFilter === 'python'
                ? "bg-blue-600 border-blue-600 text-white"
                : "bg-textbook-card border-textbook-border text-textbook-muted hover:text-textbook-text"
            )}
          >
            Python
          </button>
        </div>

        <div className="relative mb-8">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-textbook-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for concepts, code, tools..."
            className="w-full pl-12 pr-12 py-4 rounded-xl border border-textbook-border bg-textbook-card text-textbook-text placeholder:text-textbook-muted focus:outline-none focus:ring-2 focus:ring-primary-500 text-lg shadow-sm transition-all"
            autoFocus
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {query ? (
              <button
                onClick={() => setQuery('')}
                className="text-textbook-muted hover:text-textbook-text transition-colors p-1"
                aria-label="Clear search"
              >
                <X className="w-5 h-5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-textbook-border bg-textbook-bg px-1.5 font-mono text-[10px] font-medium text-textbook-muted shadow-sm">
                /
              </kbd>
            )}
          </div>
        </div>

        {!loaded && query && (
          <p className="text-textbook-muted text-center py-8">Loading search index...</p>
        )}

        {loading && (
          <p className="text-textbook-muted text-center py-8">Searching...</p>
        )}

        {!loading && query && results.length === 0 && loaded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <SearchIcon className="w-16 h-16 text-textbook-border mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-textbook-text mb-2">No results found</h2>
            <p className="text-textbook-muted">Try different keywords or browse chapters directly.</p>
          </motion.div>
        )}

        {results.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-textbook-muted mb-2">
              Found {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;{query}&rdquo;
            </p>
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {results.map((result, idx) => (
                  <motion.div
                    key={`${result.chapterPrefix}-${result.chapterSlug}-${result.section}-${idx}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.4) }}
                  >
                    <Link
                      href={`${result.chapterPrefix}/${result.chapterSlug}`}
                      className="block card p-5 hover:shadow-lg transition-all group border-textbook-border bg-textbook-card"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2 text-sm text-textbook-muted mb-1">
                          <FileText className="w-4 h-4 text-primary-500" />
                          <span>{result.bookTitle === 'Glossary' ? `Glossary: ${result.chapterTitle}` : `Chapter ${formatChapterNumber(result.bookTitle === 'Zero to Production' ? 'zero-to-prod' : 'ai-agents', result.chapterNumber)}: ${result.chapterTitle}`}</span>
                          <span className="text-xs px-1.5 py-0.5 bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 rounded font-medium">
                            {result.matches} match{result.matches !== 1 ? 'es' : ''}
                          </span>
                          <span className={cn(
                            "text-[10px] px-1.5 py-0.5 rounded font-medium",
                            result.bookTitle === 'Zero to Production'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : result.bookTitle === 'JavaScript'
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                              : result.bookTitle === 'Python'
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                              : result.bookTitle === 'Glossary'
                              ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                              : 'bg-primary-100 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300'
                          )}>
                            {result.bookTitle}
                          </span>
                        </div>
                        <ArrowRight className="w-5 h-5 text-textbook-border group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors flex-shrink-0" />
                      </div>
                      <p className="text-sm font-semibold text-textbook-text mb-1">
                        {result.section}
                      </p>
                      <p className="text-sm text-textbook-muted line-clamp-2 leading-relaxed">
                        {result.snippet}
                      </p>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {!query && loaded && (
          <div className="text-center py-16">
            <SearchIcon className="w-16 h-16 text-textbook-border mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-textbook-text mb-2">Search Both Textbooks</h2>
            <p className="text-textbook-muted max-w-md mx-auto">
              Find concepts, code examples, tools, and more across all chapters.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {['API', 'React', 'Docker', 'PostgreSQL', 'JWT', 'testing', 'deployment', 'Node.js', 'CI/CD'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-3 py-1.5 bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 rounded-full text-xs font-semibold hover:bg-primary-100 dark:hover:bg-primary-900 border border-primary-200 dark:border-primary-900/50 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[calc(100vh-64px)] bg-textbook-bg transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-textbook-muted text-center py-8">Loading search...</p>
        </div>
      </div>
    }>
      <SearchPageInner />
    </Suspense>
  );
}
