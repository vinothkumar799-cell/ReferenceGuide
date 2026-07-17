'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { ArrowLeft, Grid3x3, Search, X } from 'lucide-react';
import type { ReferenceCard } from '@/lib/reference';
import CodeBlock from './CodeBlock';

const MarkdownComponents = {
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
        <code className="bg-emerald-50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-xs font-mono text-textbook-text" {...props}>{children}</code>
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
  table: ({ children, ...props }: any) => (
    <div className="overflow-x-auto mb-2"><table className="w-full border-collapse text-xs" {...props}>{children}</table></div>
  ),
  th: ({ children, ...props }: any) => (
    <th className="text-left px-2 py-1.5 font-semibold text-textbook-text border-b border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40" {...props}>{children}</th>
  ),
  td: ({ children, ...props }: any) => (
    <td className="px-2 py-1.5 text-textbook-text border-b border-textbook-border" {...props}>{children}</td>
  ),
  p: ({ children, ...props }: any) => (
    <p className="text-xs text-textbook-text mb-2 leading-relaxed" {...props}>{children}</p>
  ),
  h1: ({ children, ...props }: any) => <h3 className="font-bold text-textbook-text mb-2" {...props}>{children}</h3>,
  h2: ({ children, ...props }: any) => <h4 className="font-semibold text-textbook-text mb-1 text-sm" {...props}>{children}</h4>,
  ul: ({ children, ...props }: any) => <ul className="list-disc list-inside mb-2 text-xs space-y-0.5" {...props}>{children}</ul>,
  ol: ({ children, ...props }: any) => <ol className="list-decimal list-inside mb-2 text-xs space-y-0.5" {...props}>{children}</ol>,
  li: ({ children, ...props }: any) => <li className="text-textbook-text" {...props}>{children}</li>,
  strong: ({ children, ...props }: any) => <strong className="font-bold text-textbook-text" {...props}>{children}</strong>,
  hr: () => <hr className="my-3 border-textbook-border" />,
};

interface CardWithContent extends ReferenceCard {
  content: string;
}

interface ReferenceCardsProps {
  cards: CardWithContent[];
}

export default function ReferenceCards({ cards }: ReferenceCardsProps) {
  const [search, setSearch] = useState('');

  const filtered = search
    ? cards.filter((c) =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.items.some((i) => i.label.toLowerCase().includes(search.toLowerCase()))
      )
    : cards;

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
          <Grid3x3 className="w-6 h-6 text-emerald-600" />
          <h1 className="text-4xl sm:text-5xl font-bold text-textbook-text">Quick-Reference Cards</h1>
        </div>
        <p className="text-textbook-muted mb-6 max-w-2xl">
          Ultra-compact cards with essential syntax at a glance. Printable and searchable.
        </p>

        <div className="relative mb-8 max-w-md no-print">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textbook-muted" />
          <input
            type="text"
            placeholder="Search cards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-textbook-border bg-textbook-card text-textbook-text placeholder:text-textbook-muted focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-textbook-muted hover:text-textbook-text" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((card) => (
            <div
              key={card.slug}
              className="card p-4 border-l-4 border-emerald-500 print:border-emerald-300 print:break-inside-avoid"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xl">{card.icon}</span>
                <div>
                  <h2 className="font-bold text-textbook-text text-sm">{card.title}</h2>
                  <p className="text-[10px] text-textbook-muted">{card.subtitle}</p>
                </div>
              </div>
              <div className="markdown-body text-xs leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
                  {card.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-textbook-muted">No cards match your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
