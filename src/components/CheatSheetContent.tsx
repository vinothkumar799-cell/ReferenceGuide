'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { ArrowLeft, Layers, Printer } from 'lucide-react';
import type { CheatSheet } from '@/lib/reference';
import CodeBlock from './CodeBlock';

const MarkdownComponents = {
  h1: ({ children, ...props }: any) => (
    <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-6 mt-8 first:mt-0" {...props}>{children}</h1>
  ),
  h2: ({ children, ...props }: any) => (
    <h2 className="text-xl sm:text-2xl font-bold text-textbook-text mb-4 mt-5 border-b border-textbook-border pb-2" {...props}>{children}</h2>
  ),
  h3: ({ children, ...props }: any) => (
    <h3 className="text-lg font-semibold text-textbook-text mb-3 mt-4" {...props}>{children}</h3>
  ),
  p: ({ children, ...props }: any) => (
    <p className="text-textbook-text mb-3 leading-relaxed" {...props}>{children}</p>
  ),
  ul: ({ children, ...props }: any) => (
    <ul className="list-disc list-inside mb-4 space-y-1" {...props}>{children}</ul>
  ),
  ol: ({ children, ...props }: any) => (
    <ol className="list-decimal list-inside mb-4 space-y-1" {...props}>{children}</ol>
  ),
  li: ({ children, ...props }: any) => (
    <li className="text-textbook-text" {...props}>{children}</li>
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
        <code className="bg-amber-50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm font-mono text-textbook-text" {...props}>{children}</code>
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
    <blockquote className="border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/30 pl-4 pr-2 py-3 mb-4 italic rounded-r-lg" {...props}>{children}</blockquote>
  ),
  table: ({ children, ...props }: any) => (
    <div className="overflow-x-auto mb-4"><table className="w-full border-collapse text-sm" {...props}>{children}</table></div>
  ),
  th: ({ children, ...props }: any) => (
    <th className="text-left px-3 py-2 font-semibold text-textbook-text border-b-2 border-amber-300 bg-amber-50 dark:bg-amber-950/40" {...props}>{children}</th>
  ),
  td: ({ children, ...props }: any) => (
    <td className="px-3 py-2 text-textbook-text border-b border-textbook-border" {...props}>{children}</td>
  ),
  strong: ({ children, ...props }: any) => (
    <strong className="font-bold text-textbook-text" {...props}>{children}</strong>
  ),
  em: ({ children, ...props }: any) => (
    <em className="italic text-textbook-text" {...props}>{children}</em>
  ),
  a: ({ children, href, ...props }: any) => (
    <a href={href} className="text-primary-600 underline hover:text-primary-700 transition-colors" target={href?.startsWith('http') ? '_blank' : undefined} rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined} {...props}>{children}</a>
  ),
  hr: () => <hr className="my-6 border-textbook-border" />,
};

interface CheatSheetContentProps {
  cheatSheet: CheatSheet;
  markdownContent: string;
}

export default function CheatSheetContent({ cheatSheet, markdownContent }: CheatSheetContentProps) {
  return (
    <div className="min-h-screen pb-16">
      <div className="textbook-container">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/reference"
            className="inline-flex items-center gap-2 text-sm text-textbook-muted hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to reference
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 text-sm text-textbook-muted hover:text-primary-600 transition-colors no-print"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/80 flex items-center justify-center text-lg font-bold text-amber-700 dark:text-amber-300">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text">{cheatSheet.title}</h1>
            <p className="text-textbook-muted">{cheatSheet.description}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-8 no-print">
          {cheatSheet.topics.map((t) => (
            <span key={t} className="px-2.5 py-1 text-xs rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 font-medium">
              {t}
            </span>
          ))}
        </div>

        <div className="markdown-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MarkdownComponents}>
            {markdownContent}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
