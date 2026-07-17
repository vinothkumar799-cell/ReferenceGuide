'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import {
  Brain,
  CheckCircle2,
  Clock,
  List,
  BookOpen,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  Menu,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { CHAPTERS } from '@/lib/chapters';
import { CHAPTERS_ZTP } from '@/lib/chapters-zero-to-prod';
import { CHAPTERS_JS } from '@/lib/chapters-javascript';
import { CHAPTERS_PY } from '@/lib/chapters-python';
import CodeBlock from './CodeBlock';
import { useToast } from './ToastProvider';

interface ChapterContentProps {
  chapter: {
    number: number;
    title: string;
    subtitle: string;
    description: string;
    estimatedTime: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    prerequisites: string[];
    learningObjectives: string[];
    keyConcepts: string[];
    slug: string;
  };
  markdownContent: string;
  nextChapter?: {
    number: number;
    title: string;
    slug: string;
  };
  prevChapter?: {
    number: number;
    title: string;
    slug: string;
  };
}

function extractHeadings(md: string) {
  const lines = md.split('\n');
  const headings: { text: string; id: string; line: number }[] = [];
  const idCounts = new Map<string, number>();
  
  let inCodeBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    
    if (inCodeBlock) continue;
    
    if (line.startsWith('## ')) {
      const text = line.substring(3).trim();
      const baseId = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      
      let id = baseId;
      if (idCounts.has(baseId)) {
        const count = idCounts.get(baseId)!;
        idCounts.set(baseId, count + 1);
        id = `${baseId}-${count}`;
      } else {
        idCounts.set(baseId, 1);
      }
      
      headings.push({ text, id, line: i + 1 });
    }
  }
  return headings;
}

const MarkdownComponents = {
  h2: ({ children, ...props }: any) => {
    const id = String(children).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return (
      <h2 id={id} className="text-2xl sm:text-3xl font-bold text-textbook-text mb-5 mt-6 scroll-mt-24" {...props}>
        {children}
      </h2>
    );
  },
  h3: ({ children, ...props }: any) => (
    <h3 className="text-xl sm:text-2xl font-semibold text-textbook-text mb-4 mt-5" {...props}>
      {children}
    </h3>
  ),
  h1: ({ children, ...props }: any) => (
    <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-6 mt-8 first:mt-0" {...props}>
      {children}
    </h1>
  ),
  p: ({ children, ...props }: any) => (
    <p className="text-textbook-text mb-4 leading-relaxed" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }: any) => (
    <ul className="list-disc list-inside mb-5 space-y-2" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: any) => (
    <ol className="list-decimal list-inside mb-5 space-y-2" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }: any) => (
    <li className="text-textbook-text mb-2" {...props}>
      {children}
    </li>
  ),
  code: ({ inline, className, children, inPre, ...props }: any) => {
    const match = /language-(\w+)/.exec(className || '');
    const isInline = inline || !match;
    
    if (inPre && !match) {
      return (
        <pre className="overflow-x-auto p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm font-mono text-textbook-text whitespace-pre border border-textbook-border my-6">
          <code className="font-mono whitespace-pre">{String(children).replace(/\n$/, '')}</code>
        </pre>
      );
    }
    
    if (!inPre && isInline) {
      return (
        <code className="bg-primary-50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm font-mono text-textbook-text" {...props}>
          {children}
        </code>
      );
    }
    
    return <CodeBlock code={String(children)} language={match ? match[1] : 'text'} />;
  },
  pre: ({ children }: any) => {
    if (React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement, { inPre: true } as any);
    }
    return <>{children}</>;
  },
  blockquote: ({ children, ...props }: any) => (
    <blockquote className="border-l-4 border-primary-500 bg-primary-50 pl-4 pr-2 py-3 mb-6 italic rounded-r-lg" {...props}>
      {children}
    </blockquote>
  ),
  table: ({ children, ...props }: any) => (
    <div className="overflow-x-auto mb-6">
      <table className="w-full border-collapse" {...props}>
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }: any) => (
    <th className="text-left px-4 py-3 font-semibold text-textbook-text border-b-2 border-primary-200 bg-primary-50" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }: any) => (
    <td className="px-4 py-3 text-textbook-text border-b border-textbook-border" {...props}>
      {children}
    </td>
  ),
  strong: ({ children, ...props }: any) => (
    <strong className="font-bold text-textbook-text" {...props}>
      {children}
    </strong>
  ),
  em: ({ children, ...props }: any) => (
    <em className="italic text-textbook-text" {...props}>
      {children}
    </em>
  ),
  a: ({ children, href, ...props }: any) => (
    <a href={href} className="text-primary-600 underline hover:text-primary-700 transition-colors" target={href?.startsWith('http') ? '_blank' : undefined} rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined} {...props}>
      {children}
    </a>
  ),
  hr: () => <hr className="my-8 border-textbook-border" />,
};

export default function ChapterContent({
  chapter,
  markdownContent,
  nextChapter,
  prevChapter,
}: ChapterContentProps) {
  const pathname = usePathname();
  const [chapterStatus, setChapterStatus] = useState<'not-started' | 'in-progress' | 'completed'>('not-started');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const { addToast } = useToast();

  const { isZTP, chaptersList, bookSlug, numPrefix, bookId } = useMemo(() => {
    const ztp = pathname.startsWith('/zero-to-prod');
    const js = pathname.startsWith('/javascript');
    const py = pathname.startsWith('/python');
    if (py) return { isZTP: false, chaptersList: CHAPTERS_PY, bookSlug: '/python/chapters', numPrefix: 'PY', bookId: 'python' };
    if (js) return { isZTP: false, chaptersList: CHAPTERS_JS, bookSlug: '/javascript/chapters', numPrefix: 'JS', bookId: 'javascript' };
    return {
      isZTP: ztp,
      chaptersList: ztp ? CHAPTERS_ZTP : CHAPTERS,
      bookSlug: ztp ? '/zero-to-prod/chapters' : '/chapters',
      numPrefix: ztp ? 'ZP' : 'AI',
      bookId: ztp ? 'zero-to-prod' : 'ai-agents',
    };
  }, [pathname]);

  const headings = useMemo(() => extractHeadings(markdownContent), [markdownContent]);

  const localComponents = useMemo(() => ({
    ...MarkdownComponents,
    h2: ({ children, node, ...props }: any) => {
      const line = node?.position?.start?.line;
      const heading = headings.find(h => h.line === line);
      const id = heading ? heading.id : String(children).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      return (
        <h2 id={id} className="text-2xl sm:text-3xl font-bold text-textbook-text mb-5 mt-6 scroll-mt-24" {...props}>
          {children}
        </h2>
      );
    }
  }), [headings]);

  useEffect(() => {
    const key = `chapter-${chapter.number}-status`;
    const saved = localStorage.getItem(key);
    if (saved) {
      setChapterStatus(saved as any);
    }
  }, [chapter.number]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0);
      setShowBackToTop(scrollTop > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const updateStatus = (status: 'not-started' | 'in-progress' | 'completed') => {
    setChapterStatus(status);
    localStorage.setItem(`chapter-${chapter.number}-status`, status);
    const storageKey = isZTP ? 'completedChaptersZTP' : 'completedChapters';
    const completedNums = chaptersList
      .filter((c: any) => {
        const s = localStorage.getItem(`chapter-${c.number}-status`);
        return s === 'completed';
      })
      .map((c: any) => c.number);
    localStorage.setItem(storageKey, JSON.stringify(completedNums));
    if (status === 'completed') {
      addToast(`Chapter ${chapter.number} marked complete!`);
    }
  };

  const markComplete = () => updateStatus('completed');
  const markInProgress = () => updateStatus('in-progress');

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <>
      {/* Reading Progress Bar */}
      <div
        className="fixed top-0 left-0 h-[3px] z-[60] transition-all duration-150"
        style={{
          width: `${scrollProgress * 100}%`,
          background: isZTP
            ? 'linear-gradient(90deg, #059669, #0d9488)'
            : numPrefix === 'PY'
            ? 'linear-gradient(90deg, #2563EB, #60A5FA)'
            : numPrefix === 'JS'
            ? 'linear-gradient(90deg, #D97706, #FBBF24)'
            : 'linear-gradient(90deg, #0284c7, #38bdf8)',
        }}
      />

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-50 w-10 h-10 rounded-full bg-textbook-card border border-textbook-border shadow-lg flex items-center justify-center hover:bg-textbook-bg transition-all hover:shadow-xl"
          aria-label="Back to top"
        >
          <ChevronUp className="w-5 h-5 text-textbook-text" />
        </button>
      )}

      {/* TOC Toggle Button */}
      {headings.length > 3 && (
        <button
          onClick={() => setTocOpen(!tocOpen)}
          className={cn(
            'fixed bottom-6 right-20 z-50 w-10 h-10 rounded-full border shadow-lg flex items-center justify-center transition-all hover:shadow-xl',
            tocOpen
              ? 'bg-primary-600 text-white border-primary-500'
              : 'bg-textbook-card border-textbook-border hover:bg-textbook-bg'
          )}
          aria-label={tocOpen ? 'Close table of contents' : 'Open table of contents'}
        >
          {tocOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      )}

      {/* TOC Sidebar */}
      {tocOpen && headings.length > 3 && (
        <>
          <div
            className="fixed inset-0 z-30 lg:hidden"
            onClick={() => setTocOpen(false)}
          />
          <aside
            className="fixed right-6 top-24 z-40 w-56 max-h-[70vh] overflow-y-auto bg-textbook-card border border-textbook-border rounded-xl shadow-lg p-3 animate-fade-in hidden lg:block"
          >
            <h4 className="text-xs font-semibold uppercase tracking-wider text-textbook-muted mb-2 flex items-center gap-2">
              <List className="w-3.5 h-3.5" />
              On this page
            </h4>
            <nav className="space-y-1">
              {headings.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setTocOpen(false);
                    document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="block text-xs text-textbook-muted hover:text-textbook-text py-1 px-2 rounded hover:bg-textbook-bg transition-colors truncate"
                >
                  {h.text}
                </a>
              ))}
            </nav>
          </aside>
        </>
      )}

      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="min-h-[calc(100vh-64px)] pb-16"
      >
        <div className="textbook-container">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-2">
                {numPrefix}-{String(chapter.number).padStart(2, '0')}: {chapter.title}
              </h1>
              <p className="text-xl text-textbook-muted mb-4">{chapter.subtitle}</p>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={`/pdf/${bookId}/chapters/${chapter.slug}.pdf`}
                download
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md font-medium text-sm bg-textbook-border hover:bg-textbook-bg transition-colors"
                title="Download Chapter PDF"
              >
                <Download className="w-4 h-4 text-textbook-muted" />
                <span className="hidden sm:inline">PDF</span>
              </a>

              <button
                onClick={markComplete}
                className={cn(
                  'px-4 py-2 rounded-md font-medium text-sm transition-colors',
                  chapterStatus === 'completed'
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-textbook-border hover:bg-textbook-bg'
                )}
                disabled={chapterStatus === 'completed'}
              >
                {chapterStatus === 'completed' ? '\u2713 Completed' : 'Mark Complete'}
              </button>

              <button
                onClick={markInProgress}
                className={cn(
                  'px-4 py-2 rounded-md font-medium text-sm transition-colors',
                  chapterStatus === 'in-progress'
                    ? 'bg-primary-600 text-white hover:bg-primary-700'
                    : 'bg-textbook-border hover:bg-textbook-bg'
                )}
                disabled={chapterStatus === 'completed' || chapterStatus === 'in-progress'}
              >
                {chapterStatus === 'in-progress' ? 'In Progress' : 'Start Chapter'}
              </button>
            </div>
          </div>

          {/* Metadata Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="card p-4">
              <div className="flex items-start gap-3 mb-3">
                <Clock className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-textbook-text">Estimated Time</p>
                  <p className="text-sm text-textbook-muted">{chapter.estimatedTime}</p>
                </div>
              </div>
            </div>

            <div className="card p-4">
              <div className="flex items-start gap-3 mb-3">
                <Brain className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-textbook-text">Difficulty</p>
                  <span className={cn(
                    'px-2 py-1 rounded text-[10px] font-medium',
                    chapter.difficulty === 'Beginner' && 'bg-emerald-100 text-emerald-700',
                    chapter.difficulty === 'Intermediate' && 'bg-amber-100 text-amber-700',
                    chapter.difficulty === 'Advanced' && 'bg-violet-100 text-violet-700'
                  )}>
                    {chapter.difficulty}
                  </span>
                </div>
              </div>
            </div>

            <div className="card p-4">
              <div className="flex items-start gap-3 mb-3">
                <List className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-textbook-text">Prerequisites</p>
                  <p className="text-sm text-textbook-muted line-clamp-2">
                    {chapter.prerequisites.join(', ')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Prev/Next at Top */}
          <div className="flex items-center justify-between mb-8 gap-4">
            {prevChapter ? (
              <Link
                href={`${bookSlug}/${prevChapter.slug}`}
                className="flex items-center gap-2 text-sm text-textbook-muted hover:text-textbook-text transition-colors group"
              >
                <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                <span className="hidden sm:inline">
                  {numPrefix}-{String(prevChapter.number).padStart(2, '0')}: {prevChapter.title}
                </span>
                <span className="sm:hidden">Previous</span>
              </Link>
            ) : <div />}

            <Link
              href={isZTP ? '/zero-to-prod' : '/#chapters'}
              className="text-xs text-textbook-muted hover:text-textbook-text transition-colors"
            >
              All Chapters
            </Link>

            {nextChapter ? (
              <Link
                href={`${bookSlug}/${nextChapter.slug}`}
                className="flex items-center gap-2 text-sm text-textbook-muted hover:text-textbook-text transition-colors group"
              >
                <span className="hidden sm:inline">
                  {numPrefix}-{String(nextChapter.number).padStart(2, '0')}: {nextChapter.title}
                </span>
                <span className="sm:hidden">Next</span>
                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : <div />}
          </div>

          {/* Description & Learning Objectives */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-textbook-text mb-2">About This Chapter</h2>
            <p className="text-textbook-text leading-relaxed mb-4">{chapter.description}</p>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="concept-box p-4">
                <h3 className="font-semibold text-textbook-text mb-2">Learning Objectives</h3>
                <ul className="list-disc list-inside space-y-2 text-textbook-text">
                  {chapter.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="concept-box p-4">
                <h3 className="font-semibold text-textbook-text mb-2">Key Concepts</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {chapter.keyConcepts.map((concept, idx) => (
                    <span key={idx} className="px-3 py-1 bg-primary-50 rounded text-sm font-medium">
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Chapter Content Header */}
          <div className="mt-12 mb-6">
            <div className="flex items-center gap-3 mb-2">
              <BookOpen className="w-6 h-6 text-primary-600" />
              <h2 className="text-2xl font-bold text-textbook-text">Chapter Content</h2>
            </div>
            <hr className="border-textbook-border" />
          </div>

          {/* Markdown Content */}
          <div className="markdown-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={localComponents}
            >
              {markdownContent}
            </ReactMarkdown>
          </div>

          {/* Bottom Navigation */}
          <div className="mt-12 pt-8 border-t border-textbook-border">
            <div className="flex flex-col md:flex-row items-start justify-between">
              {prevChapter && (
                <Link
                  href={`${bookSlug}/${prevChapter.slug}`}
                  className="flex items-center gap-3 p-4 bg-textbook-bg/50 rounded-lg hover:bg-textbook-bg transition-colors"
                >
                  <div className={cn('flex-shrink-0 w-10 h-10 rounded flex items-center justify-center', isZTP ? 'bg-emerald-50' : 'bg-primary-50')}>
                    <span className={cn('font-bold', isZTP ? 'text-emerald-600' : 'text-primary-600')}>{prevChapter.number}</span>
                  </div>
                  <div>
                    <p className="text-sm text-textbook-muted">Previous Chapter</p>
                    <p className="font-medium text-textbook-text">{prevChapter.title}</p>
                  </div>
                </Link>
              )}

              <div className="flex items-center gap-4 mt-4 md:mt-0">
              <Link
                href={
                  numPrefix === 'PY' ? '/python' :
                  numPrefix === 'JS' ? '/javascript' :
                  isZTP ? '/zero-to-prod' : '/#chapters'
                }
                className="btn-secondary px-6 py-2"
              >
                <List className="w-4 h-4 mr-2" /> All Chapters
              </Link>
              </div>

              {nextChapter && (
                <Link
                  href={`${bookSlug}/${nextChapter.slug}`}
                  className="flex items-center gap-3 p-4 bg-textbook-bg/50 rounded-lg hover:bg-textbook-bg transition-colors"
                >
                  <div className="text-right">
                    <p className="text-sm text-textbook-muted">Next Chapter</p>
                    <p className="font-medium text-textbook-text">{nextChapter.title}</p>
                  </div>
                  <div className={cn('flex-shrink-0 w-10 h-10 rounded flex items-center justify-center', isZTP ? 'bg-emerald-50' : 'bg-primary-50')}>
                    <span className={cn('font-bold', isZTP ? 'text-emerald-600' : 'text-primary-600')}>{nextChapter.number}</span>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
