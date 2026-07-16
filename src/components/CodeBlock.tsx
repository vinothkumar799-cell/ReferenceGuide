'use client';

import React, { useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import { Copy, Check, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  code: string;
  language: string;
}

export default function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [explanation, setExplanation] = useState<{
    explanation: string;
    keyConcepts: string[];
    complexity: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleExplain = async () => {
    if (showExplanation && explanation) {
      setShowExplanation(false);
      setExplanation(null);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/explain-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, style: 'simple' }),
      });
      if (res.ok) {
        const data = await res.json();
        setExplanation(data);
        setShowExplanation(true);
      }
    } catch (err) {
      console.error('Failed to explain code:', err);
    } finally {
      setLoading(false);
    }
  };

  const cleanCode = code.replace(/\n$/, '');

  return (
    <div className="relative group my-6 rounded-lg overflow-hidden border border-textbook-border shadow-sm no-print">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-100 dark:bg-slate-800 border-b border-textbook-border text-xs text-textbook-muted font-mono">
        <span className="uppercase tracking-wider font-semibold text-[10px]">{language}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExplain}
            disabled={loading}
            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium"
            aria-label="Explain this code"
            title="Explain this code"
          >
            <Sparkles className={cn("w-3.5 h-3.5", loading && "animate-pulse")} />
            <span>{loading ? 'Thinking...' : 'Explain'}</span>
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium"
            aria-label="Copy code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-scale-up" />
                <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <Highlight theme={themes.vsDark} code={cleanCode} language={language}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className="overflow-x-auto p-4 bg-[#1e1e1e] text-[#d4d4d4] text-sm font-mono leading-relaxed" style={style}>
            <code className="block">
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })} className="table-row">
                  <span className="table-cell select-none text-right pr-4 opacity-30 text-xs w-8 text-slate-400">{i + 1}</span>
                  <span className="table-cell whitespace-pre-wrap break-all">
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </span>
                </div>
              ))}
            </code>
          </pre>
        )}
      </Highlight>

      <AnimatePresence>
        {showExplanation && explanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-textbook-border bg-slate-50 dark:bg-slate-900"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-semibold text-textbook-text">AI Code Explanation</span>
                  <span className={cn(
                    'px-1.5 py-0.5 rounded text-[9px] font-medium',
                    explanation.complexity === 'beginner' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
                    explanation.complexity === 'intermediate' && 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
                    explanation.complexity === 'advanced' && 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
                  )}>
                    {explanation.complexity}
                  </span>
                </div>
                <button
                  onClick={() => setShowExplanation(false)}
                  className="text-textbook-muted hover:text-textbook-text transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-textbook-text leading-relaxed mb-3">
                {explanation.explanation}
              </p>
              {explanation.keyConcepts.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {explanation.keyConcepts.map((concept, i) => (
                    <span key={i} className="px-2 py-0.5 bg-primary-50 dark:bg-primary-950/30 text-[10px] font-medium text-primary-600 dark:text-primary-400 rounded-full border border-primary-200 dark:border-primary-800">
                      {concept}
                    </span>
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