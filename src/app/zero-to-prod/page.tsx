'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { CHAPTERS_ZTP } from '@/lib/chapters-zero-to-prod';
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
  Layers,
  Globe,
  Download,
} from 'lucide-react';

const ZTP_FEATURES = [
  {
    title: 'Zero to Production',
    description: 'Start with a blank folder. End with a live, production-grade app deployed to the cloud.',
    icon: Rocket,
  },
  {
    title: 'Real-World Metaphors First',
    description: 'Every concept introduced with a plain-English analogy (restaurants, libraries, post offices) before any code appears.',
    icon: GraduationCap,
  },
  {
    title: 'Full-Stack Coverage',
    description: 'Frontend (React), Backend (Node.js), Database (PostgreSQL/MongoDB), DevOps (Docker, CI/CD), and Deployment.',
    icon: Layers,
  },
  {
    title: '26 Chapters, 5 Parts',
    description: 'Structured learning path from internet fundamentals to a complete capstone project walkthrough.',
    icon: BookOpen,
  },
  {
    title: 'Key Takeaways & Pitfalls',
    description: 'Every chapter ends with actionable summaries and hard-won lessons from real production apps.',
    icon: Shield,
  },
  {
    title: 'Stack Decision Matrix',
    description: 'Appendix maps 50+ app types (fintech, social, e-commerce, IoT) to exact technology recommendations.',
    icon: Globe,
  },
];

const PARTS = [
  { name: 'Part 1', title: 'The Big Picture', icon: Globe, color: 'from-blue-500 to-cyan-500', chapters: 'Ch 1-4' },
  { name: 'Part 2', title: 'Frontend Engineering', icon: Layers, color: 'from-violet-500 to-purple-500', chapters: 'Ch 5-9' },
  { name: 'Part 3', title: 'Backend Engineering', icon: Zap, color: 'from-emerald-500 to-teal-500', chapters: 'Ch 10-14' },
  { name: 'Part 4', title: 'Database Engineering', icon: Shield, color: 'from-amber-500 to-orange-500', chapters: 'Ch 15-19' },
  { name: 'Part 5', title: 'DevOps & Infrastructure', icon: Rocket, color: 'from-rose-500 to-pink-500', chapters: 'Ch 20-25' },
  { name: 'Part 6', title: 'Final Project Walkthrough', icon: BookOpen, color: 'from-indigo-500 to-violet-500', chapters: 'Ch 26' },
];

export default function ZeroToProdLanding() {
  const { openSearch } = useSearchModal();
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [currentChapterNum, setCurrentChapterNum] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('completedChaptersZTP');
    if (saved) {
      const parsed = JSON.parse(saved);
      setCompletedChapters(parsed);
      const nextUp = CHAPTERS_ZTP.find(c => !parsed.includes(c.number));
      if (nextUp) setCurrentChapterNum(nextUp.number);
    } else {
      setCurrentChapterNum(1);
    }
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-textbook-bg text-textbook-text transition-colors duration-300">
      {/* Background ambient glows */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-emerald-400/20 dark:bg-emerald-500/10 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute top-40 right-1/4 w-96 h-96 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse" style={{ animationDuration: '12s' }} />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-textbook-card/85 backdrop-blur-md border-b border-textbook-border no-print transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-emerald-600" />
              <span className="font-bold text-lg text-textbook-text">From Zero to Production</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="hidden md:flex items-center gap-6 mr-2">
                <Link href="/zero-to-prod" className="text-primary-600 font-medium">Home</Link>
                <Link href="/" className="text-textbook-muted hover:text-primary-600 transition-colors">AI Guide</Link>
                <Link href="/zero-to-prod#chapters" className="text-textbook-muted hover:text-primary-600 transition-colors">Chapters</Link>
                <button onClick={openSearch} className="text-textbook-muted hover:text-primary-600 transition-colors">Search</button>
              </div>
              <ThemeToggle />
              <Link href="/zero-to-prod/chapters/how-the-internet-works" className="btn-primary no-print py-2 px-4" style={{background: 'linear-gradient(135deg, #059669, #0d9488)'}}>Start Learning</Link>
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
            className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-4 py-2 rounded-full text-sm font-medium mb-6"
          >
            <Zap className="w-4 h-4" />
            <span>26 Chapters • 5 Major Parts • 80+ Hours • Zero to Live URL</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-textbook-text mb-6"
          >
            From Zero to{' '}
            <span className="text-emerald-600 dark:text-emerald-400">Production</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl sm:text-2xl text-textbook-muted max-w-3xl mx-auto mb-10"
          >
            The complete blueprint for building web & mobile apps. Master frontend, backend,
            database, DevOps, and deployment — from a blank folder to a live, production-grade application.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Link
              href="/zero-to-prod/chapters/how-the-internet-works"
              className="btn-primary w-full sm:w-auto shadow-lg shadow-emerald-500/20"
              style={{background: 'linear-gradient(135deg, #059669, #0d9488)'}}
            >
              <Terminal className="w-5 h-5 mr-2" />
              Start Chapter 1
            </Link>
            <Link href="/zero-to-prod#chapters" className="btn-secondary w-full sm:w-auto hover:border-emerald-500/50">
              View All Chapters
            </Link>
            <a
              href="/pdf/zero-to-prod/zero-to-prod-complete.pdf"
              download
              className="btn-secondary w-full sm:w-auto hover:border-emerald-500/50 flex items-center justify-center"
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
              <div className="text-3xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400">{CHAPTERS_ZTP.length}</div>
              <div className="text-sm text-textbook-muted mt-1">Chapters</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400">5</div>
              <div className="text-sm text-textbook-muted mt-1">Major Parts</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400">80+</div>
              <div className="text-sm text-textbook-muted mt-1">Hours of Content</div>
            </div>
            <div className="text-center p-4 bg-textbook-card/40 backdrop-blur-sm rounded-xl border border-textbook-border">
              <div className="text-3xl sm:text-4xl font-bold text-emerald-600 dark:text-emerald-400">1</div>
              <div className="text-sm text-textbook-muted mt-1">Full-Stack Project</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Part Overview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">The 5-Part Journey</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">Each part builds on the last. From "what is the internet" to deploying a full SaaS app.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PARTS.map((part, index) => (
              <motion.div
                key={part.title}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="chapter-card group p-6"
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br",
                  part.color,
                  "bg-opacity-20"
                )}>
                  <part.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-textbook-text mb-1">{part.name}: {part.title}</h3>
                <p className="text-xs text-textbook-muted mb-3">{part.chapters}</p>
                <p className="text-sm text-textbook-muted">
                  {index === 0 && 'Understand clients, servers, APIs, and the three-tier architecture. Choose your tech stack and set up your dev environment.'}
                  {index === 1 && 'Master HTML, CSS, JavaScript, and React. Style with Tailwind, manage state, and connect your frontend to a backend API.'}
                  {index === 2 && 'Build RESTful APIs with Node.js and Express. Implement authentication with JWT, secure your app, and add real-time features.'}
                  {index === 3 && 'Design schemas in PostgreSQL and MongoDB. Master indexing, query optimization, and ORMs like Prisma and Mongoose.'}
                  {index === 4 && 'Git, cloud hosting, Docker, CI/CD pipelines, monitoring, and the production go-live checklist.'}
                  {index === 5 && 'Build a complete Task Management SaaS from scratch — every command and every code snippet in full.'}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">What Makes This Book Different</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">Not another tutorial that copies the docs. A structured reference built for real understanding.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ZTP_FEATURES.map((feature, index) => (
              <motion.div
                key={feature.title}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="chapter-card group h-full flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/80 rounded-xl flex items-center justify-center mb-4 group-hover:bg-emerald-600 dark:group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <feature.icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400 group-hover:text-white transition-colors" />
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
      <section id="chapters" className="py-20 px-4 sm:px-6 lg:px-8 bg-textbook-card/30 border-y border-textbook-border backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">All 26 Chapters</h2>
            <p className="text-xl text-textbook-muted max-w-2xl mx-auto">A structured path from absolute beginner to shipping production software.</p>
          </div>

          <div className="space-y-4">
            {CHAPTERS_ZTP.map((chapter) => {
              const isCompleted = completedChapters.includes(chapter.number);
              const isCurrent = currentChapterNum === chapter.number;

              return (
                <motion.div
                  key={chapter.slug}
                  whileHover={{ x: 4, scale: 1.002 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <Link
                    href={`/zero-to-prod/chapters/${chapter.slug}`}
                    className={cn(
                      "chapter-card flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 group relative overflow-hidden",
                      isCurrent && "border-emerald-500 dark:border-emerald-500 shadow-sm shadow-emerald-500/5 bg-emerald-50/20 dark:bg-emerald-950/10"
                    )}
                  >
                    <div className={cn(
                      "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-colors duration-300",
                      isCompleted
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : isCurrent
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                        : "bg-emerald-100 dark:bg-slate-800 text-emerald-600 dark:text-slate-400"
                    )}>
                      {isCompleted ? "✓" : formatChapterNumber('zero-to-prod', chapter.number)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{chapter.part}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-textbook-text group-hover:text-emerald-600 transition-colors">
                          Chapter {formatChapterNumber('zero-to-prod', chapter.number)}: {chapter.title}
                        </h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-medium">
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
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500 text-white font-medium animate-pulse">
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

                    <ArrowRight className="w-6 h-6 text-textbook-border group-hover:text-emerald-600 transition-colors flex-shrink-0" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-4">Start Building</h2>
          <p className="text-xl text-textbook-muted mb-8">No experience required. Chapter 1 explains the internet using a coffee shop analogy — no code. Chapter 4 has you writing your first program.</p>
          <Link href="/zero-to-prod/chapters/how-the-internet-works" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4 shadow-lg shadow-emerald-500/20" style={{background: 'linear-gradient(135deg, #059669, #0d9488)'}}>
            <Terminal className="w-5 h-5" />
            Start Chapter 1: How the Internet Works
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-textbook-border bg-textbook-card transition-colors duration-300 no-print">
        <div className="max-w-7xl mx-auto text-center text-textbook-muted text-sm">
          <p>From Zero to Production: The Complete Blueprint for Building Web & Mobile Apps</p>
          <p className="mt-1">Built with Next.js, TypeScript, Tailwind, and years of production experience.</p>
          <div className="mt-4 flex items-center justify-center gap-4 text-xs">
            <span>26 Chapters</span>
            <span>•</span>
            <span>5 Major Parts</span>
            <span>•</span>
            <span>80+ Hours</span>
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
