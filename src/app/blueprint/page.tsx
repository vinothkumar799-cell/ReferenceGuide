'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Info, Layers } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { useToast } from '@/components/ToastProvider';
import { cn } from '@/lib/utils';

interface ADRItem {
  id: string;
  title: string;
  category: 'frontend' | 'backend' | 'database' | 'devops' | 'setup';
  decision: string;
  status: 'Accepted' | 'Proposed';
}

const ADRs: ADRItem[] = [
  { id: 'ADR-001', title: 'Next.js App Router', category: 'frontend', decision: 'Use Next.js with App Router and TailwindCSS for high responsiveness and robust server-side rendering support.', status: 'Accepted' },
  { id: 'ADR-002', title: 'Express.js REST APIs', category: 'backend', decision: 'Develop backend core services in Node.js/Express with robust JSON routing.', status: 'Accepted' },
  { id: 'ADR-003', title: 'Stateless JWT Session Auth', category: 'backend', decision: 'Store authentication state as signed JSON Web Tokens (JWT) inside secure, HTTP-only cookie headers.', status: 'Accepted' },
  { id: 'ADR-004', title: 'PostgreSQL Relational DB', category: 'database', decision: 'Use PostgreSQL as the primary ACID-compliant storage for user details, stories, and prompts.', status: 'Accepted' },
  { id: 'ADR-005', title: 'Docker Dev Containerization', category: 'devops', decision: 'Standardize local database and backend dev tools using Docker Compose services.', status: 'Accepted' },
  { id: 'ADR-006', title: 'GitHub Actions Lint/Test', category: 'devops', decision: 'Validate code quality on every pull request using GitHub Actions CI workflow integrations.', status: 'Accepted' },
  { id: 'ADR-007', title: 'AWS ECS Hosting', category: 'devops', decision: 'Host the containerized web app, API, and DB on AWS ECS (Fargate) for production scalability.', status: 'Accepted' }
];

export default function BlueprintPage() {
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [completedZTP, setCompletedZTP] = useState<number[]>([]);
  const [checkedADRs, setCheckedADRs] = useState<string[]>([]);
  const { addToast } = useToast();

  useEffect(() => {
    // Load progress
    const savedAI = localStorage.getItem('completedChapters');
    if (savedAI) setCompletedChapters(JSON.parse(savedAI));
    
    const savedZTP = localStorage.getItem('completedChaptersZTP');
    if (savedZTP) setCompletedZTP(JSON.parse(savedZTP));

    // Load ADRs check states
    const savedADRs = localStorage.getItem('textbook-adrs');
    if (savedADRs) setCheckedADRs(JSON.parse(savedADRs));
  }, []);

  const handleToggleADR = (id: string) => {
    const updated = checkedADRs.includes(id)
      ? checkedADRs.filter(x => x !== id)
      : [...checkedADRs, id];
    setCheckedADRs(updated);
    localStorage.setItem('textbook-adrs', JSON.stringify(updated));
    addToast(checkedADRs.includes(id) ? `Deselected ${id}` : `Checked ${id}`);
  };

  // Determine active layers based on progress
  const layers = useMemo(() => {
    const combined = [...completedChapters, ...completedZTP];
    const maxChapter = combined.length > 0 ? Math.max(...combined) : 0;
    
    return {
      setup: maxChapter >= 1 || combined.length > 0,
      frontend: maxChapter >= 5 || completedZTP.some(n => n >= 5),
      backend: maxChapter >= 9 || completedZTP.some(n => n >= 10),
      database: maxChapter >= 15 || completedZTP.some(n => n >= 15),
      devops: maxChapter >= 20 || completedZTP.some(n => n >= 20)
    };
  }, [completedChapters, completedZTP]);

  const toggleAllProgress = () => {
    // Helper to simulate completing all tasks for testing
    if (completedChapters.length > 0) {
      setCompletedChapters([]);
      setCompletedZTP([]);
      localStorage.setItem('completedChapters', '[]');
      localStorage.setItem('completedChaptersZTP', '[]');
      addToast('Reset progress visualization!');
    } else {
      const fullAI = Array.from({ length: 24 }, (_, i) => i + 1);
      setCompletedChapters(fullAI);
      localStorage.setItem('completedChapters', JSON.stringify(fullAI));
      addToast('Mocked full progress - All nodes active!');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-textbook-bg text-textbook-text transition-colors duration-300">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-textbook-card/85 backdrop-blur-md border-b border-textbook-border no-print transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-primary-600" />
              <span className="font-bold text-lg text-textbook-text">Project Blueprint Workspace</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/" className="text-textbook-muted hover:text-primary-600 transition-colors">Home</Link>
              <Link href="/notes" className="text-textbook-muted hover:text-primary-600 transition-colors">Notes</Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {/* Intro */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-textbook-text mb-1">Architecture Blueprint</h1>
            <p className="text-sm text-textbook-muted">Visualizes your project roadmap. Read chapters to unlock and glow architectural components.</p>
          </div>
          
          <button
            onClick={toggleAllProgress}
            className="btn-secondary py-2 px-3.5 text-xs font-semibold flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" /> Toggle Mock Progress
          </button>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left SVG Visualizer Panel */}
          <div className="lg:col-span-3 card p-6 bg-textbook-card border border-textbook-border flex flex-col justify-center items-center shadow-lg min-h-[450px]">
            <h3 className="font-bold text-base text-textbook-text mb-6 flex items-center gap-2 self-start">
              <Layers className="w-5 h-5 text-primary-600" /> Active Architecture Diagram
            </h3>

            {/* SVG Visual Architecture Map */}
            <svg viewBox="0 0 600 400" className="w-full max-w-xl h-auto overflow-visible select-none">
              <defs>
                <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <filter id="glow-emerald" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Connecting Lines */}
              <path d="M 300 65 L 300 130" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" className="dark:stroke-slate-700" />
              <path d="M 300 170 L 300 235" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" className="dark:stroke-slate-700" />
              <path d="M 140 250 L 235 250" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" className="dark:stroke-slate-700" />
              <path d="M 365 250 L 460 250" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="4 4" className="dark:stroke-slate-700" />

              {/* Node 1: Setup & Design */}
              <g className="cursor-pointer" transform="translate(200, 20)">
                <rect 
                  width="200" 
                  height="45" 
                  rx="8" 
                  className={cn(
                    "transition-all duration-500 stroke-2",
                    layers.setup 
                      ? "fill-primary-50 dark:fill-primary-950/20 stroke-primary-500 filter"
                      : "fill-slate-50 dark:fill-slate-800/20 stroke-slate-200 dark:stroke-slate-700"
                  )}
                  style={layers.setup ? { filter: 'url(#glow-cyan)' } : {}}
                />
                <text x="100" y="27" textAnchor="middle" className={cn("text-xs font-bold font-sans", layers.setup ? "fill-primary-700 dark:fill-primary-400" : "fill-slate-400 dark:fill-slate-600")}>
                  1. Setup & Project Brief
                </text>
              </g>

              {/* Node 2: Frontend UI */}
              <g className="cursor-pointer" transform="translate(200, 125)">
                <rect 
                  width="200" 
                  height="45" 
                  rx="8" 
                  className={cn(
                    "transition-all duration-500 stroke-2",
                    layers.frontend 
                      ? "fill-primary-50 dark:fill-primary-950/20 stroke-primary-500"
                      : "fill-slate-50 dark:fill-slate-800/20 stroke-slate-200 dark:stroke-slate-700"
                  )}
                  style={layers.frontend ? { filter: 'url(#glow-cyan)' } : {}}
                />
                <text x="100" y="27" textAnchor="middle" className={cn("text-xs font-bold font-sans", layers.frontend ? "fill-primary-700 dark:fill-primary-400" : "fill-slate-400 dark:fill-slate-600")}>
                  2. Frontend UI (Next.js)
                </text>
              </g>

              {/* Node 3: Backend API */}
              <g className="cursor-pointer" transform="translate(200, 230)">
                <rect 
                  width="200" 
                  height="45" 
                  rx="8" 
                  className={cn(
                    "transition-all duration-500 stroke-2",
                    layers.backend 
                      ? "fill-primary-50 dark:fill-primary-950/20 stroke-primary-500"
                      : "fill-slate-50 dark:fill-slate-800/20 stroke-slate-200 dark:stroke-slate-700"
                  )}
                  style={layers.backend ? { filter: 'url(#glow-cyan)' } : {}}
                />
                <text x="100" y="27" textAnchor="middle" className={cn("text-xs font-bold font-sans", layers.backend ? "fill-primary-700 dark:fill-primary-400" : "fill-slate-400 dark:fill-slate-600")}>
                  3. REST Express APIs
                </text>
              </g>

              {/* Node 4: DB Schema (Left Side) */}
              <g className="cursor-pointer" transform="translate(10, 230)">
                <rect 
                  width="130" 
                  height="45" 
                  rx="8" 
                  className={cn(
                    "transition-all duration-500 stroke-2",
                    layers.database 
                      ? "fill-emerald-50 dark:fill-emerald-950/20 stroke-emerald-500"
                      : "fill-slate-50 dark:fill-slate-800/20 stroke-slate-200 dark:stroke-slate-700"
                  )}
                  style={layers.database ? { filter: 'url(#glow-emerald)' } : {}}
                />
                <text x="65" y="27" textAnchor="middle" className={cn("text-[10px] font-bold font-sans", layers.database ? "fill-emerald-700 dark:fill-emerald-400" : "fill-slate-400 dark:fill-slate-600")}>
                  PostgreSQL DB
                </text>
              </g>

              {/* Node 5: DevOps Deploy (Right Side) */}
              <g className="cursor-pointer" transform="translate(460, 230)">
                <rect 
                  width="130" 
                  height="45" 
                  rx="8" 
                  className={cn(
                    "transition-all duration-500 stroke-2",
                    layers.devops 
                      ? "fill-emerald-50 dark:fill-emerald-950/20 stroke-emerald-500"
                      : "fill-slate-50 dark:fill-slate-800/20 stroke-slate-200 dark:stroke-slate-700"
                  )}
                  style={layers.devops ? { filter: 'url(#glow-emerald)' } : {}}
                />
                <text x="65" y="27" textAnchor="middle" className={cn("text-[10px] font-bold font-sans", layers.devops ? "fill-emerald-700 dark:fill-emerald-400" : "fill-slate-400 dark:fill-slate-600")}>
                  Docker & ECS Host
                </text>
              </g>
            </svg>
            
            <div className="mt-8 text-center text-xs text-textbook-muted flex items-center gap-1.5">
              <Info className="w-4 h-4 text-primary-500 flex-shrink-0" />
              <span>Glow filters update dynamically as chapters are marked completed.</span>
            </div>
          </div>

          {/* Right ADR Checklist Panel */}
          <div className="lg:col-span-2 card p-6 bg-textbook-card border border-textbook-border shadow-lg flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-textbook-text mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Architectural Checklist
              </h3>
              <p className="text-xs text-textbook-muted mb-6 leading-relaxed">Check off ADRs (Architecture Decision Records) as you implement them in your codebase.</p>

              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                {ADRs.map((adr) => {
                  const isChecked = checkedADRs.includes(adr.id);
                  let badgeBg = 'bg-primary-50 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400';
                  if (adr.category === 'database') badgeBg = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';
                  if (adr.category === 'devops') badgeBg = 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400';

                  return (
                    <div 
                      key={adr.id}
                      onClick={() => handleToggleADR(adr.id)}
                      className={cn(
                        "p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3",
                        isChecked
                          ? "bg-emerald-50/20 border-emerald-300 dark:border-emerald-800"
                          : "bg-textbook-bg border-textbook-border hover:bg-textbook-bg/70"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded border flex items-center justify-center mt-0.5 flex-shrink-0 transition-colors",
                        isChecked
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-textbook-border bg-textbook-card"
                      )}>
                        {isChecked && <span className="text-[10px] font-bold">✓</span>}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-[9px] font-bold text-textbook-muted">{adr.id}</span>
                          <span className={cn("text-[9px] px-1.5 py-0.5 rounded font-bold uppercase", badgeBg)}>
                            {adr.category}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-textbook-text leading-tight">{adr.title}</h4>
                        <p className="text-[10px] text-textbook-muted mt-1 leading-normal">{adr.decision}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-textbook-border text-[11px] text-textbook-muted flex items-center justify-between">
              <span>{checkedADRs.length} of {ADRs.length} ADRs checked</span>
              <span>Saved locally</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
