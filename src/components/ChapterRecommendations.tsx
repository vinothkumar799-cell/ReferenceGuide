'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronDown, ChevronUp, BookOpen, Clock, GraduationCap, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChapterMeta {
  number: number;
  title: string;
  difficulty: string;
  estimatedTime: string;
  slug: string;
  bookSlug: string;
}

interface BatchRecommendation {
  label: string;
  chapters: ChapterMeta[];
}

interface RecommendationData {
  recommendations: (ChapterMeta & { recommendationScore: number })[];
  batchRecommendations: BatchRecommendation[];
  progress: number;
  completedCount: number;
  totalCount: number;
}

interface LearningPathData {
  learningPath: ChapterMeta[][];
  estimatedTotalHours: number;
  pathDescription: string;
  totalChapters: number;
}

interface ChapterRecommendationsProps {
  bookId: string;
  bookSlug: string;
  numPrefix: string;
  className?: string;
}

export default function ChapterRecommendations({ bookId, bookSlug, numPrefix, className }: ChapterRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);
  const [learningPath, setLearningPath] = useState<LearningPathData | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'next' | 'path'>('next');

  useEffect(() => {
    if (expanded && !recommendations && !loading) {
      loadData();
    }
  }, [expanded]);

  const loadData = async () => {
    setLoading(true);
    try {
      const completedChapters: string[] = [];
      for (let i = 1; i <= 30; i++) {
        const status = localStorage.getItem(`chapter-${i}-status`);
        if (status === 'completed') completedChapters.push(`chapter-${i}`);
      }

      const recRes = await fetch('/api/chapter-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completedChapters, bookId }),
      });
      if (recRes.ok) setRecommendations(await recRes.json());

      const pathRes = await fetch(`/api/learning-path?book=${bookId}&experience=intermediate&goal=full-stack`);
      if (pathRes.ok) setLearningPath(await pathRes.json());
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const diffColor = (d: string) => {
    switch (d?.toLowerCase()) {
      case 'beginner': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300';
      case 'intermediate': return 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300';
      default: return 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300';
    }
  };

  return (
    <div className={cn('rounded-xl border border-textbook-border bg-textbook-card overflow-hidden', className)}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-textbook-bg/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-textbook-text">Learning Path & Recommendations</p>
            <p className="text-xs text-textbook-muted">Personalized next steps based on your progress</p>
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
            <div className="p-4">
              <div className="flex items-center gap-2 mb-4 border-b border-textbook-border pb-2">
                <button
                  onClick={() => setActiveTab('next')}
                  className={cn('px-3 py-1.5 rounded-md text-xs font-medium transition-colors', activeTab === 'next' ? 'bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-300' : 'text-textbook-muted hover:text-textbook-text')}
                >
                  Next Chapters
                </button>
                <button
                  onClick={() => setActiveTab('path')}
                  className={cn('px-3 py-1.5 rounded-md text-xs font-medium transition-colors', activeTab === 'path' ? 'bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-300' : 'text-textbook-muted hover:text-textbook-text')}
                >
                  Full Path
                </button>
              </div>

              {loading && (
                <div className="flex items-center gap-2 py-4 text-sm text-textbook-muted">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-500 border-t-transparent" />
                  Analyzing progress...
                </div>
              )}

              {recommendations && activeTab === 'next' && (
                <div className="space-y-2">
                  {recommendations.progress > 0 && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs text-textbook-muted mb-1">
                        <span>Progress</span>
                        <span>{recommendations.completedCount}/{recommendations.totalCount} chapters</span>
                      </div>
                      <div className="h-1.5 bg-textbook-border rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${recommendations.progress}%` }} />
                      </div>
                    </div>
                  )}

                  {recommendations.recommendations.map((rec, i) => (
                    <Link
                      key={i}
                      href={`${bookSlug}/${rec.slug}`}
                      className="flex items-center justify-between p-2.5 bg-textbook-bg/50 border border-textbook-border/50 rounded-lg hover:bg-textbook-bg transition-colors group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                          {numPrefix}-{String(rec.number).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-textbook-text truncate">{rec.title}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className={cn('px-1 py-0.5 rounded text-[8px] font-medium', diffColor(rec.difficulty))}>{rec.difficulty}</span>
                            <span className="text-[9px] text-textbook-muted">⏱ {rec.estimatedTime}</span>
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-textbook-muted group-hover:text-textbook-text transition-colors flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              )}

              {learningPath && activeTab === 'path' && (
                <div>
                  <p className="text-xs text-textbook-muted mb-3 leading-relaxed">{learningPath.pathDescription}</p>
                  <p className="text-xs text-textbook-muted mb-3">Estimated total time: ~{learningPath.estimatedTotalHours} hours</p>

                  <div className="space-y-2">
                    {learningPath.learningPath.map((batch, i) => (
                      <div key={i}>
                        {batch.map((ch, j) => (
                          <Link
                            key={j}
                            href={`${bookSlug}/${ch.slug}`}
                            className="flex items-center gap-2.5 p-2 hover:bg-textbook-bg/50 rounded-lg transition-colors group"
                          >
                            <span className="w-6 h-6 rounded-full bg-textbook-bg border border-textbook-border flex items-center justify-center text-[9px] font-bold text-textbook-muted flex-shrink-0">
                              {ch.number}
                            </span>
                            <span className="text-xs text-textbook-text flex-1 min-w-0 truncate group-hover:text-primary-600 transition-colors">
                              {ch.title}
                            </span>
                            <span className={cn('px-1.5 py-0.5 rounded text-[8px] font-medium flex-shrink-0', diffColor(ch.difficulty))}>
                              {ch.difficulty}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}