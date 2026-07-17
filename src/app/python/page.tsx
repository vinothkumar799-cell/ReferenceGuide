'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CHAPTERS_PY } from '@/lib/chapters-python';
import { formatChapterNumber } from '@/lib/books';
import ThemeToggle from '@/components/ThemeToggle';
import { cn } from '@/lib/utils';
import { useSearchModal } from '@/components/SearchContext';
import {
  BookOpen,
  Terminal,
  ArrowRight,
  CheckCircle,
  Clock,
  Globe,
  Zap,
  Layers,
  Download,
} from 'lucide-react';

const PY_FEATURES = [
  {
    title: 'Readable by Design',
    description: 'Python emphasizes clean, readable code. Learn idiomatic Python that follows PEP 8 and the Zen of Python.',
    icon: BookOpen,
  },
  {
    title: 'Batteries Included',
    description: 'Python ships with an extensive standard library — JSON, CSV, regex, datetime, and more at your fingertips.',
    icon: Globe,
  },
  {
    title: 'Practical Automation',
    description: 'From file processing to web scraping and API clients — Python is the go-to language for automation.',
    icon: Zap,
  },
  {
    title: '12 Chapters, Hands-On',
    description: 'From your first print() to automation scripts and testing with pytest — every chapter has runnable examples.',
    icon: Terminal,
  },
  {
    title: 'Real-World Tooling',
    description: 'venv, pip, pytest, requests, BeautifulSoup — the same tools used by professional Python developers.',
    icon: Layers,
  },
  {
    title: 'No Prior Knowledge Needed',
    description: 'Start from zero. Python was designed for beginners. Prior programmers will move faster through the early chapters.',
    icon: CheckCircle,
  },
];

export default function PythonLanding() {
  const { openSearch } = useSearchModal();
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [currentChapterNum, setCurrentChapterNum] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('completedChaptersPY');
    if (saved) {
      const parsed = JSON.parse(saved);
      setCompletedChapters(parsed);
      const nextUp = CHAPTERS_PY.find(c => !parsed.includes(c.number));
      if (nextUp) setCurrentChapterNum(nextUp.number);
    } else {
      setCurrentChapterNum(1);
    }
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-textbook-bg text-textbook-text transition-colors duration-300">
      {/* Background ambient glows */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute top-40 right-1/4 w-96 h-96 bg-sky-400/20 dark:bg-sky-500/10 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse" style={{ animationDuration: '12s' }} />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-textbook-card/85 backdrop-blur-md border-b border-textbook-border no-print transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <span className="font-bold text-lg text-textbook-text">Python Language Mastery</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="hidden md:flex items-center gap-6 mr-2">
                <Link href="/python" className="text-blue-600 font-medium">Home</Link>
                <Link href="/" className="text-textbook-muted hover:text-blue-600 transition-colors">AI Guide</Link>
                <Link href="/python#chapters" className="text-textbook-muted hover:text-blue-600 transition-colors">Chapters</Link>
                <button onClick={openSearch} className="text-textbook-muted hover:text-blue-600 transition-colors">Search</button>
              </div>
              <ThemeToggle />
              <Link href="/python/chapters/py-introduction" className="btn-primary no-print py-2 px-4" style={{background: 'linear-gradient(135deg, #2563EB, #3B82F6)'}}>Start Learning</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-full text-sm font-medium mb-6"
          >
            <Zap className="w-4 h-4" />
            <span>12 Chapters • ~17 Hours • From First Script to Automation</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-textbook-text mb-6"
          >
            Python Language{' '}
            <span className="text-blue-600 dark:text-blue-400">Mastery</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl sm:text-2xl text-textbook-muted max-w-3xl mx-auto mb-10"
          >
            A complete Python learning path — from your first program to automation scripts,
            web scraping, and API clients. Covers OOP, the standard library, and pytest.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link
              href="/python/chapters/py-introduction"
              className="btn-primary w-full sm:w-auto shadow-lg shadow-blue-500/20"
              style={{background: 'linear-gradient(135deg, #2563EB, #3B82F6)'}}
            >
              <Terminal className="w-5 h-5 mr-2" />
              Start Chapter 1
            </Link>
            <Link href="/python#chapters" className="btn-secondary w-full sm:w-auto hover:border-blue-500/50">
              View All Chapters
            </Link>
            <a
              href="/pdf/python/python-complete.pdf"
              download
              className="btn-secondary w-full sm:w-auto hover:border-blue-500/50 flex items-center justify-center"
            >
              <Download className="w-5 h-5 mr-2" />
              Download Full PDF
            </a>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto"
          >
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400">{CHAPTERS_PY.length}</div>
              <div className="text-sm text-textbook-muted mt-1">Chapters</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400">~17</div>
              <div className="text-sm text-textbook-muted mt-1">Hours of Content</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400">1</div>
              <div className="text-sm text-textbook-muted mt-1">Standard Library</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-blue-600 dark:text-blue-400">3rd</div>
              <div className="text-sm text-textbook-muted mt-1">Party Packages</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">What This Module Covers</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">A structured path from absolute beginner to writing practical, real-world Python.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PY_FEATURES.map((feature, index) => (
              <motion.div
                key={feature.title}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="chapter-card group h-full flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/80 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 dark:group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <feature.icon className="w-6 h-6 text-blue-600 dark:text-blue-400 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-xl font-semibold text-textbook-text mb-2">{feature.title}</h3>
                  <p className="text-textbook-muted">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter List */}
      <section id="chapters" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">All 12 Chapters</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">From your first print() to automation scripts, web scraping, and API clients.</p>
          </div>

          <div className="space-y-4">
            {CHAPTERS_PY.map((chapter) => {
              const isCompleted = completedChapters.includes(chapter.number);
              const isCurrent = currentChapterNum === chapter.number;

              return (
                <motion.div
                  key={chapter.slug}
                  whileHover={{ x: 4, scale: 1.002 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <Link
                    href={`/python/chapters/${chapter.slug}`}
                    className={cn(
                      "chapter-card flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 group relative overflow-hidden",
                      isCurrent && "border-blue-500 dark:border-blue-500 shadow-sm shadow-blue-500/5 bg-blue-50/20 dark:bg-blue-950/10"
                    )}
                  >
                    <div className={cn(
                      "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-colors duration-300",
                      isCompleted
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        : isCurrent
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "bg-blue-100 dark:bg-slate-800 text-blue-600 dark:text-slate-400"
                    )}>
                      {isCompleted ? "\u2713" : formatChapterNumber('python', chapter.number)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-textbook-text group-hover:text-blue-600 transition-colors">
                          Chapter {formatChapterNumber('python', chapter.number)}: {chapter.title}
                        </h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-medium">
                          {chapter.difficulty}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-medium">
                          ~{chapter.estimatedTime}
                        </span>
                        {isCompleted && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 font-medium">
                            Completed
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500 text-white font-medium animate-pulse">
                            Next Up
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-textbook-muted">{chapter.subtitle}</p>
                    </div>

                    <div className="flex-shrink-0 hidden md:flex flex-wrap gap-1.5 max-w-xs justify-end">
                      {chapter.keyConcepts.slice(0, 3).map((concept) => (
                        <span key={concept} className="px-2 py-1 text-xs bg-textbook-bg dark:bg-textbook-card/80 border border-textbook-border rounded text-textbook-muted">
                          {concept}
                        </span>
                      ))}
                      {chapter.keyConcepts.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-textbook-bg dark:bg-textbook-card/80 border border-textbook-border rounded text-textbook-muted">
                          +{chapter.keyConcepts.length - 3} more
                        </span>
                      )}
                    </div>

                    <ArrowRight className="w-6 h-6 text-textbook-border group-hover:text-blue-600 transition-colors flex-shrink-0" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border backdrop-blur-sm">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Start Writing Python</h2>
          <p className="text-xl text-textbook-muted mb-8">Install Python and write your first program in under 5 minutes. Chapter 1 starts with the REPL — no files needed.</p>
          <Link href="/python/chapters/py-introduction" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4 shadow-lg shadow-blue-500/20" style={{background: 'linear-gradient(135deg, #2563EB, #3B82F6)'}}>
            <Terminal className="w-5 h-5" />
            Start Chapter 1: Hello, Python!
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-textbook-border bg-textbook-card transition-colors duration-300 no-print">
        <div className="max-w-7xl mx-auto text-center text-textbook-muted text-sm">
          <p>Python Language Mastery</p>
          <p className="mt-1">Built with Next.js, TypeScript, Tailwind, and a love for clean Python.</p>
          <div className="mt-4 flex items-center justify-center gap-4 text-xs">
            <span>12 Chapters</span>
            <span>•</span>
            <span>~17 Hours</span>
            <span>•</span>
            <span>Standard Library</span>
            <span>•</span>
            <span>No Prerequisites</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
