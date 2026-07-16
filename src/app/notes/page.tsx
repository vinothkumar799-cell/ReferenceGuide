'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Search, Download, ChevronLeft, X } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { BOOKS } from '@/lib/books';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ToastProvider';

interface Highlight {
  id: string;
  bookSlug: string;
  chapterNum: number;
  text: string;
  color: 'yellow' | 'blue' | 'green';
  note?: string;
  createdAt: number;
}

export default function NotesPage() {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [colorFilter, setColorFilter] = useState<'all' | 'yellow' | 'blue' | 'green'>('all');
  const [bookFilter, setBookFilter] = useState<string>('all');
  const { addToast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem('textbook-highlights');
    if (saved) {
      setHighlights(JSON.parse(saved));
    }
  }, []);

  const deleteHighlight = (id: string) => {
    const updated = highlights.filter(h => h.id !== id);
    setHighlights(updated);
    localStorage.setItem('textbook-highlights', JSON.stringify(updated));
    addToast('Highlight deleted!');
  };

  const getBookTitle = (slug: string) => {
    const book = BOOKS.find(b => b.chaptersRoute === slug || (slug === '' && b.id === 'ai-agents'));
    return book ? book.title : 'Ecosystem Guide';
  };

  // Filter highlights
  const filteredHighlights = highlights.filter(h => {
    const matchesSearch = 
      h.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (h.note && h.note.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesColor = colorFilter === 'all' || h.color === colorFilter;
    
    const matchesBook = bookFilter === 'all' || 
      (bookFilter === 'ai-agents' && h.bookSlug === '/chapters') ||
      (bookFilter === 'zero-to-prod' && h.bookSlug === '/zero-to-prod/chapters') ||
      (bookFilter === 'javascript' && h.bookSlug === '/javascript/chapters') ||
      (bookFilter === 'python' && h.bookSlug === '/python/chapters');

    return matchesSearch && matchesColor && matchesBook;
  });

  // Export highlights to markdown
  const exportToMarkdown = () => {
    if (highlights.length === 0) {
      addToast('No notes to export!');
      return;
    }

    let markdown = `# AI Developer Textbook - My Highlights & Notes\n\n`;
    markdown += `Generated on ${new Date().toLocaleDateString()}\n\n---\n\n`;

    // Group highlights by book
    const groupedByBook: Record<string, Highlight[]> = {};
    highlights.forEach(h => {
      const bookName = getBookTitle(h.bookSlug);
      if (!groupedByBook[bookName]) groupedByBook[bookName] = [];
      groupedByBook[bookName].push(h);
    });

    for (const [bookName, items] of Object.entries(groupedByBook)) {
      markdown += `## 📚 ${bookName}\n\n`;
      
      // Group by chapter
      const groupedByChapter: Record<number, Highlight[]> = {};
      items.forEach(item => {
        if (!groupedByChapter[item.chapterNum]) groupedByChapter[item.chapterNum] = [];
        groupedByChapter[item.chapterNum].push(item);
      });

      for (const [chapterNum, chItems] of Object.entries(groupedByChapter)) {
        markdown += `### Chapter ${chapterNum}\n\n`;
        chItems.forEach(item => {
          let colorLabel = 'Yellow';
          if (item.color === 'blue') colorLabel = 'Blue';
          if (item.color === 'green') colorLabel = 'Green';
          
          markdown += `> ${item.text}\n\n`;
          if (item.note) {
            markdown += `**My Note**: ${item.note}\n\n`;
          }
          markdown += `*(${colorLabel} highlight - created ${new Date(item.createdAt).toLocaleDateString()})*\n\n`;
        });
        markdown += `---\n\n`;
      }
    }

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'textbook-study-notes.md');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('Downloaded textbook-study-notes.md successfully!');
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-textbook-bg text-textbook-text transition-colors duration-300">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-textbook-card/85 backdrop-blur-md border-b border-textbook-border no-print transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-primary-600" />
              <span className="font-bold text-lg text-textbook-text">My Notebook & Highlights</span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/" className="text-textbook-muted hover:text-primary-600 transition-colors">Home</Link>
              <Link href="/blueprint" className="text-textbook-muted hover:text-primary-600 transition-colors">Blueprint</Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-textbook-text mb-1">Study Dashboard</h1>
            <p className="text-sm text-textbook-muted">Review, search, and export notes you annotated during reading sessions.</p>
          </div>
          
          <button
            onClick={exportToMarkdown}
            className="btn-primary py-2.5 px-4 text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-primary-500/10"
          >
            <Download className="w-4 h-4" /> Export to Markdown
          </button>
        </div>

        {/* Filter Section */}
        <div className="card p-4 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-4 bg-textbook-card border border-textbook-border">
          {/* Search */}
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textbook-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in highlights & notes..."
              className="w-full bg-textbook-bg border border-textbook-border pl-9 pr-4 py-2 rounded-lg text-xs outline-none focus:ring-1 focus:ring-primary-500 text-textbook-text placeholder:text-textbook-muted"
            />
          </div>

          {/* Book Filter */}
          <div>
            <select
              value={bookFilter}
              onChange={(e) => setBookFilter(e.target.value)}
              className="w-full bg-textbook-bg border border-textbook-border px-3 py-2 rounded-lg text-xs outline-none focus:ring-1 focus:ring-primary-500 text-textbook-text"
            >
              <option value="all">All Books</option>
              <option value="ai-agents">AI Developer Guide</option>
              <option value="zero-to-prod">Zero to Production</option>
              <option value="javascript">JavaScript Mastery</option>
              <option value="python">Python Mastery</option>
            </select>
          </div>

          {/* Color Filter */}
          <div>
            <select
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value as any)}
              className="w-full bg-textbook-bg border border-textbook-border px-3 py-2 rounded-lg text-xs outline-none focus:ring-1 focus:ring-primary-500 text-textbook-text"
            >
              <option value="all">All Highlights</option>
              <option value="yellow">Yellow Highlights</option>
              <option value="blue">Blue Highlights</option>
              <option value="green">Green Highlights</option>
            </select>
          </div>
        </div>

        {/* Notes Content */}
        {filteredHighlights.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredHighlights.map((hl) => {
                let borderClass = 'border-l-4 border-l-yellow-400';
                let tagBg = 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400';
                if (hl.color === 'blue') {
                  borderClass = 'border-l-4 border-l-sky-400';
                  tagBg = 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400';
                } else if (hl.color === 'green') {
                  borderClass = 'border-l-4 border-l-emerald-400';
                  tagBg = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';
                }

                return (
                  <motion.div
                    key={hl.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    className={cn("card p-5 bg-textbook-card flex flex-col justify-between group", borderClass)}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-textbook-bg border border-textbook-border text-textbook-muted truncate max-w-[150px]">
                          {getBookTitle(hl.bookSlug)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className={cn("text-[9px] px-1.5 py-0.5 rounded font-bold uppercase", tagBg)}>
                            Chapter {hl.chapterNum}
                          </span>
                          <button
                            onClick={() => deleteHighlight(hl.id)}
                            className="text-textbook-muted hover:text-red-500 transition-colors p-1"
                            title="Delete note"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <blockquote className="text-xs text-textbook-text italic border-l border-textbook-border pl-3 mb-4 leading-relaxed line-clamp-4">
                        &ldquo;{hl.text}&rdquo;
                      </blockquote>

                      {hl.note && (
                        <div className="mt-2 p-3 bg-textbook-bg border border-textbook-border rounded-lg text-xs">
                          <p className="font-semibold text-[10px] text-textbook-muted uppercase mb-1">My Annotation</p>
                          <p className="text-textbook-text leading-relaxed">{hl.note}</p>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-textbook-border/50 text-[10px] text-textbook-muted flex justify-between items-center">
                      <span>{new Date(hl.createdAt).toLocaleDateString()}</span>
                      <Link 
                        href={`${hl.bookSlug === '' ? '/chapters' : hl.bookSlug}/${hl.bookSlug === '/chapters' || hl.bookSlug === '' ? 'what-is-software' : hl.bookSlug.includes('zero-to-prod') ? 'how-the-internet-works' : hl.bookSlug.includes('javascript') ? 'js-introduction' : 'py-introduction'}`} 
                        className="text-primary-600 hover:underline flex items-center gap-0.5"
                      >
                        Go to book <ChevronLeft className="w-3 h-3 rotate-180" />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-20 card bg-textbook-card border border-textbook-border">
            <BookOpen className="w-12 h-12 text-textbook-border mx-auto mb-3" />
            <h3 className="text-lg font-bold text-textbook-text mb-1">No notes or highlights found</h3>
            <p className="text-sm text-textbook-muted max-w-sm mx-auto">
              Select text while reading any textbook chapter, click a highlight color, or add your annotations to build your notebook.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
