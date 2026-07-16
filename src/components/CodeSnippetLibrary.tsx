'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Search, X, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CodeSnippet {
  id: string;
  code: string;
  language: string;
  context: string;
  chapterTitle: string;
  chapterNumber: number;
  lineCount: number;
  hasFunction: boolean;
  hasClass: boolean;
  tags: string[];
}

interface SnippetLibraryData {
  snippets: CodeSnippet[];
  total: number;
  languages: string[];
  tags: string[];
}

interface CodeSnippetLibraryProps {
  className?: string;
}

export default function CodeSnippetLibrary({ className }: CodeSnippetLibraryProps) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<SnippetLibraryData | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('');
  const [tag, setTag] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (open && !data && !loading) {
      loadSnippets();
    }
  }, [open]);

  const loadSnippets = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (language) params.set('language', language);
      if (tag) params.set('tag', tag);
      const res = await fetch(`/api/code-snippets?${params.toString()}`);
      if (res.ok) setData(await res.json());
    } catch (err) {
      console.error('Failed to load snippets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      const timer = setTimeout(loadSnippets, 300);
      return () => clearTimeout(timer);
    }
  }, [query, language, tag, open]);

  const handleCopy = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className={cn('rounded-xl border border-textbook-border bg-textbook-card overflow-hidden', className)}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-textbook-bg/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-textbook-text">Code Snippet Library</p>
            <p className="text-xs text-textbook-muted">Search and copy code examples from all chapters</p>
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-textbook-muted" /> : <ChevronDown className="w-4 h-4 text-textbook-muted" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-textbook-border"
          >
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-textbook-muted" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search snippets by code, context, or tags..."
                    className="w-full pl-8 pr-3 py-2 bg-textbook-bg border border-textbook-border rounded-lg text-xs text-textbook-text placeholder:text-textbook-muted focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                </div>

                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="px-2 py-2 bg-textbook-bg border border-textbook-border rounded-lg text-xs text-textbook-text focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option value="">All Languages</option>
                  {data?.languages?.map(l => (
                    <option key={l} value={l}>{l || 'text'}</option>
                  ))}
                </select>
              </div>

              {data && data.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {data.tags.slice(0, 15).map(t => (
                    <button
                      key={t}
                      onClick={() => setTag(tag === t ? '' : t)}
                      className={cn(
                        'px-2 py-0.5 rounded-full text-[9px] font-medium border transition-colors',
                        tag === t
                          ? 'bg-blue-100 border-blue-300 text-blue-700 dark:bg-blue-950 dark:border-blue-700 dark:text-blue-300'
                          : 'bg-textbook-bg border-textbook-border text-textbook-muted hover:text-textbook-text'
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex items-center justify-center py-8 text-sm text-textbook-muted">
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent mr-2" />
                  Loading snippets...
                </div>
              )}

              {data && data.snippets.length === 0 && (
                <div className="text-center py-8 text-xs text-textbook-muted">
                  <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p>No snippets found. Try adjusting your filters.</p>
                </div>
              )}

              {data && data.snippets.length > 0 && (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  <p className="text-[10px] text-textbook-muted font-medium">{data.total} snippets found</p>
                  {data.snippets.map((snippet) => (
                    <div key={snippet.id} className="border border-textbook-border rounded-lg overflow-hidden bg-textbook-bg/30">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-textbook-bg border-b border-textbook-border/50">
                        <div className="flex items-center gap-2 text-[10px]">
                          <span className="font-semibold text-blue-600 dark:text-blue-400 uppercase">{snippet.language}</span>
                          <span className="text-textbook-muted">Ch {snippet.chapterNumber}: {snippet.chapterTitle}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {snippet.hasFunction && <span className="px-1 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[8px] rounded font-medium">fn</span>}
                          {snippet.hasClass && <span className="px-1 py-0.5 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 text-[8px] rounded font-medium">class</span>}
                          <button
                            onClick={() => handleCopy(snippet.code, snippet.id)}
                            className="p-1 hover:bg-textbook-border rounded transition-colors"
                          >
                            {copiedId === snippet.id
                              ? <Check className="w-3 h-3 text-emerald-500" />
                              : <Copy className="w-3 h-3 text-textbook-muted" />}
                          </button>
                        </div>
                      </div>
                      <pre className="p-3 overflow-x-auto text-[11px] font-mono text-textbook-text leading-relaxed max-h-32 overflow-y-auto">
                        <code>{snippet.code}</code>
                      </pre>
                      <div className="px-3 py-1.5 flex flex-wrap gap-1 border-t border-textbook-border/50">
                        {snippet.tags.slice(0, 4).map((t, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-textbook-bg text-textbook-muted text-[8px] rounded font-medium border border-textbook-border">
                            {t}
                          </span>
                        ))}
                        {snippet.tags.length > 4 && (
                          <span className="text-[8px] text-textbook-muted px-1">+{snippet.tags.length - 4}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}