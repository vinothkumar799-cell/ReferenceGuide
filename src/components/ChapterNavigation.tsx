'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  Clock,
  Search,
  Download,
} from 'lucide-react';
import { CHAPTERS } from '@/lib/chapters';
import { CHAPTERS_ZTP } from '@/lib/chapters-zero-to-prod';
import { CHAPTERS_JS } from '@/lib/chapters-javascript';
import { CHAPTERS_PY } from '@/lib/chapters-python';
import { formatChapterNumber } from '@/lib/books';
import { cn } from '@/lib/utils';
import ThemeToggle from './ThemeToggle';
import { useSearchModal } from './SearchContext';

function getBookInfo(pathname: string) {
  const isJS = pathname.startsWith('/javascript');
  const isPY = pathname.startsWith('/python');
  const isZTP = pathname.startsWith('/zero-to-prod');

  if (isJS) {
    return {
      isZTP: false,
      bookId: 'javascript',
      chapters: CHAPTERS_JS,
      baseRoute: '/javascript/chapters',
      landingRoute: '/javascript',
      storageKey: 'completedChaptersJS',
      accentColor: 'amber' as const,
      title: "JavaScript Mastery",
      subtitle: "From Variables to Production",
      homeLink: '/javascript',
      searchQuery: '?book=javascript',
    };
  }

  if (isPY) {
    return {
      isZTP: false,
      bookId: 'python',
      chapters: CHAPTERS_PY,
      baseRoute: '/python/chapters',
      landingRoute: '/python',
      storageKey: 'completedChaptersPY',
      accentColor: 'blue' as const,
      title: "Python Mastery",
      subtitle: "From Scripts to Automation",
      homeLink: '/python',
      searchQuery: '?book=python',
    };
  }

  if (isZTP) {
    return {
      isZTP: true,
      bookId: 'zero-to-prod',
      chapters: CHAPTERS_ZTP,
      baseRoute: '/zero-to-prod/chapters',
      landingRoute: '/zero-to-prod',
      storageKey: 'completedChaptersZTP',
      accentColor: 'emerald' as const,
      title: "From Zero to Production",
      subtitle: "Web & Mobile Blueprint",
      homeLink: '/zero-to-prod',
      searchQuery: '?book=zero-to-prod',
    };
  }

  return {
    isZTP: false,
    bookId: 'ai-agents',
    chapters: CHAPTERS,
    baseRoute: '/chapters',
    landingRoute: '/',
    storageKey: 'completedChapters',
    accentColor: 'primary' as const,
    title: "AI Developer's Reference Guide",
    subtitle: "From Idea to Production",
    homeLink: '/',
    searchQuery: '',
  };
}

function groupByPart(chapters: any[]) {
  const groups: { part: string; chapters: typeof chapters }[] = [];
  for (const ch of chapters) {
    const part = ch.part || '';
    const existing = groups.find((g) => g.part === part);
    if (existing) {
      existing.chapters.push(ch);
    } else {
      groups.push({ part, chapters: [ch] });
    }
  }
  return groups;
}

export default function ChapterNavigation() {
  const pathname = usePathname();
  const { openSearch } = useSearchModal();
  const [isOpen, setIsOpen] = useState(false);
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [expandedParts, setExpandedParts] = useState<Record<string, boolean>>({});

  const book = getBookInfo(pathname);
  const { bookId, chapters, baseRoute, storageKey, accentColor, title, subtitle, homeLink, searchQuery, isZTP } = book;

  const num = (n: number) => formatChapterNumber(bookId, n);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setCompletedChapters(JSON.parse(saved));
    } else {
      setCompletedChapters([]);
    }
  }, [storageKey]);

  useEffect(() => {
    const parts = groupByPart(chapters);
    const initial: Record<string, boolean> = {};
    parts.forEach((p) => { initial[p.part] = true; });
    setExpandedParts(initial);
  }, [chapters]);

  const currentChapter = chapters.find((c: any) => pathname.includes(c.slug));
  const currentIndex = currentChapter ? chapters.findIndex((c: any) => c.slug === currentChapter.slug) : -1;

  const isCompletedFn = (num: number) => completedChapters.includes(num);

  const toggleComplete = (chapterNum: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = completedChapters.includes(chapterNum)
      ? completedChapters.filter((c: number) => c !== chapterNum)
      : [...completedChapters, chapterNum];
    setCompletedChapters(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const accentBg = accentColor === 'emerald' ? 'bg-emerald-600' : accentColor === 'amber' ? 'bg-amber-600' : accentColor === 'blue' ? 'bg-blue-600' : 'bg-primary-600';
  const accentLight = accentColor === 'emerald' ? 'bg-emerald-100 text-emerald-700' : accentColor === 'amber' ? 'bg-amber-100 text-amber-700' : accentColor === 'blue' ? 'bg-blue-100 text-blue-700' : 'bg-primary-100 text-primary-700';
  const accentBorder = accentColor === 'emerald' ? 'border-emerald-500' : accentColor === 'amber' ? 'border-amber-500' : accentColor === 'blue' ? 'border-blue-500' : 'border-primary-500';

  const parts = groupByPart(chapters);
  const hasParts = isZTP && parts.length > 1;

  return (
    <>
      <button
        className="lg:hidden fixed bottom-4 right-4 z-50 btn-primary shadow-lg"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <aside
        className={cn(
          'chapter-nav bg-textbook-card border-r border-textbook-border h-full overflow-y-auto transition-transform duration-300 lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{ width: '280px' }}
      >
        <div className="p-4 border-b border-textbook-border">
          <Link href={homeLink} className={cn("flex items-center gap-2 font-bold text-lg", accentColor === 'emerald' ? 'text-emerald-600' : 'text-primary-600')}>
            <BookOpen className="w-6 h-6" />
            <span>{title}</span>
          </Link>
          <p className="text-sm text-textbook-muted mt-1">{subtitle}</p>
        </div>

        {/* Book Selector */}
        <div className="px-3 pt-2 pb-1 flex items-center justify-between">
          <div className="flex gap-1 flex-wrap">
            <Link
              href="/"
              className={cn(
                "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors",
                !book.isZTP && book.bookId === 'ai-agents'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-textbook-muted hover:text-textbook-text'
              )}
            >
              <BookOpen className="w-3.5 h-3.5" />
              AI
            </Link>
            <Link
              href="/zero-to-prod"
              className={cn(
                "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors",
                book.isZTP
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'text-textbook-muted hover:text-textbook-text'
              )}
            >
              <BookOpen className="w-3.5 h-3.5" />
              ZtP
            </Link>
            <Link
              href="/javascript"
              className={cn(
                "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors",
                book.bookId === 'javascript'
                  ? 'bg-amber-100 text-amber-700'
                  : 'text-textbook-muted hover:text-textbook-text'
              )}
            >
              <BookOpen className="w-3.5 h-3.5" />
              JS
            </Link>
            <Link
              href="/python"
              className={cn(
                "flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors",
                book.bookId === 'python'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-textbook-muted hover:text-textbook-text'
              )}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Python
            </Link>
          </div>
          <ThemeToggle />
        </div>

        <nav className="p-3 space-y-1" aria-label="Chapters">
          {hasParts ? (
            parts.map((part) => (
              <div key={part.part} className="mb-2">
                <button
                  onClick={() => setExpandedParts((prev) => ({ ...prev, [part.part]: !prev[part.part] }))}
                  className="flex items-center gap-2 w-full px-2 py-1.5 rounded text-xs font-semibold uppercase tracking-wider text-textbook-muted hover:text-textbook-text hover:bg-textbook-bg transition-colors"
                >
                  {expandedParts[part.part] ? (
                    <ChevronDown className="w-3 h-3" />
                  ) : (
                    <ChevronRight className="w-3 h-3" />
                  )}
                  {part.part}
                </button>
                {expandedParts[part.part] && (
                  <div className="space-y-0.5 mt-0.5">
                    {part.chapters.map((chapter: any, index: number) => {
                      const chGlobalIndex = chapters.indexOf(chapter);
                      const isCurrent = pathname.includes(chapter.slug);
                      const isCompleted = isCompletedFn(chapter.number);
                      const isNext = chGlobalIndex === currentIndex + 1;

                      return (
                        <Link
                          key={chapter.number}
                          href={`${baseRoute}/${chapter.slug}`}
                          className={cn(
                            'flex items-start gap-3 p-3 rounded-lg transition-all',
                            isCurrent
                              ? cn('bg-opacity-20 border-l-2', accentColor === 'emerald' ? 'bg-emerald-50 border-emerald-500' : 'bg-primary-50 border-primary-500')
                              : 'hover:bg-textbook-bg',
                            isCompleted && 'opacity-70'
                          )}
                          aria-current={isCurrent ? 'page' : undefined}
                        >
                          <div className={cn('flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold', {
                            [accentBg]: isCompleted,
                            [accentLight]: isCurrent && !isCompleted,
                            'bg-textbook-border text-textbook-muted': !isCurrent && !isCompleted,
                          })}>
                            {isCompleted ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              num(chapter.number)
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm truncate">
                                {num(chapter.number)}: {chapter.title}
                              </span>
                              {isCompleted && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                              )}
                              {isNext && !isCompleted && (
                                <span className={cn("text-xs px-1.5 py-0.5 rounded", accentColor === 'emerald' ? 'bg-emerald-100 text-emerald-700' : 'bg-primary-100 text-primary-700')}>
                                  Next
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-textbook-muted truncate">{chapter.subtitle}</p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-textbook-muted">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {chapter.estimatedTime}
                              </span>
                              <span className={cn(
                                'px-1.5 py-0.5 rounded text-[10px] font-medium',
                                chapter.difficulty === 'Beginner' && 'bg-emerald-100 text-emerald-700',
                                chapter.difficulty === 'Intermediate' && 'bg-amber-100 text-amber-700',
                                chapter.difficulty === 'Advanced' && 'bg-violet-100 text-violet-700'
                              )}>
                                {chapter.difficulty}
                              </span>
                            </div>
                          </div>

                          {isCurrent && (
                            <ChevronRight className={cn("w-4 h-4 flex-shrink-0", accentColor === 'emerald' ? 'text-emerald-500' : 'text-primary-500')} />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          ) : (
            chapters.map((chapter: any, index: number) => {
              const isCurrent = pathname.includes(chapter.slug);
              const isCompleted = isCompletedFn(chapter.number);
              const isNext = index === currentIndex + 1;

              return (
                <Link
                  key={chapter.number}
                  href={`${baseRoute}/${chapter.slug}`}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-lg transition-all',
                    isCurrent
                      ? cn('bg-opacity-20 border-l-2', accentColor === 'emerald' ? 'bg-emerald-50 border-emerald-500' : 'bg-primary-50 border-primary-500')
                      : 'hover:bg-textbook-bg',
                    isCompleted && 'opacity-70'
                  )}
                  aria-current={isCurrent ? 'page' : undefined}
                >
                  <div className={cn('flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold', {
                    [accentBg]: isCompleted,
                    [accentLight]: isCurrent && !isCompleted,
                    'bg-textbook-border text-textbook-muted': !isCurrent && !isCompleted,
                  })}>
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      num(chapter.number)
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">
                        {num(chapter.number)}: {chapter.title}
                      </span>
                      {isCompleted && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      )}
                      {isNext && !isCompleted && (
                        <span className={cn("text-xs px-1.5 py-0.5 rounded", accentColor === 'emerald' ? 'bg-emerald-100 text-emerald-700' : 'bg-primary-100 text-primary-700')}>
                          Next
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-textbook-muted truncate">{chapter.subtitle}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-textbook-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {chapter.estimatedTime}
                      </span>
                      <span className={cn(
                        'px-1.5 py-0.5 rounded text-[10px] font-medium',
                        chapter.difficulty === 'Beginner' && 'bg-emerald-100 text-emerald-700',
                        chapter.difficulty === 'Intermediate' && 'bg-amber-100 text-amber-700',
                        chapter.difficulty === 'Advanced' && 'bg-violet-100 text-violet-700'
                      )}>
                        {chapter.difficulty}
                      </span>
                    </div>
                  </div>

                  {isCurrent && (
                    <ChevronRight className={cn("w-4 h-4 flex-shrink-0", accentColor === 'emerald' ? 'text-emerald-500' : 'text-primary-500')} />
                  )}
                </Link>
              );
            })
          )}
        </nav>

        <div className="px-3 py-2 border-t border-textbook-border">
          <button
            onClick={openSearch}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-textbook-bg transition-colors text-sm text-textbook-muted hover:text-textbook-text text-left"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
            <kbd className="ml-auto hidden sm:inline-flex items-center gap-0.5 rounded border border-textbook-border bg-textbook-bg px-1.5 py-0.5 font-mono text-[9px] font-medium text-textbook-muted">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="px-3 py-2 border-t border-textbook-border">
          <Link
            href="/reference"
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-textbook-bg transition-colors text-sm text-textbook-muted hover:text-textbook-text text-left"
          >
            <BookOpen className="w-4 h-4" />
            <span>Reference</span>
          </Link>
        </div>

        <div className="px-3 py-2 border-t border-textbook-border">
          <div className="text-[10px] font-bold uppercase tracking-wider text-textbook-muted px-3 py-1 mb-1">
            Downloads
          </div>
          {currentChapter && (
            <a
              href={`/pdf/${bookId}/chapters/${currentChapter.slug}.pdf`}
              download
              className="flex items-center gap-3 w-full px-3 py-1.5 rounded-lg hover:bg-textbook-bg transition-colors text-sm text-textbook-muted hover:text-textbook-text text-left"
            >
              <Download className="w-4 h-4" />
              <span>Chapter PDF</span>
            </a>
          )}
          <a
            href={`/pdf/${bookId}/${bookId}-complete.pdf`}
            download
            className="flex items-center gap-3 w-full px-3 py-1.5 rounded-lg hover:bg-textbook-bg transition-colors text-sm text-textbook-muted hover:text-textbook-text text-left"
          >
            <Download className="w-4 h-4" />
            <span>Full Book PDF</span>
          </a>
        </div>

        <div className="p-4 border-t border-textbook-border bg-textbook-bg/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-textbook-muted">
              {completedChapters.length} / {chapters.length} chapters
            </span>
          </div>
          <div className="h-2 bg-textbook-border rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-500", accentColor === 'emerald' ? 'bg-emerald-600' : 'bg-primary-600')}
              style={{
                width: `${(completedChapters.length / chapters.length) * 100}%`,
              }}
            />
          </div>
          <p className="text-xs text-textbook-muted mt-1 text-center">
            {Math.round((completedChapters.length / chapters.length) * 100)}% complete
          </p>
        </div>
      </aside>

      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
