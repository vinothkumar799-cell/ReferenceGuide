'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { CHAPTERS } from '@/lib/chapters';
import { CHAPTERS_ZTP } from '@/lib/chapters-zero-to-prod';
import { CHAPTERS_JS } from '@/lib/chapters-javascript';
import { CHAPTERS_PY } from '@/lib/chapters-python';
import { features, toolCategories, totalHours } from '@/lib/landing-data';
import { formatChapterNumber } from '@/lib/books';
import ThemeToggle from '@/components/ThemeToggle';
import { cn } from '@/lib/utils';
import { useSearchModal } from '@/components/SearchContext';
import {
  BookOpen,
  Rocket,
  Zap,
  Shield,
  GraduationCap,
  Terminal,
  ArrowRight,
  CheckCircle,
  Clock,
  Brain,
  Layers,
  Globe,
  FileText,
  Grid3x3,
  BookMarked,
  Download,
} from 'lucide-react';

export default function HomePage() {
  const { openSearch } = useSearchModal();
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [currentChapterNum, setCurrentChapterNum] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('All');

  useEffect(() => {
    const saved = localStorage.getItem('completedChapters');
    if (saved) {
      const parsed = JSON.parse(saved);
      setCompletedChapters(parsed);
      
      // Find the first uncompleted chapter to mark as "Next Up"
      const nextUp = CHAPTERS.find(c => !parsed.includes(c.number));
      if (nextUp) {
        setCurrentChapterNum(nextUp.number);
      } else {
        setCurrentChapterNum(null);
      }
    } else {
      setCurrentChapterNum(1); // Default next up is chapter 1
    }
  }, []);

  const categories = ['All', ...toolCategories.map(c => c.name)];

  return (
    <div className="min-h-screen relative overflow-hidden bg-textbook-bg text-textbook-text transition-colors duration-300">
      {/* Background ambient glows */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary-400/20 dark:bg-primary-500/10 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute top-40 right-1/4 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-500/10 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse" style={{ animationDuration: '12s' }} />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-textbook-card/85 backdrop-blur-md border-b border-textbook-border no-print transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-primary-600" />
              <span className="font-bold text-lg text-textbook-text">AI Developer's Reference Guide</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="hidden md:flex items-center gap-6 mr-2">
                <Link href="#chapters" className="text-textbook-muted hover:text-primary-600 transition-colors">Chapters</Link>
                <Link href="#tools" className="text-textbook-muted hover:text-primary-600 transition-colors">Tools</Link>
                <Link href="/reference" className="text-textbook-muted hover:text-primary-600 transition-colors">Reference</Link>
                <button onClick={openSearch} className="text-textbook-muted hover:text-primary-600 transition-colors">Search</button>
              </div>
              <ThemeToggle />
              <Link href="/chapters/what-is-software" className="btn-primary no-print py-2 px-4">Start Learning</Link>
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
            className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-950/40 border border-primary-200 dark:border-primary-900/50 text-primary-700 dark:text-primary-300 px-4 py-2 rounded-full text-sm font-medium mb-6"
          >
            <Zap className="w-4 h-4 text-primary-600 dark:text-primary-400" />
            <span>{CHAPTERS.length} Chapters • ~{totalHours}+ Hours • Zero to Production</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-textbook-text mb-6"
          >
            Build Production-Grade Software{' '}
            <span className="text-primary-600 dark:text-primary-400">with AI Agents</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl sm:text-2xl text-textbook-muted max-w-3xl mx-auto mb-10"
          >
            A complete textbook for beginners. Learn to orchestrate specialized AI agents to architect, code, test, deploy, and operate real applications — from prototype to production.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link href="/chapters/what-is-software" className="btn-primary w-full sm:w-auto shadow-lg shadow-primary-500/20">
              <Terminal className="w-5 h-5 mr-2" />
              Start Chapter 1
            </Link>
            <Link href="#chapters" className="btn-secondary w-full sm:w-auto hover:border-primary-500/50">
              View All Chapters
            </Link>
            <a href="/pdf/ai-agents/ai-agents-complete.pdf" download className="btn-secondary w-full sm:w-auto hover:border-primary-500/50 flex items-center justify-center">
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
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400">{CHAPTERS.length}</div>
              <div className="text-sm text-textbook-muted mt-1">Chapters</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400">{totalHours}+</div>
              <div className="text-sm text-textbook-muted mt-1">Hours of Content</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400">1</div>
              <div className="text-sm text-textbook-muted mt-1">Complete Project</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-primary-600 dark:text-primary-400">∞</div>
              <div className="text-sm text-textbook-muted mt-1">Lifetime Access</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Why This Textbook?</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">Traditional tutorials teach syntax. This textbook teaches <strong>software engineering</strong> with AI as your force multiplier.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="block"
              >
                <Link
                  href="/chapters/what-is-software"
                  className="chapter-card group h-full flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 bg-primary-100 dark:bg-primary-950/80 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary-600 dark:group-hover:bg-primary-500 group-hover:text-white transition-colors">
                      <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400 group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="text-xl font-semibold text-textbook-text mb-2">{feature.title}</h3>
                    <p className="text-textbook-muted">{feature.description}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter Overview */}
      <section id="chapters" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Your Learning Journey</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">Each chapter builds on the last. One project, growing from idea to production.</p>
          </div>

          <div className="space-y-4">
            {CHAPTERS.map((chapter) => {
              const isCompleted = completedChapters.includes(chapter.number);
              const isCurrent = currentChapterNum === chapter.number;

              return (
                <motion.div
                  key={chapter.slug}
                  whileHover={{ x: 4, scale: 1.002 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <Link
                    href={`/chapters/${chapter.slug}`}
                    className={cn(
                      "chapter-card flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 group relative overflow-hidden",
                      isCurrent && "border-primary-500 dark:border-primary-500 shadow-sm shadow-primary-500/5 bg-primary-50/20 dark:bg-primary-950/10"
                    )}
                  >
                    {/* Progress indicator */}
                    <div className={cn(
                      "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-colors duration-300",
                      isCompleted
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : isCurrent
                        ? "bg-primary-600 text-white shadow-md shadow-primary-500/20"
                        : "bg-primary-100 dark:bg-slate-800 text-primary-600 dark:text-slate-400"
                    )}>
                      {isCompleted ? "✓" : formatChapterNumber('ai-agents', chapter.number)}
                    </div>

                    {/* Chapter content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-textbook-text group-hover:text-primary-600 transition-colors">
                          Chapter {formatChapterNumber('ai-agents', chapter.number)}: {chapter.title}
                        </h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-950/80 text-primary-700 dark:text-primary-300 font-medium">
                          {chapter.difficulty}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-medium">
                          ~{chapter.estimatedTime}
                        </span>
                        {isCompleted && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-medium">
                            Completed
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-500 text-white font-medium animate-pulse">
                            Next Up
                          </span>
                        )}
                      </div>
                      <p className="text-textbook-muted mb-3">{chapter.subtitle}</p>
                      <p className="text-sm text-textbook-muted line-clamp-2">{chapter.description}</p>
                    </div>

                    {/* Key concepts */}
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

                    <ArrowRight className="w-6 h-6 text-textbook-border group-hover:text-primary-600 transition-colors flex-shrink-0" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tools & Tech Stack */}
      <section id="tools" className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Tools You'll Master</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">Industry-standard toolchain. No toy frameworks. Everything used in production at top tech companies.</p>
          </div>

          {/* Tab Filters */}
          <div className="flex items-center justify-start md:justify-center gap-2 mb-10 overflow-x-auto pb-3 scrollbar-none scroll-smooth">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 border",
                  activeTab === cat
                    ? "bg-primary-600 border-primary-600 text-white shadow-sm shadow-primary-500/20"
                    : "bg-textbook-card border-textbook-border text-textbook-muted hover:text-textbook-text hover:border-textbook-muted"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-h-[300px]">
            <AnimatePresence mode="popLayout">
              {toolCategories
                .filter((category) => activeTab === 'All' || category.name === activeTab)
                .map((category) => (
                  <motion.div
                    key={category.name}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.3 }}
                    className="mb-8 last:mb-0"
                  >
                    <h3 className="text-md font-semibold text-primary-600 dark:text-primary-400 mb-4 flex items-center gap-2">
                      <span className="w-1 h-5 bg-primary-600 dark:bg-primary-400 rounded-full" />
                      {category.name}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {category.tools.map((tool) => (
                        <motion.div
                          key={tool.name}
                          whileHover={{ scale: 1.01, y: -2 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Link href={`/tools/${tool.slug}`} className="card p-3 group hover:shadow-md transition-all h-full block">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded bg-primary-100 dark:bg-primary-950/80 flex items-center justify-center text-xs font-bold text-primary-700 dark:text-primary-300 flex-shrink-0">
                                {tool.icon}
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-sm text-textbook-text group-hover:text-primary-600 transition-colors truncate">{tool.name}</div>
                                <div className="text-[10px] text-textbook-muted leading-tight line-clamp-2 mt-0.5">{tool.description}</div>
                              </div>
                            </div>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Reference */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Reference Materials</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">
              Quick-access glossary, appendices, cheat sheets, and cards — bookmark these for daily use.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: BookMarked, title: 'Glossary', desc: 'A–Z definitions of key terms', href: '/reference/glossary', color: 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300' },
              { icon: FileText, title: 'Appendices', desc: 'Docker, Git, HTTP, SQL references', href: '/reference/appendix/docker-cli', color: 'bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300' },
              { icon: Layers, title: 'Cheat Sheets', desc: 'Git, React, TypeScript, Docker Compose', href: '/reference/cheat-sheet/git-basics', color: 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300' },
              { icon: Grid3x3, title: 'Quick Cards', desc: 'Ultra-compact syntax references', href: '/reference/cards', color: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' },
            ].map((ref) => (
              <Link key={ref.title} href={ref.href} className="card p-5 group hover:shadow-md transition-all text-center">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${ref.color}`}>
                  <ref.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-textbook-text group-hover:text-primary-600 transition-colors mb-1">{ref.title}</h3>
                <p className="text-sm text-textbook-muted">{ref.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Book Switcher */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Choose Your Learning Path</h2>
            <p className="text-xl text-textbook-muted max-w-3xl mx-auto">Four tracks, each self-contained. Pick the one that matches your goal right now — you can always switch later.</p>
          </div>

          {(() => {
            const theme = (c: string) => {
              const map: Record<string, {
                border: string;
                badge: string;
                bgLight: string; bgDark: string;
                textLight: string; textDark: string;
                icon: string;
                gradient: string;
                bgBar: string;
                bgHover: string; darkBgHover: string;
                buttonBg: string; darkButtonBg: string;
                shadowHover: string;
              }> = {
                primary: {
                  border: 'border-primary-200 dark:border-primary-800',
                  badge: 'bg-primary-600',
                  bgLight: 'bg-primary-100', bgDark: 'dark:bg-primary-950/80',
                  textLight: 'text-primary-700', textDark: 'dark:text-primary-300',
                  icon: 'text-primary-600 dark:text-primary-400',
                  gradient: 'from-primary-500 to-sky-500',
                  bgBar: 'bg-primary-500',
                  bgHover: 'group-hover:bg-primary-600', darkBgHover: 'dark:group-hover:bg-primary-500',
                  buttonBg: 'bg-primary-100', darkButtonBg: 'dark:bg-primary-950/80',
                  shadowHover: 'group-hover:shadow-primary-500/10',
                },
                emerald: {
                  border: 'border-emerald-200 dark:border-emerald-800',
                  badge: 'bg-emerald-600',
                  bgLight: 'bg-emerald-100', bgDark: 'dark:bg-emerald-950/80',
                  textLight: 'text-emerald-700', textDark: 'dark:text-emerald-300',
                  icon: 'text-emerald-600 dark:text-emerald-400',
                  gradient: 'from-emerald-500 to-teal-500',
                  bgBar: 'bg-emerald-500',
                  bgHover: 'group-hover:bg-emerald-600', darkBgHover: 'dark:group-hover:bg-emerald-500',
                  buttonBg: 'bg-emerald-100', darkButtonBg: 'dark:bg-emerald-950/80',
                  shadowHover: 'group-hover:shadow-emerald-500/10',
                },
                amber: {
                  border: 'border-amber-200 dark:border-amber-800',
                  badge: 'bg-amber-600',
                  bgLight: 'bg-amber-100', bgDark: 'dark:bg-amber-950/80',
                  textLight: 'text-amber-700', textDark: 'dark:text-amber-300',
                  icon: 'text-amber-600 dark:text-amber-400',
                  gradient: 'from-amber-500 to-yellow-500',
                  bgBar: 'bg-amber-500',
                  bgHover: 'group-hover:bg-amber-600', darkBgHover: 'dark:group-hover:bg-amber-500',
                  buttonBg: 'bg-amber-100', darkButtonBg: 'dark:bg-amber-950/80',
                  shadowHover: 'group-hover:shadow-amber-500/10',
                },
                blue: {
                  border: 'border-blue-200 dark:border-blue-800',
                  badge: 'bg-blue-600',
                  bgLight: 'bg-blue-100', bgDark: 'dark:bg-blue-950/80',
                  textLight: 'text-blue-700', textDark: 'dark:text-blue-300',
                  icon: 'text-blue-600 dark:text-blue-400',
                  gradient: 'from-blue-500 to-sky-500',
                  bgBar: 'bg-blue-500',
                  bgHover: 'group-hover:bg-blue-600', darkBgHover: 'dark:group-hover:bg-blue-500',
                  buttonBg: 'bg-blue-100', darkButtonBg: 'dark:bg-blue-950/80',
                  shadowHover: 'group-hover:shadow-blue-500/10',
                },
              };
              return map[c] || map.primary;
            };

            const BOOK_CARDS = [
              {
                slug: 'ai-agents',
                href: '/chapters/what-is-software',
                colorKey: 'primary' as const,
                badge: 'Flagship',
                icon: Brain,
                title: "AI Developer's Reference Guide",
                subtitle: 'Build Production-Grade Software with AI Agents',
                desc: 'Orchestrate specialized AI agents to architect, code, test, deploy, and operate real applications — from prototype to production.',
                chapterCount: CHAPTERS.length,
                hours: `${totalHours}+`,
                tags: ['Architect Agent', 'Frontend Agent', 'Backend Agent', 'Prompt Engineering', 'CI/CD', 'Observability'],
                chaptersList: CHAPTERS,
                storageKey: 'completedChapters',
              },
              {
                slug: 'zero-to-prod',
                href: '/zero-to-prod/chapters/how-the-internet-works',
                colorKey: 'emerald' as const,
                badge: 'Full-Stack',
                icon: Layers,
                title: 'From Zero to Production',
                subtitle: 'The Complete Blueprint for Building Web & Mobile Apps',
                desc: 'Master frontend, backend, database, DevOps, and deployment — from a blank folder to a live, production-grade application.',
                chapterCount: CHAPTERS_ZTP.length,
                hours: '80+',
                tags: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'CI/CD', 'AWS'],
                chaptersList: CHAPTERS_ZTP,
                storageKey: 'completedChaptersZTP',
              },
              {
                slug: 'javascript',
                href: '/javascript/chapters/js-introduction',
                colorKey: 'amber' as const,
                badge: 'Language',
                icon: Terminal,
                title: 'JavaScript Language Mastery',
                subtitle: 'From Variables to Modern Patterns',
                desc: 'Browser APIs, Node.js, the event loop, promises, modules, bundlers, and testing with Vitest. Everything you need to write modern JavaScript.',
                chapterCount: CHAPTERS_JS.length,
                hours: '~17',
                tags: ['ES6+', 'DOM', 'Node.js', 'npm', 'Async/Await', 'Vitest'],
                chaptersList: CHAPTERS_JS,
                storageKey: 'completedChaptersJS',
              },
              {
                slug: 'python',
                href: '/python/chapters/py-introduction',
                colorKey: 'blue' as const,
                badge: 'Language',
                icon: Terminal,
                title: 'Python Language Mastery',
                subtitle: 'From First Script to Automation',
                desc: 'OOP, standard library, virtual environments, pytest, API clients with requests, web scraping with BeautifulSoup, and automation scripts.',
                chapterCount: CHAPTERS_PY.length,
                hours: '~17',
                tags: ['pytest', 'OOP', 'Standard Library', 'pip', 'Requests', 'BeautifulSoup'],
                chaptersList: CHAPTERS_PY,
                storageKey: 'completedChaptersPY',
              },
            ];

            return (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {BOOK_CARDS.map((card, idx) => {
                  const t = theme(card.colorKey);
                  const completedNums = completedChapters.filter(n => card.chaptersList.some((c: any) => c.number === n));
                  const progress = card.chaptersList.length > 0 ? Math.round((completedNums.length / card.chaptersList.length) * 100) : 0;
                  const isStarted = completedNums.length > 0;

                  return (
                    <Link key={card.slug} href={card.href} className="block group">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: idx * 0.08 }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className={cn(
                          'card p-6 h-full flex flex-col relative transition-all duration-300 border-2 pt-8 overflow-visible',
                          t.border,
                          'group-hover:shadow-xl dark:group-hover:shadow-black/30',
                          t.shadowHover,
                          'group-hover:border-transparent'
                        )}
                      >
                        <div className={cn('absolute inset-0 opacity-0 group-hover:opacity-5 dark:group-hover:opacity-10 transition-opacity duration-300 bg-gradient-to-br', t.gradient)} />

                        <div className={cn('absolute -top-3 left-6 px-3 py-1 text-white text-xs font-bold rounded-full shadow-md z-10', t.badge)}>
                          {card.badge}
                        </div>

                        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300', t.bgLight, t.bgDark, t.bgHover, t.darkBgHover)}>
                          <card.icon className={cn('w-6 h-6 transition-colors duration-300', t.icon, 'group-hover:text-white')} />
                        </div>

                        <h3 className="text-lg font-bold text-textbook-text mb-1 transition-colors group-hover:text-[var(--accent)]">{card.title}</h3>
                        <p className="text-sm text-textbook-muted mb-3 leading-snug">{card.subtitle}</p>

                        <p className="text-xs text-textbook-muted leading-relaxed mb-4 line-clamp-3 flex-1">{card.desc}</p>

                        <div className="flex items-center gap-3 mb-4 text-xs text-textbook-muted">
                          <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{card.chapterCount} chapters</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{card.hours}</span>
                          <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-medium', t.bgLight, t.bgDark, t.textLight, t.textDark)}>
                            Beginner → Advanced
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {card.tags.slice(0, 4).map(tag => (
                            <span key={tag} className={cn('px-2 py-0.5 text-[10px] rounded font-medium transition-colors', t.bgLight, t.bgDark, t.textLight, t.textDark)}>
                              {tag}
                            </span>
                          ))}
                          {card.tags.length > 4 && (
                            <span className="px-2 py-0.5 text-[10px] rounded bg-textbook-bg text-textbook-muted">+{card.tags.length - 4}</span>
                          )}
                        </div>

                        {isStarted && (
                          <div className="mb-3">
                            <div className="flex items-center justify-between text-xs text-textbook-muted mb-1">
                              <span>Progress</span>
                              <span>{completedNums.length}/{card.chapterCount}</span>
                            </div>
                            <div className="h-1.5 bg-textbook-border rounded-full overflow-hidden">
                              <div className={cn('h-full rounded-full transition-all duration-500', t.bgBar)} style={{ width: `${progress}%` }} />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 border-t border-textbook-border">
                          <span className="text-xs font-semibold text-textbook-muted transition-colors group-hover:text-[var(--accent)]">
                            {isStarted ? 'Continue Learning' : 'Start Learning'}
                          </span>
                          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300', t.buttonBg, t.darkButtonBg, t.bgHover, t.darkBgHover)}>
                            <ArrowRight className={cn("w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-white", t.textLight, t.textDark)} />
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </section>

      {/* Who Is This For */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Is This For You?</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: 'Complete Beginners',
                description: 'Never written code? Perfect. We explain every concept with real-world analogies before showing any syntax.',
                icon: GraduationCap,
              },
              {
                title: 'Career Switchers',
                description: 'Moving from another field? Build a portfolio project that demonstrates full-stack + DevOps + AI skills.',
                icon: Rocket,
              },
              {
                title: 'Developers Learning AI',
                description: 'Already code but want to integrate AI agents into your workflow? Learn the orchestration patterns.',
                icon: Brain,
              },
            ].map((item, index) => (
              <motion.div 
                key={index}
                whileHover={{ y: -4 }}
                className="card p-6 text-center"
              >
                <div className="w-14 h-14 bg-primary-100 dark:bg-primary-950 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-xl font-semibold text-textbook-text mb-2">{item.title}</h3>
                <p className="text-textbook-muted">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Prerequisites */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary-50 dark:bg-primary-950/20 border-y border-textbook-border transition-colors duration-300">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-6">What You Need to Start</h2>
          <div className="max-w-2xl mx-auto space-y-4 text-left">
            {[
              'A computer (Windows, Mac, or Linux) with 8GB+ RAM',
              'Internet connection for downloading tools',
              'Willingness to experiment and learn from mistakes',
              '~30 minutes for initial setup (we provide one-command scripts)',
              'Anthropic API key (~$5 credit) or free alternatives',
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 text-textbook-text">
                <CheckCircle className="w-5 h-5 text-primary-600 dark:text-primary-400 flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Ready to Build?</h2>
          <p className="text-xl text-textbook-muted mb-8">Your first AI-generated project is 30 minutes away. Chapter 1 starts with concepts — no code required.</p>
          <Link href="/chapters/what-is-software" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4 shadow-lg shadow-primary-500/20">
            <Terminal className="w-5 h-5" />
            Start Chapter 1: What Is Software Really?
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-textbook-border bg-textbook-card transition-colors duration-300 no-print">
        <div className="max-w-7xl mx-auto text-center text-textbook-muted text-sm">
          <p>AI Developer's Production-Grade Reference Guide</p>
          <p className="mt-1">Built with Next.js, TypeScript, Tailwind, and ❤️ by developers learning to teach.</p>
          <div className="mt-4 flex items-center justify-center gap-4 text-xs">
            <span>{CHAPTERS.length} Chapters</span>
            <span>•</span>
            <span>~{totalHours}+ Hours</span>
            <span>•</span>
            <span>One Complete Project</span>
            <span>•</span>
            <span>Zero Prerequisites</span>
          </div>
        </div>
      </footer>
    </div>
  );
}