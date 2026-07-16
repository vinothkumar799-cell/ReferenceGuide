'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GlossaryContentProps {
  markdownContent: string;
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

function groupByLetter(entries: GlossaryEntry[]): Map<string, GlossaryEntry[]> {
  const groups = new Map<string, GlossaryEntry[]>();
  for (const entry of entries) {
    const letter = entry.letter || entry.term[0].toUpperCase();
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter)!.push(entry);
  }
  return groups;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function GlossaryContent({ markdownContent }: GlossaryContentProps) {
  const entries = useMemo(() => parseGlossary(markdownContent), [markdownContent]);
  const groups = useMemo(() => groupByLetter(entries), [entries]);
  const [activeLetter, setActiveLetter] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveLetter(entry.target.id.replace('letter-', ''));
          }
        }
      },
      { rootMargin: '-100px 0px -60% 0px' }
    );

    const els = document.querySelectorAll('[id^="letter-"]');
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen pb-16">
      <div className="textbook-container">
        <Link
          href="/reference"
          className="inline-flex items-center gap-2 text-sm text-textbook-muted hover:text-primary-600 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to reference
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="w-6 h-6 text-primary-600" />
          <h1 className="text-4xl sm:text-5xl font-bold text-textbook-text">Glossary</h1>
        </div>
        <p className="text-textbook-muted mb-8 max-w-2xl">
          A–Z definitions of key terms used throughout the textbook.
        </p>

        <div className="sticky top-16 z-30 bg-textbook-bg/95 backdrop-blur-sm py-3 mb-6 border-b border-textbook-border no-print">
          <div className="flex flex-wrap gap-1">
            {LETTERS.map((l) => {
              const hasEntries = groups.has(l);
              return (
                <a
                  key={l}
                  href={`#letter-${l}`}
                  className={cn(
                    'w-8 h-8 flex items-center justify-center text-sm font-semibold rounded transition-all',
                    hasEntries
                      ? activeLetter === l
                        ? 'bg-primary-600 text-white'
                        : 'text-textbook-text hover:bg-primary-100 dark:hover:bg-primary-950/80'
                      : 'text-textbook-border cursor-default'
                  )}
                  onClick={(e) => {
                    if (hasEntries) return;
                    e.preventDefault();
                  }}
                >
                  {l}
                </a>
              );
            })}
          </div>
        </div>

        <div className="space-y-10">
          {LETTERS.map((letter) => {
            const letterEntries = groups.get(letter);
            if (!letterEntries) return null;

            return (
              <section key={letter} id={`letter-${letter}`}>
                <h2 className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-4 pb-2 border-b-2 border-primary-200 dark:border-primary-900">
                  {letter}
                </h2>
                <div className="space-y-4">
                  {letterEntries.map((entry) => (
                    <div key={entry.term} id={`term-${entry.term.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} className="card p-4">
                      <dt className="font-bold text-textbook-text text-lg mb-1">{entry.term}</dt>
                      <dd className="text-textbook-muted leading-relaxed">{entry.definition}</dd>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
