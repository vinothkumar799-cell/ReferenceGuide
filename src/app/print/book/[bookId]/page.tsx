import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { notFound } from 'next/navigation';
import React from 'react';

interface BookConfig {
  id: string;
  title: string;
  dir: string;
  prefix: string;
  numberPrefix: string;
}

interface ChapterInfo {
  number: number;
  title: string;
  subtitle: string;
  slug: string;
  fileName: string;
  estimatedTime?: string;
  difficulty?: string;
  learningObjectives?: string[];
  keyConcepts?: string[];
  prerequisites?: string[];
}

const BOOK_CONFIGS: Record<string, BookConfig> = {
  'ai-agents': { id: 'ai-agents', title: "AI Developer's Reference Guide", dir: 'content/chapters', prefix: '', numberPrefix: 'AI' },
  'zero-to-prod': { id: 'zero-to-prod', title: 'From Zero to Production', dir: 'content/zero-to-prod', prefix: 'zero-to-prod-', numberPrefix: 'ZP' },
  'javascript': { id: 'javascript', title: 'JavaScript Language Mastery', dir: 'content/javascript/chapters', prefix: 'javascript-', numberPrefix: 'JS' },
  'python': { id: 'python', title: 'Python Language Mastery', dir: 'content/python/chapters', prefix: 'python-', numberPrefix: 'PY' },
};

const SUBTITLES: Record<string, string> = {
  'ai-agents': 'Build Production-Grade Software with AI Agents',
  'zero-to-prod': 'From Zero to Production \u2014 The Complete Blueprint',
  'javascript': 'Master Modern JavaScript Development',
  'python': 'Master Modern Python Development',
};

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

function renderChapter(chapter: ChapterInfo, bookConfig: BookConfig, index: number) {
  const filePath = path.join(process.cwd(), bookConfig.dir, chapter.fileName);
  if (!fs.existsSync(filePath)) {
    return <div key={chapter.slug}><p>Chapter content not found: {chapter.fileName}</p></div>;
  }

  const md = fs.readFileSync(filePath, 'utf8');
  const { content } = matter(md);
  const num = `${bookConfig.numberPrefix}-${String(chapter.number).padStart(2, '0')}`;

  return (
    <div
      key={chapter.slug}
      className="print-chapter"
      style={index > 0 ? { pageBreakBefore: 'always' } : undefined}
    >
      <div className="header-bar">
        <span>{bookConfig.title}</span>
        <span>Chapter {num}</span>
      </div>

      <h1 style={index === 0 ? { pageBreakBefore: 'avoid' } : undefined}>
        Chapter {chapter.number}: {chapter.title}
      </h1>

      {chapter.subtitle && (
        <p style={{ fontSize: '14pt', color: '#6b7280', marginBottom: '8pt' }}>
          {chapter.subtitle}
        </p>
      )}

      <div className="chapter-meta">
        <span>{chapter.estimatedTime || ''}</span>
        {chapter.estimatedTime && chapter.difficulty && <span>•</span>}
        <span>{chapter.difficulty || ''}</span>
      </div>

      {(chapter.learningObjectives && chapter.learningObjectives.length > 0) ||
       (chapter.keyConcepts && chapter.keyConcepts.length > 0) ? (
        <div className="objectives-grid">
          {chapter.learningObjectives && chapter.learningObjectives.length > 0 && (
            <div className="objective-box">
              <h3>Learning Objectives</h3>
              <ul>
                {chapter.learningObjectives.map((obj: any, i: number) => (
                  <li key={i}>{typeof obj === 'string' ? obj : Object.entries(obj).map(([k, v]) => `${k}: ${v}`).join(', ')}</li>
                ))}
              </ul>
            </div>
          )}
          {chapter.keyConcepts && chapter.keyConcepts.length > 0 && (
            <div className="objective-box">
              <h3>Key Concepts</h3>
              <div>
                {chapter.keyConcepts.map((concept: string, i: number) => (
                  <span key={i} className="concept-tag">{concept}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}

      <hr className="chapter-separator" />

      <div style={{ fontSize: '10pt', lineHeight: '1.5' }}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={PrintMarkdownComponents}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function getAllBookChapters(bookConfig: BookConfig): ChapterInfo[] {
  const dir = path.join(process.cwd(), bookConfig.dir);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md') && f !== 'appendix.md');
  return files
    .map(f => {
      const filePath = path.join(dir, f);
      const raw = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(raw);
      const numberMatch = f.match(/\d+/);
      const number = data.number || (numberMatch ? parseInt(numberMatch[0]) : 0);
      const cleanName = f.replace(/\.md$/, '').replace(/^ch\d+-/, '').replace(/^\d+-/, '');
      return {
        number,
        title: data.title || cleanName.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
        subtitle: data.subtitle || '',
        slug: cleanName,
        fileName: f,
        estimatedTime: data.estimatedTime,
        difficulty: data.difficulty,
        learningObjectives: data.learningObjectives,
        keyConcepts: data.keyConcepts,
        prerequisites: data.prerequisites,
      } as ChapterInfo;
    })
    .sort((a, b) => a.number - b.number);
}

export async function generateStaticParams() {
  return Object.keys(BOOK_CONFIGS).map((bookId) => ({
    bookId,
  }));
}

export default async function PrintBookPage({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  const bookConfig = BOOK_CONFIGS[bookId];

  if (!bookConfig) {
    notFound();
  }

  const chapters = getAllBookChapters(bookConfig);
  if (chapters.length === 0) {
    notFound();
  }

  const subtitle = SUBTITLES[bookId] || '';

  return (
    <div>
      <div className="cover-page">
        <h1 style={{ fontSize: '36pt', fontWeight: 700, marginBottom: '12pt' }}>
          {bookConfig.title}
        </h1>
        {subtitle && <p className="subtitle">{subtitle}</p>}
        <p className="meta">{chapters.length} Chapters</p>
      </div>

      <div className="toc-page">
        <h2>Table of Contents</h2>
        {chapters.map((ch) => {
          const num = `${bookConfig.numberPrefix}-${String(ch.number).padStart(2, '0')}`;
          return (
            <div key={ch.slug}>
              <div className="toc-entry">
                <span className="toc-num">{num}</span>
                <span className="toc-dots" />
                <span className="toc-title">{ch.title}</span>
              </div>
              {ch.subtitle && (
                <div className="toc-subtitle">{ch.subtitle}</div>
              )}
            </div>
          );
        })}
      </div>

      {chapters.map((ch, i) => renderChapter(ch, bookConfig, i))}
    </div>
  );
}
