'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronDown, ChevronUp, Clock, BookOpen, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChapterSummaryData {
  chapterNumber: number;
  title: string;
  subtitle: string;
  summary: {
    summary: string;
    keyTakeaways: string[];
    difficulty: string;
    estimatedTime: string;
    prerequisites: string[];
  };
  sections: { title: string; preview: string }[];
  keyConcepts: string[];
}

interface ChapterSummaryProps {
  bookId: string;
  chapterSlug: string;
  className?: string;
}

export default function ChapterSummary({ bookId, chapterSlug, className }: ChapterSummaryProps) {
  const [data, setData] = useState<ChapterSummaryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (expanded && !data && !loading) {
      loadSummary();
    }
  }, [expanded]);

  const loadSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/chapter-summary?book=${bookId}&slug=${chapterSlug}`);
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        setError('Failed to load summary');
      }
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const diffColor = (d: string) => {
    switch (d?.toLowerCase()) {
      case 'beginner': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300';
      case 'intermediate': return 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300';
      case 'advanced': return 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className={cn('rounded-xl border border-textbook-border bg-textbook-card overflow-hidden', className)}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-textbook-bg/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-textbook-text">AI Chapter Summary</p>
            <p className="text-xs text-textbook-muted">Generated overview & key takeaways</p>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-textbook-muted" /> : <ChevronDown className="w-4 h-4 text-textbook-muted" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-textbook-border"
          >
            <div className="p-4 space-y-4">
              {loading && (
                <div className="flex items-center gap-2 py-4 text-sm text-textbook-muted">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-amber-500 border-t-transparent" />
                  Generating summary...
                </div>
              )}

              {error && (
                <p className="text-sm text-red-500">{error}</p>
              )}

              {data && (
                <>
                  <div className="flex items-center gap-3 text-xs text-textbook-muted">
                    <span className="flex items-center gap-1"><Brain className="w-3.5 h-3.5" /> {data.summary.difficulty}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {data.summary.estimatedTime}</span>
                    <span className={cn('px-1.5 py-0.5 rounded text-[9px] font-medium', diffColor(data.summary.difficulty))}>
                      {data.summary.difficulty}
                    </span>
                  </div>

                  {data.summary.prerequisites.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-textbook-muted mb-1">Prerequisites</p>
                      <div className="flex flex-wrap gap-1">
                        {data.summary.prerequisites.map((p, i) => (
                          <span key={i} className="px-2 py-0.5 bg-textbook-bg border border-textbook-border text-[10px] rounded text-textbook-text">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.summary.keyTakeaways.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-textbook-muted mb-2">Key Takeaways</p>
                      <ul className="space-y-1.5">
                        {data.summary.keyTakeaways.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-textbook-text">
                            <span className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {data.sections.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-textbook-muted mb-2 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" /> Chapter Sections
                      </p>
                      <div className="space-y-1.5">
                        {data.sections.map((section, i) => (
                          <div key={i} className="p-2 bg-textbook-bg/50 border border-textbook-border/50 rounded-lg">
                            <p className="text-xs font-medium text-textbook-text">{section.title}</p>
                            <p className="text-[10px] text-textbook-muted mt-0.5 line-clamp-2">{section.preview}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {data.keyConcepts.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-textbook-muted mb-1">Key Concepts</p>
                      <div className="flex flex-wrap gap-1">
                        {data.keyConcepts.map((concept, i) => (
                          <span key={i} className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-[10px] font-medium rounded-full border border-amber-200 dark:border-amber-800">
                            {concept}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}