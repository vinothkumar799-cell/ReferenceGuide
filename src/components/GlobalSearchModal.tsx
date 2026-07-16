'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, FileText, ArrowRight, Sparkles, X } from 'lucide-react';
import { CHAPTERS } from '@/lib/chapters';
import { CHAPTERS_ZTP } from '@/lib/chapters-zero-to-prod';
import { CHAPTERS_JS } from '@/lib/chapters-javascript';
import { CHAPTERS_PY } from '@/lib/chapters-python';
import { formatChapterNumber, BOOKS } from '@/lib/books';
import { useSearchModal } from './SearchContext';
import { cn } from '@/lib/utils';

interface SearchResult {
  chapterNumber: number;
  chapterTitle: string;
  chapterSlug: string;
  chapterPrefix: string;
  section: string;
  snippet: string;
  score: number;
  bookTitle: string;
  type: 'title' | 'subtitle' | 'concept' | 'content' | 'glossary';
}

// Order-based sequence matcher for fuzzy search
function fuzzyMatch(query: string, target: string): { matches: boolean; score: number } {
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  
  if (!q) return { matches: false, score: 0 };
  
  // Exact match
  if (t === q) {
    return { matches: true, score: 1000 };
  }
  
  // Exact substring
  const exactIndex = t.indexOf(q);
  if (exactIndex !== -1) {
    // Score based on position (earlier matches are better)
    const positionBonus = Math.max(0, 100 - exactIndex);
    const lengthRatio = q.length / t.length;
    return { matches: true, score: 500 + positionBonus + lengthRatio * 100 };
  }
  
  // Word-by-word match
  const qWords = q.split(/\s+/);
  const tWords = t.split(/\s+/);
  let matchedWords = 0;
  for (const qw of qWords) {
    if (tWords.some(tw => tw.includes(qw))) {
      matchedWords++;
    }
  }
  if (matchedWords === qWords.length) {
    return { matches: true, score: 300 + (matchedWords * 50) };
  }
  
  // Fuzzy character sequence match
  let queryIdx = 0;
  let targetIdx = 0;
  let sequenceScore = 0;
  let consecutive = 0;
  
  while (queryIdx < q.length && targetIdx < t.length) {
    if (q[queryIdx] === t[targetIdx]) {
      queryIdx++;
      consecutive++;
      sequenceScore += 10 + consecutive * 5;
    } else {
      consecutive = 0;
    }
    targetIdx++;
  }
  
  const matchedAll = queryIdx === q.length;
  // Penalty for distance
  const penalty = (t.length - q.length) * 0.5;
  const finalScore = matchedAll ? sequenceScore - penalty : 0;
  return {
    matches: matchedAll && finalScore > 10,
    score: Math.max(0, finalScore)
  };
}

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

export default function GlobalSearchModal() {
  const { isOpen, closeSearch } = useSearchModal();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [allContent, setAllContent] = useState<Record<string, string>>({});
  const [bookFilter, setBookFilter] = useState<'all' | 'ai-agents' | 'zero-to-prod' | 'javascript' | 'python'>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Fetch search index once when modal is opened or on mount
  useEffect(() => {
    if (!isOpen) return;
    
    async function loadContent() {
      if (loaded) return;
      try {
        const res = await fetch('/search-index.json');
        if (res.ok) {
          const data = await res.json();
          setAllContent(data);
          setLoaded(true);
        }
      } catch (err) {
        console.error('Failed to load search index', err);
      }
    }
    loadContent();
  }, [isOpen, loaded]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      // Reset state
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        closeSearch();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, closeSearch]);

  // Prevent scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Active book configurations
  const activeBooks = useMemo(() => {
    return BOOKS.map(book => {
      let chaptersList = CHAPTERS;
      let slugPrefix = '';
      if (book.id === 'zero-to-prod') {
        chaptersList = CHAPTERS_ZTP;
        slugPrefix = 'zero-to-prod-';
      } else if (book.id === 'javascript') {
        chaptersList = CHAPTERS_JS;
        slugPrefix = 'javascript-';
      } else if (book.id === 'python') {
        chaptersList = CHAPTERS_PY;
        slugPrefix = 'python-';
      }
      return { ...book, chaptersList, slugPrefix };
    }).filter(b => {
      if (bookFilter === 'all') return true;
      if (bookFilter === 'ai-agents' && b.id === 'ai-agents') return true;
      if (bookFilter === 'zero-to-prod' && b.id === 'zero-to-prod') return true;
      if (bookFilter === 'javascript' && b.id === 'javascript') return true;
      if (bookFilter === 'python' && b.id === 'python') return true;
      return false;
    });
  }, [bookFilter]);

  // Search logic using fuzzy matching and exact substring matching with debouncing
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const handler = setTimeout(() => {
      const q = query.toLowerCase().trim();
      const found: SearchResult[] = [];

      for (const book of activeBooks) {
        for (const chapter of book.chaptersList) {
          // 1. Check title
          const titleMatch = fuzzyMatch(q, chapter.title);
          if (titleMatch.matches) {
            found.push({
              chapterNumber: chapter.number,
              chapterTitle: chapter.title,
              chapterSlug: chapter.slug,
              chapterPrefix: book.chaptersRoute,
              section: 'Chapter Title',
              snippet: chapter.subtitle,
              score: titleMatch.score * 1.5, // prioritize title matches
              bookTitle: book.title,
              type: 'title'
            });
          }

          // 2. Check concepts
          for (const concept of chapter.keyConcepts) {
            const conceptMatch = fuzzyMatch(q, concept);
            if (conceptMatch.matches) {
              found.push({
                chapterNumber: chapter.number,
                chapterTitle: chapter.title,
                chapterSlug: chapter.slug,
                chapterPrefix: book.chaptersRoute,
                section: `Concept: ${concept}`,
                snippet: chapter.description,
                score: conceptMatch.score * 1.2,
                bookTitle: book.title,
                type: 'concept'
              });
              break; // only push once per chapter concepts to avoid duplicate chapter cards
            }
          }

          // 3. Search markdown contents if loaded
          const indexKey = `${book.slugPrefix}${chapter.slug}`;
          const markdown = allContent[indexKey];
          if (markdown) {
            const markdownLower = markdown.toLowerCase();
            // Fast check: if the entire chapter content doesn't contain the query substring, skip it
            if (markdownLower.includes(q)) {
              const sections = markdown.split(/^## /m);
              for (const section of sections) {
                const sectionLower = section.toLowerCase();
                const sectionTitle = section.split('\n')[0].trim() || 'Introduction';

                // Check for exact substring matches or title fuzzy matches
                const titleMatch = fuzzyMatch(q, sectionTitle);
                const substringMatch = sectionLower.includes(q);

                if (titleMatch.matches || substringMatch) {
                  const idx = substringMatch ? sectionLower.indexOf(q) : 0;
                  const start = Math.max(0, idx - 40);
                  const end = Math.min(section.length, idx + q.length + 50);
                  const snippet = (start > 0 ? '...' : '') +
                    section.substring(start, end).replace(/\n/g, ' ') +
                    (end < section.length ? '...' : '');

                  const score = titleMatch.matches 
                    ? titleMatch.score * 1.1 
                    : 50 + (1.0 - idx / section.length) * 30;

                  found.push({
                    chapterNumber: chapter.number,
                    chapterTitle: chapter.title,
                    chapterSlug: chapter.slug,
                    chapterPrefix: book.chaptersRoute,
                    section: sectionTitle,
                    snippet,
                    score,
                    bookTitle: book.title,
                    type: 'content'
                  });
                }
              }
            }
          }
        }
      }

      // 4. Search glossary terms
      const glossaryMarkdown = allContent['glossary'];
      if (glossaryMarkdown && (bookFilter === 'all' || bookFilter === 'ai-agents')) {
        const glossaryEntries = parseGlossary(glossaryMarkdown);
        for (const entry of glossaryEntries) {
          const termMatch = fuzzyMatch(q, entry.term);
          const defLower = entry.definition.toLowerCase();
          const defMatch = defLower.includes(q);

          if (termMatch.matches || defMatch) {
            const score = termMatch.matches 
              ? termMatch.score * 2.0 
              : 50 + (1.0 - defLower.indexOf(q) / defLower.length) * 30;
            const termSlug = entry.term.toLowerCase().replace(/[^a-z0-9]+/g, '-');

            found.push({
              chapterNumber: 0,
              chapterTitle: entry.term,
              chapterSlug: `glossary#term-${termSlug}`,
              chapterPrefix: '/reference',
              section: 'Glossary Definition',
              snippet: entry.definition,
              score,
              bookTitle: 'Glossary',
              type: 'glossary'
            });
          }
        }
      }

      // Sort results by score (descending) and take top 8
      const sorted = found
        .sort((a, b) => b.score - a.score)
        .filter((v, i, self) => 
          // unique key filter: avoid showing too many minor duplicate section matches for same chapter or glossary term
          self.findIndex(t => t.chapterSlug === v.chapterSlug && t.section === v.section) === i
        )
        .slice(0, 8);

      setResults(sorted);
      setSelectedIndex(0);
    }, 150);

    return () => clearTimeout(handler);
  }, [query, allContent, activeBooks, bookFilter]);

  // Scroll active item into view
  useEffect(() => {
    if (resultsContainerRef.current) {
      const activeEl = resultsContainerRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Keyboard navigation inside search results
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        closeSearch();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + results.length) % Math.max(1, results.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results[selectedIndex]) {
          const item = results[selectedIndex];
          router.push(`${item.chapterPrefix}/${item.chapterSlug}`);
          closeSearch();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, results, selectedIndex, closeSearch, router]);

  const handleItemClick = (item: SearchResult) => {
    router.push(`${item.chapterPrefix}/${item.chapterSlug}`);
    closeSearch();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 overflow-y-auto no-print">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity"
            onClick={closeSearch}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            ref={modalRef}
            className="relative w-full max-w-2xl bg-textbook-card border border-textbook-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
          >
            {/* Input Header */}
            <div className="relative flex items-center border-b border-textbook-border px-4 py-3.5">
              <SearchIcon className="w-5 h-5 text-textbook-muted flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Fuzzy search chapters, concepts, code..."
                className="w-full bg-transparent border-0 outline-none focus:ring-0 text-textbook-text placeholder:text-textbook-muted pl-3 text-base"
              />
              <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                {query ? (
                  <button
                    onClick={() => setQuery('')}
                    className="text-textbook-muted hover:text-textbook-text transition-colors p-1"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-textbook-border bg-textbook-bg px-1.5 py-0.5 font-mono text-[9px] font-medium text-textbook-muted">
                    ESC
                  </kbd>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 border-b border-textbook-border bg-textbook-bg/30 px-3 py-2 overflow-x-auto scrollbar-none">
              <span className="text-[10px] uppercase font-bold text-textbook-muted px-1.5 flex-shrink-0">Filter:</span>
              {[
                { id: 'all', label: 'All Books', color: 'border-primary-500' },
                { id: 'ai-agents', label: 'AI Guide', color: 'border-primary-500' },
                { id: 'zero-to-prod', label: 'Zero to Prod', color: 'border-emerald-500' },
                { id: 'javascript', label: 'JavaScript', color: 'border-amber-500' },
                { id: 'python', label: 'Python', color: 'border-blue-500' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setBookFilter(tab.id as any)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border whitespace-nowrap",
                    bookFilter === tab.id
                      ? tab.id === 'zero-to-prod'
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : tab.id === 'javascript'
                        ? "bg-amber-600 border-amber-600 text-white"
                        : tab.id === 'python'
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-primary-600 border-primary-600 text-white"
                      : "bg-textbook-card border-textbook-border text-textbook-muted hover:text-textbook-text"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Results Area */}
            <div
              ref={resultsContainerRef}
              className="flex-1 overflow-y-auto p-2 space-y-1 scroll-smooth"
            >
              {!loaded && (
                <div className="flex items-center justify-center py-12 text-sm text-textbook-muted gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-primary-500 border-t-transparent" />
                  Loading index...
                </div>
              )}

              {loaded && !query.trim() && (
                <div className="text-center py-10">
                  <SearchIcon className="w-10 h-10 text-textbook-border mx-auto mb-2" />
                  <p className="text-sm font-medium text-textbook-text">Search the Textbook Ecosystem</p>
                  <p className="text-xs text-textbook-muted max-w-sm mx-auto mt-1">
                    Start typing to search chapters, concepts, tools, and code across all guides.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5 max-w-md mx-auto px-4">
                    {['Docker', 'API', 'React', 'JWT', 'OOP', 'Testing'].map(tag => (
                      <button
                        key={tag}
                        onClick={() => setQuery(tag)}
                        className="px-2.5 py-1 bg-textbook-bg border border-textbook-border text-textbook-text hover:bg-primary-50 dark:hover:bg-slate-800 rounded-full text-xs transition-colors"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loaded && query.trim() && results.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-sm text-textbook-muted">No matches found for &ldquo;{query}&rdquo;</p>
                  <p className="text-xs text-textbook-muted mt-1">Try fuzzy synonyms or verify filters.</p>
                </div>
              )}

              {results.map((result, idx) => {
                const isSelected = selectedIndex === idx;
                const bookKey = result.bookTitle === 'Zero to Production' ? 'zero-to-prod' : result.bookTitle.toLowerCase();
                const bookNum = formatChapterNumber(bookKey, result.chapterNumber);

                return (
                  <div
                    key={`${result.chapterPrefix}-${result.chapterSlug}-${result.section}-${idx}`}
                    onClick={() => handleItemClick(result)}
                    data-active={isSelected ? 'true' : 'false'}
                    className={cn(
                      "flex items-start justify-between p-3 rounded-xl cursor-pointer transition-all border border-transparent",
                      isSelected
                        ? "bg-primary-50 dark:bg-slate-800 border-primary-200 dark:border-slate-700 shadow-sm"
                        : "hover:bg-textbook-bg/50"
                    )}
                  >
                    <div className="min-w-0 flex-1 flex gap-3">
                      <div className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold",
                        result.bookTitle === 'Zero to Production'
                          ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : result.bookTitle === 'JavaScript'
                          ? "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
                          : result.bookTitle === 'Python'
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400"
                          : result.bookTitle === 'Glossary'
                          ? "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400"
                          : "bg-primary-50 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400"
                      )}>
                        {result.bookTitle === 'Glossary' ? 'GL' : bookNum}
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-textbook-bg text-textbook-muted border">
                            {result.bookTitle}
                          </span>
                          <span className="text-xs font-semibold text-textbook-text truncate">
                            {result.bookTitle === 'Glossary' ? result.chapterTitle : `Chapter ${result.chapterNumber}: ${result.chapterTitle}`}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mt-1">
                          {result.section}
                        </p>
                        <p className="text-[11px] text-textbook-muted mt-0.5 line-clamp-1">
                          {result.snippet}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center ml-2 flex-shrink-0">
                      {isSelected ? (
                        <ArrowRight className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-textbook-border/50 group-hover:text-textbook-text" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Help Footer */}
            <div className="border-t border-textbook-border px-4 py-2 bg-textbook-bg/50 flex justify-between items-center text-[10px] text-textbook-muted font-medium">
              <div className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                <span>Fuzzy matching enabled</span>
              </div>
              <div className="flex items-center gap-2">
                <span>↑↓ navigate</span>
                <span>•</span>
                <span>↵ select</span>
                <span>•</span>
                <span>esc close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
