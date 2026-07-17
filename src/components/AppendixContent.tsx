'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { ArrowLeft, BookOpen, FileText } from 'lucide-react';
import { CHAPTERS } from '@/lib/chapters';
import type { Appendix } from '@/lib/reference';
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
    <ul className="list-disc list-inside mb-5 space-y-1.5" {...props}>{children}</ul>
  ),
  ol: ({ children, ...props }: any) => (
    <ol className="list-decimal list-inside mb-5 space-y-1.5" {...props}>{children}</ol>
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
    <blockquote className="border-l-4 border-primary-500 bg-primary-50 dark:bg-primary-950/30 pl-4 pr-2 py-3 mb-6 italic rounded-r-lg" {...props}>{children}</blockquote>
  ),
  table: ({ children, ...props }: any) => (
    <div className="overflow-x-auto mb-6"><table className="w-full border-collapse" {...props}>{children}</table></div>
  ),
  th: ({ children, ...props }: any) => (
    <th className="text-left px-4 py-3 font-semibold text-textbook-text border-b-2 border-primary-200 bg-primary-50 dark:bg-primary-950/40" {...props}>{children}</th>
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

interface AppendixContentProps {
  appendix: Appendix;
  markdownContent: string;
}

export default function AppendixContent({ appendix, markdownContent }: AppendixContentProps) {
  const relatedChapters = CHAPTERS.filter((c) => appendix.associatedChapters.includes(c.number));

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

        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-950/80 flex items-center justify-center text-lg font-bold text-violet-700 dark:text-violet-300">
            {appendix.number}
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-textbook-text">
              Appendix {appendix.number}: {appendix.title}
            </h1>
            <p className="text-textbook-muted">{appendix.description}</p>
          </div>
        </div>

        {relatedChapters.length > 0 && (
          <div className="concept-box p-4 mb-8">
            <h2 className="font-semibold text-textbook-text mb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-violet-600" />
              Related Chapters
            </h2>
            <div className="flex flex-wrap gap-2">
              {relatedChapters.map((ch) => (
                <Link
                  key={ch.number}
                  href={`/chapters/${ch.slug}`}
                  className="px-3 py-1 bg-violet-50 dark:bg-violet-950/60 rounded text-sm font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/60 transition-colors"
                >
                  Chapter {ch.number}: {ch.title}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-6 h-6 text-violet-600" />
            <h2 className="text-2xl font-bold text-textbook-text">Reference</h2>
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
