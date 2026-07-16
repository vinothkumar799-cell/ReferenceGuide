import { Inter } from 'next/font/google';
import '../globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: "AI Developer's Reference Guide - Print",
};

export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <style>{`
          @page { margin: 20mm; }
          @media print {
            body { font-size: 10pt; line-height: 1.5; }
            .no-print { display: none !important; }
          }
          body {
            font-family: var(--font-inter), system-ui, sans-serif;
            background: white;
            color: #111;
            max-width: 210mm;
            margin: 0 auto;
            padding: 20mm;
          }
          h1 { font-size: 22pt; font-weight: 700; margin: 16pt 0 8pt; page-break-before: always; }
          h1:first-of-type { page-break-before: avoid; }
          h2 { font-size: 16pt; font-weight: 700; margin: 14pt 0 6pt; }
          h3 { font-size: 13pt; font-weight: 600; margin: 12pt 0 4pt; }
          p { margin-bottom: 8pt; line-height: 1.5; }
          code { font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace; }
          :not(pre) > code { background: #e5e7eb; padding: 1pt 4pt; border-radius: 3pt; font-size: 9pt; color: #111; }
          pre {
            background: #1e1e1e;
            color: #d4d4d4;
            padding: 12pt;
            border-radius: 6pt;
            overflow-x: auto;
            font-size: 8.5pt;
            line-height: 1.4;
            page-break-inside: avoid;
            margin: 12pt 0;
          }
          pre code { background: transparent; padding: 0; font-size: 8.5pt; color: #d4d4d4; }
          table { width: 100%; border-collapse: collapse; margin: 12pt 0; page-break-inside: avoid; }
          th, td { border: 1px solid #d1d5db; padding: 6pt 8pt; text-align: left; font-size: 9pt; }
          th { background: #f3f4f6; font-weight: 600; }
          tr:nth-child(even) td { background: #f9fafb; }
          blockquote { border-left: 4px solid #3b82f6; background: #eff6ff; padding: 8pt 12pt; margin: 12pt 0; border-radius: 0 6pt 6pt 0; }
          img { max-width: 100%; height: auto; }
          ul, ol { margin-bottom: 8pt; padding-left: 20pt; }
          li { margin-bottom: 4pt; }
          hr { margin: 16pt 0; border: 0; border-top: 1px solid #e5e7eb; }
          a { color: #2563eb; text-decoration: underline; }
          .cover-page { page-break-after: always; text-align: center; padding: 25vh 20mm 20mm; background: linear-gradient(135deg, #0f172a, #1e293b); color: white; }
          .cover-page h1 { font-size: 36pt; font-weight: 700; margin-bottom: 12pt; page-break-before: avoid; }
          .cover-page .subtitle { font-size: 14pt; color: #94a3b8; margin-bottom: 32pt; }
          .cover-page .meta { font-size: 10pt; color: #64748b; }
          .toc-page { page-break-after: always; }
          .toc-page h2 { font-size: 20pt; font-weight: 700; margin-bottom: 16pt; border-bottom: 2px solid #e5e7eb; padding-bottom: 8pt; }
          .toc-entry { display: flex; align-items: baseline; padding: 4pt 0; }
          .toc-num { font-weight: 600; min-width: 60pt; font-size: 10pt; }
          .toc-dots { flex: 1; border-bottom: 1px dotted #d1d5db; margin: 0 8pt; height: 0; }
          .toc-subtitle { font-size: 9pt; color: #6b7280; margin-left: 68pt; margin-top: -2pt; margin-bottom: 6pt; }
          .chapter-meta { display: flex; gap: 12pt; margin-bottom: 12pt; font-size: 9pt; color: #6b7280; }
          .objectives-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12pt; margin-bottom: 16pt; }
          .objective-box {
            border-left: 4px solid #8b5cf6;
            background: #f5f3ff;
            padding: 8pt 12pt;
            border-radius: 0 6pt 6pt 0;
            page-break-inside: avoid;
          }
          .objective-box h3 { margin: 0 0 6pt; font-size: 11pt; }
          .objective-box ul { margin: 0; font-size: 9pt; padding-left: 14pt; }
          .concept-tag {
            display: inline-block;
            background: #e0e7ff;
            padding: 2pt 8pt;
            border-radius: 12pt;
            font-size: 8pt;
            margin: 2pt;
          }
          .page-break { page-break-before: always; }
          .chapter-separator { margin: 12pt 0; border: 0; border-top: 1px solid #e5e7eb; }
          .header-bar { display: flex; justify-content: space-between; font-size: 8pt; color: #9ca3af; margin-bottom: 4pt; padding-bottom: 4pt; border-bottom: 1px solid #e5e7eb; }
          .avoid-break { page-break-inside: avoid; }
        `}</style>
      </head>
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
