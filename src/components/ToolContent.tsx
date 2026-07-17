'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { BookOpen, Brain, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CHAPTERS } from '@/lib/chapters';
import type { ToolDetail } from '@/lib/tools-data';
import CodeBlock from './CodeBlock';

const MarkdownComponents = {
  h1: ({ children, ...props }: any) => (
    <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text mb-6 mt-8 first:mt-0" {...props}>{children}</h1>
  ),
  h2: ({ children, ...props }: any) => (
    <h2 className="text-2xl sm:text-3xl font-bold text-textbook-text mb-5 mt-6" {...props}>{children}</h2>
  ),
  h3: ({ children, ...props }: any) => (
    <h3 className="text-xl sm:text-2xl font-semibold text-textbook-text mb-4 mt-5" {...props}>{children}</h3>
  ),
  p: ({ children, ...props }: any) => (
    <p className="text-textbook-text mb-4 leading-relaxed" {...props}>{children}</p>
  ),
  ul: ({ children, ...props }: any) => (
    <ul className="list-disc list-inside mb-5 space-y-2" {...props}>{children}</ul>
  ),
  ol: ({ children, ...props }: any) => (
    <ol className="list-decimal list-inside mb-5 space-y-2" {...props}>{children}</ol>
  ),
  li: ({ children, ...props }: any) => (
    <li className="text-textbook-text mb-2" {...props}>{children}</li>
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
        <code className="bg-primary-50 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm font-mono text-textbook-text" {...props}>{children}</code>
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
    <blockquote className="border-l-4 border-primary-500 bg-primary-50 pl-4 pr-2 py-3 mb-6 italic rounded-r-lg" {...props}>{children}</blockquote>
  ),
  table: ({ children, ...props }: any) => (
    <div className="overflow-x-auto mb-6"><table className="w-full border-collapse" {...props}>{children}</table></div>
  ),
  th: ({ children, ...props }: any) => (
    <th className="text-left px-4 py-3 font-semibold text-textbook-text border-b-2 border-primary-200 bg-primary-50" {...props}>{children}</th>
  ),
  td: ({ children, ...props }: any) => (
    <td className="px-4 py-3 text-textbook-text border-b border-textbook-border" {...props}>{children}</td>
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
  hr: () => <hr className="my-8 border-textbook-border" />,
};

interface ToolContentProps {
  tool: ToolDetail;
  markdownContent: string;
}

export default function ToolContent({ tool, markdownContent }: ToolContentProps) {
  const relatedChapters = CHAPTERS.filter((c) => tool.coveredInChapters.includes(c.number));

  return (
    <div className="min-h-[calc(100vh-64px)] pb-16">
      <div className="textbook-container">
        <Link href="/#tools" className="inline-flex items-center gap-2 text-sm text-textbook-muted hover:text-primary-600 transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to all tools
        </Link>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-lg font-bold text-primary-700">
            {tool.icon}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text">{tool.name}</h1>
              <span className={cn(
                'px-2 py-1 rounded text-[10px] font-medium',
                tool.difficulty === 'Beginner' && 'bg-emerald-100 text-emerald-700',
                tool.difficulty === 'Intermediate' && 'bg-amber-100 text-amber-700',
                tool.difficulty === 'Advanced' && 'bg-violet-100 text-violet-700'
              )}>
                {tool.difficulty}
              </span>
            </div>
            <p className="text-textbook-muted">{tool.category} &middot; {tool.estimatedTime}</p>
          </div>
        </div>

        <p className="text-lg text-textbook-text mb-6">{tool.description}</p>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <div className="concept-box p-4">
            <h2 className="font-semibold text-textbook-text mb-2 flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary-600" />
              Key Concepts
            </h2>
            <div className="flex flex-wrap gap-2">
              {tool.keyConcepts.map((c) => (
                <span key={c} className="px-3 py-1 bg-primary-50 rounded text-sm font-medium">{c}</span>
              ))}
            </div>
          </div>

          <div className="concept-box p-4">
            <h2 className="font-semibold text-textbook-text mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary-600" />
              Covered In
            </h2>
            <div className="space-y-1">
              {relatedChapters.length > 0 ? (
                relatedChapters.map((ch) => (
                  <Link key={ch.number} href={`/chapters/${ch.slug}`} className="block text-sm text-primary-600 hover:underline">
                    Chapter {ch.number}: {ch.title}
                  </Link>
                ))
              ) : (
                <p className="text-sm text-textbook-muted">Referenced throughout the textbook</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-6 h-6 text-primary-600" />
            <h2 className="text-2xl font-bold text-textbook-text">Deep Dive</h2>
          </div>
          <hr className="border-textbook-border" />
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
