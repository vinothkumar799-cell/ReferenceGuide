'use client';

import React, { useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  code: string;
  language: string;
}

export default function CodeBlock({ code, language }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const cleanCode = code.replace(/\n$/, '');

  return (
    <div className="relative group my-6 rounded-lg overflow-hidden border border-textbook-border shadow-sm no-print">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-100 dark:bg-slate-800 border-b border-textbook-border text-xs text-textbook-muted font-mono">
        <span className="uppercase tracking-wider font-semibold text-[10px]">{language}</span>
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
    </div>
  );
}
