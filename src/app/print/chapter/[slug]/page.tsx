import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CHAPTERS, getChapter } from '@/lib/chapters';
import { notFound } from 'next/navigation';
import React from 'react';

const chaptersDirectory = path.join(process.cwd(), 'content/chapters');

interface CodeProps {
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const PrintMarkdownComponents = {
  h1: ({ children, ...props }: any) => <h1 {...props}>{children}</h1>,
  h2: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
  h3: ({ children, ...props }: any) => <h3 {...props}>{children}</h3>,
  p: ({ children, ...props }: any) => <p {...props}>{children}</p>,
  ul: ({ children, ...props }: any) => <ul {...props}>{children}</ul>,
  ol: ({ children, ...props }: any) => <ol {...props}>{children}</ol>,
  li: ({ children, ...props }: any) => <li {...props}>{children}</li>,
  code: ({ inline, className, children, inPre, ...props }: any) => {
    const match = /language-(\w+)/.exec(className || '');
    const isInline = inline || !match;
    
    if (inPre && !match) {
      return (
        <pre>
          <code>{String(children).replace(/\n$/, '')}</code>
        </pre>
      );
    }
    
    if (!inPre && isInline) {
      return <code {...props}>{children}</code>;
    }
    
    const lang = match ? match[1] : '';
    return (
      <div style={{ position: 'relative' }}>
        {lang && (
          <div style={{
            position: 'absolute', top: '4pt', right: '8pt',
            fontSize: '7pt', color: '#6b7280', textTransform: 'uppercase',
            fontFamily: 'monospace',
          }}>
            {lang}
          </div>
        )}
        <pre><code {...props}>{children}</code></pre>
      </div>
    );
  },
  pre: ({ children }: any) => {
    if (React.isValidElement(children)) {
      return React.cloneElement(children as React.ReactElement, { inPre: true } as any);
    }
    return <>{children}</>;
  },
  blockquote: ({ children, ...props }: any) => <blockquote {...props}>{children}</blockquote>,
  table: ({ children, ...props }: any) => (
    <div style={{ overflowX: 'auto', marginBottom: '12pt' }}>
      <table {...props}>{children}</table>
    </div>
  ),
  th: ({ children, ...props }: any) => <th {...props}>{children}</th>,
  td: ({ children, ...props }: any) => <td {...props}>{children}</td>,
  strong: ({ children, ...props }: any) => <strong {...props}>{children}</strong>,
  em: ({ children, ...props }: any) => <em {...props}>{children}</em>,
  a: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
  hr: () => <hr />,
};

export async function generateStaticParams() {
  return CHAPTERS.map((chapter) => ({
    slug: chapter.slug,
  }));
}

export default async function PrintChapterPage({ params }: { params: Promise<any> }) {
  const { slug } = await params;
  const chapter = getChapter(slug);

  if (!chapter) {
    notFound();
  }

  const fullPath = path.join(chaptersDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    notFound();
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');
  const { content } = matter(fileContents);

  return (
    <div>
      <div className="avoid-break">
        <div className="header-bar">
          <span>AI Developer's Reference Guide</span>
          <span>Chapter {String(chapter.number).padStart(2, '0')}</span>
        </div>

        <h1 style={{ pageBreakBefore: 'avoid' }}>
          Chapter {chapter.number}: {chapter.title}
        </h1>

        {chapter.subtitle && (
          <p style={{ fontSize: '14pt', color: '#6b7280', marginBottom: '8pt' }}>
            {chapter.subtitle}
          </p>
        )}

        <div className="chapter-meta">
          <span>{chapter.estimatedTime}</span>
          <span>•</span>
          <span>{chapter.difficulty}</span>
        </div>

        <div className="objectives-grid">
          <div className="objective-box">
            <h3>Learning Objectives</h3>
            <ul>
              {chapter.learningObjectives.map((obj: string, i: number) => (
                <li key={i}>{obj}</li>
              ))}
            </ul>
          </div>
          <div className="objective-box">
            <h3>Key Concepts</h3>
            <div>
              {chapter.keyConcepts.map((concept: string, i: number) => (
                <span key={i} className="concept-tag">{concept}</span>
              ))}
            </div>
          </div>
        </div>

        <hr className="chapter-separator" />
      </div>

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={PrintMarkdownComponents}
      >
        {content}
      </ReactMarkdown>

      {chapter.prerequisites && chapter.prerequisites.length > 0 && (
        <div style={{
          marginTop: '24pt',
          padding: '8pt 12pt',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '6pt',
          fontSize: '9pt',
          color: '#64748b',
          pageBreakInside: 'avoid',
        }}>
          <strong>Prerequisites:</strong>{' '}
          {chapter.prerequisites.join(', ')}
        </div>
      )}
    </div>
  );
}
