import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import puppeteer from 'puppeteer';

export const dynamic = 'force-dynamic';

const chaptersDirectory = path.join(process.cwd(), 'content/chapters');
const ztpDirectory = path.join(process.cwd(), 'content/zero-to-prod');
const jsDirectory = path.join(process.cwd(), 'content/javascript/chapters');
const pyDirectory = path.join(process.cwd(), 'content/python/chapters');

interface BookConfig {
  id: string;
  title: string;
  slug: string;
  dir: string;
  prefix: string;
  numberPrefix: string;
}

const BOOK_CONFIGS: BookConfig[] = [
  { id: 'ai-agents', title: "AI Developer's Reference Guide", slug: 'ai-agents', dir: chaptersDirectory, prefix: '', numberPrefix: 'AI' },
  { id: 'zero-to-prod', title: 'From Zero to Production', slug: 'zero-to-prod', dir: ztpDirectory, prefix: 'zero-to-prod-', numberPrefix: 'ZP' },
  { id: 'javascript', title: 'JavaScript Language Mastery', slug: 'javascript', dir: jsDirectory, prefix: 'javascript-', numberPrefix: 'JS' },
  { id: 'python', title: 'Python Language Mastery', slug: 'python', dir: pyDirectory, prefix: 'python-', numberPrefix: 'PY' },
];

function getBookConfig(bookId: string): BookConfig | undefined {
  return BOOK_CONFIGS.find(b => b.id === bookId);
}

function getAllChapters(bookId: string): any[] {
  const config = getBookConfig(bookId);
  if (!config || !fs.existsSync(config.dir)) return [];

  const files = fs.readdirSync(config.dir).filter(f => f.endsWith('.md') && f !== 'appendix.md');
  const chapters: any[] = files.map(f => {
    const filePath = path.join(config.dir, f);
    const content = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(content);

    const cleanName = f.replace(/\.md$/, '').replace(/^ch\d+-/, '').replace(/^\d+-/, '');
    const slug = config.prefix + cleanName;
    const numberMatch = f.match(/\d+/);
    const number = data.number || (numberMatch ? parseInt(numberMatch[0]) : 0);
    const title = data.title || cleanName.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
    const subtitle = data.subtitle || '';

    return { ...data, number, title, subtitle, slug, fileName: f };
  });

  return chapters.sort((a, b) => a.number - b.number);
}

const PRINT_CSS = `
  @page { margin: 20mm; }
  body {
    font-family: 'Inter', system-ui, sans-serif;
    font-size: 10pt;
    line-height: 1.5;
    color: #111;
    background: white;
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
    background: #1e1e1e; color: #d4d4d4;
    padding: 12pt; border-radius: 6pt;
    overflow-x: auto; font-size: 8.5pt; line-height: 1.4;
    page-break-inside: avoid; margin: 12pt 0;
  }
  pre code { background: transparent; padding: 0; font-size: 8.5pt; color: #d4d4d4; }
  table { width: 100%; border-collapse: collapse; margin: 12pt 0; page-break-inside: avoid; }
  th, td { border: 1px solid #d1d5db; padding: 6pt 8pt; text-align: left; font-size: 9pt; }
  th { background: #f3f4f6; font-weight: 600; }
  tr:nth-child(even) td { background: #f9fafb; }
  blockquote {
    border-left: 4px solid #3b82f6; background: #eff6ff;
    padding: 8pt 12pt; margin: 12pt 0; border-radius: 0 6pt 6pt 0;
  }
  img { max-width: 100%; height: auto; }
  ul, ol { margin-bottom: 8pt; padding-left: 20pt; }
  li { margin-bottom: 4pt; }
  hr { margin: 16pt 0; border: 0; border-top: 1px solid #e5e7eb; }
  a { color: #2563eb; text-decoration: underline; }
  .cover-page {
    page-break-after: always; text-align: center;
    padding: 25vh 20mm 20mm;
    background: linear-gradient(135deg, #0f172a, #1e293b);
    color: white;
  }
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
    border-left: 4px solid #8b5cf6; background: #f5f3ff;
    padding: 8pt 12pt; border-radius: 0 6pt 6pt 0;
    page-break-inside: avoid;
  }
  .objective-box h3 { margin: 0 0 6pt; font-size: 11pt; }
  .objective-box ul { margin: 0; font-size: 9pt; padding-left: 14pt; }
  .concept-tag {
    display: inline-block; background: #e0e7ff;
    padding: 2pt 8pt; border-radius: 12pt;
    font-size: 8pt; margin: 2pt;
  }
  .chapter-separator { margin: 12pt 0; border: 0; border-top: 1px solid #e5e7eb; }
  .header-bar {
    display: flex; justify-content: space-between;
    font-size: 8pt; color: #9ca3af;
    margin-bottom: 4pt; padding-bottom: 4pt;
    border-bottom: 1px solid #e5e7eb;
  }
  .print-chapter { page-break-before: always; }
`;

const BOOK_SUBTITLES: Record<string, string> = {
  'ai-agents': 'Build Production-Grade Software with AI Agents',
  'zero-to-prod': 'From Zero to Production — The Complete Blueprint',
  'javascript': 'Master Modern JavaScript Development',
  'python': 'Master Modern Python Development',
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function convertMarkdownToHtml(md: string): string {
  let html = '';
  const lines = md.split('\n');
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLang = '';
  let inTable = false;
  let tableBuffer: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('```')) {
      if (inCodeBlock) {
        const langAttr = codeLang ? ` language-${escapeHtml(codeLang)}` : '';
        html += `<pre><code class="language-${escapeHtml(codeLang || 'text')}">${escapeHtml(codeBuffer.join('\n'))}</code></pre>\n`;
        codeBuffer = [];
        codeLang = '';
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    if (line.startsWith('|') && line.endsWith('|')) {
      inTable = true;
      tableBuffer.push(line);
      continue;
    }
    if (inTable && !line.startsWith('|')) {
      html += convertTableToHtml(tableBuffer);
      tableBuffer = [];
      inTable = false;
    }

    if (line.startsWith('### ')) {
      html += `<h3>${escapeHtml(line.slice(4))}</h3>\n`;
    } else if (line.startsWith('## ')) {
      html += `<h2>${escapeHtml(line.slice(3))}</h2>\n`;
    } else if (line.startsWith('# ')) {
      html += `<h1>${escapeHtml(line.slice(2))}</h1>\n`;
    } else if (line.startsWith('> ')) {
      html += `<blockquote><p>${escapeHtml(line.slice(2))}</p></blockquote>\n`;
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      html += `<li>${escapeHtml(line.slice(2))}</li>\n`;
    } else if (/^\d+\.\s/.test(line)) {
      html += `<li>${escapeHtml(line.replace(/^\d+\.\s/, ''))}</li>\n`;
    } else if (line.startsWith('---')) {
      html += '<hr />\n';
    } else if (line.trim() === '') {
      html += '\n';
    } else if (line.trim()) {
      let processed = escapeHtml(line.trim());
      processed = processed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      processed = processed.replace(/\*(.+?)\*/g, '<em>$1</em>');
      processed = processed.replace(/`(.+?)`/g, '<code>$1</code>');
      html += `<p>${processed}</p>\n`;
    }
  }

  if (codeBuffer.length > 0) {
    html += `<pre><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>\n`;
  }
  if (tableBuffer.length > 2) {
    html += convertTableToHtml(tableBuffer);
  }

  return html;
}

function convertTableToHtml(rows: string[]): string {
  const dataRows = rows.filter(r => !r.includes('---') && r.startsWith('|'));
  if (dataRows.length === 0) return '';

  const cells = dataRows.map(r =>
    r.split('|').filter((c: string) => c.trim()).map(c => c.trim())
  );

  let html = '<table>\n';
  for (let ri = 0; ri < cells.length; ri++) {
    const tag = ri === 0 ? 'th' : 'td';
    html += '  <tr>\n';
    for (const cell of cells[ri]) {
      html += `    <${tag}>${cell}</${tag}>\n`;
    }
    html += '  </tr>\n';
  }
  html += '</table>\n';
  return html;
}

function buildDocument(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(title)}</title>
  <style>${PRINT_CSS}</style>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function generateChapterBody(chapter: any, content: string, bookConfig: BookConfig): string {
  const num = `${bookConfig.numberPrefix}-${String(chapter.number).padStart(2, '0')}`;
  const mdHtml = convertMarkdownToHtml(content);
  const subtitleHtml = chapter.subtitle
    ? `<p style="font-size:14pt;color:#6b7280;margin-bottom:8pt;">${escapeHtml(chapter.subtitle)}</p>`
    : '';
  const metaHtml = chapter.estimatedTime || chapter.difficulty
    ? `<div class="chapter-meta"><span>${chapter.estimatedTime || ''}</span>${chapter.estimatedTime && chapter.difficulty ? '<span>•</span>' : ''}<span>${chapter.difficulty || ''}</span></div>`
    : '';
  const objectivesHtml = (chapter.learningObjectives?.length > 0 || chapter.keyConcepts?.length > 0)
    ? `<div class="objectives-grid">
        ${chapter.learningObjectives?.length > 0
          ? `<div class="objective-box"><h3>Learning Objectives</h3><ul>${chapter.learningObjectives.map((o: string) => `<li>${escapeHtml(o)}</li>`).join('')}</ul></div>`
          : ''}
        ${chapter.keyConcepts?.length > 0
          ? `<div class="objective-box"><h3>Key Concepts</h3><div>${chapter.keyConcepts.map((c: string) => `<span class="concept-tag">${escapeHtml(c)}</span>`).join('')}</div></div>`
          : ''}
      </div>`
    : '';

  return `
<div class="print-chapter">
  <div class="header-bar">
    <span>${escapeHtml(bookConfig.title)}</span>
    <span>Chapter ${num}</span>
  </div>
  <h1>Chapter ${chapter.number}: ${escapeHtml(chapter.title)}</h1>
  ${subtitleHtml}
  ${metaHtml}
  ${objectivesHtml}
  <hr class="chapter-separator" />
  ${mdHtml}
</div>`;
}

async function generateSingleChapterPdf(chapter: any, content: string, bookConfig: BookConfig): Promise<Buffer> {
  const body = generateChapterBody(chapter, content, bookConfig);
  const html = buildDocument(`${chapter.title} - ${bookConfig.title}`, body);
  return generatePdfFromHtml(html);
}

async function generateFullBookPdf(chapters: any[], bookConfig: BookConfig): Promise<Buffer> {
  const parts: string[] = [];

  // Cover page
  const subtitle = BOOK_SUBTITLES[bookConfig.id] || '';
  parts.push(`
<div class="cover-page">
  <h1>${escapeHtml(bookConfig.title)}</h1>
  <p class="subtitle">${escapeHtml(subtitle)}</p>
  <p class="meta">${chapters.length} Chapters</p>
</div>`);

  // Table of Contents
  const tocEntries = chapters.map(ch => {
    const num = `${bookConfig.numberPrefix}-${String(ch.number).padStart(2, '0')}`;
    const subtitleLine = ch.subtitle
      ? `<div class="toc-subtitle">${escapeHtml(ch.subtitle)}</div>`
      : '';
    return `
<div class="toc-entry">
  <span class="toc-num">${num}</span>
  <span class="toc-dots"></span>
  <span class="toc-title">${escapeHtml(ch.title)}</span>
</div>
${subtitleLine}`;
  }).join('');

  parts.push(`<div class="toc-page"><h2>Table of Contents</h2>${tocEntries}</div>`);

  // Chapter content
  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i];
    const filePath = path.join(bookConfig.dir, ch.fileName);
    const fileRaw = fs.readFileSync(filePath, 'utf8');
    const { content } = matter(fileRaw);
    parts.push(generateChapterBody(ch, content, bookConfig));
  }

  const html = buildDocument(bookConfig.title, parts.join('\n'));
  return generatePdfFromHtml(html);
}

function findLocalBrowserExecutable(): string | undefined {
  const cacheDir = path.join(process.cwd(), '.puppeteer-cache');
  if (!fs.existsSync(cacheDir)) return undefined;

  const targetNames = [
    'chrome-headless-shell.exe',
    'chrome-headless-shell',
    'chrome.exe',
    'chrome',
    'chromium.exe',
    'chromium'
  ];

  function search(dir: string): string | undefined {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        const found = search(fullPath);
        if (found) return found;
      } else if (targetNames.includes(file)) {
        return fullPath;
      }
    }
    return undefined;
  }

  return search(cacheDir);
}

async function generatePdfFromHtml(html: string): Promise<Buffer> {
  const launchOptions: any = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  };

  const localExecutable = findLocalBrowserExecutable();
  if (localExecutable) {
    console.log(`Using local browser executable: ${localExecutable}`);
    launchOptions.executablePath = localExecutable;
  }

  const browser = await puppeteer.launch(launchOptions);

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
    });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}


export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const bookId = searchParams.get('bookId') || '';
  const chapterSlug = searchParams.get('chapterSlug') || undefined;

  try {
    const bookConfig = getBookConfig(bookId);
    if (!bookConfig) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const chapters = getAllChapters(bookId);
    if (chapters.length === 0) {
      return NextResponse.json({ error: 'No chapters found' }, { status: 404 });
    }

    let pdfBuffer: Buffer;
    let filename: string;

    if (chapterSlug) {
      const chapter = chapters.find(c => c.slug === chapterSlug || c.slug === `${bookConfig.prefix}${chapterSlug}`);
      if (!chapter) {
        return NextResponse.json({ error: 'Chapter not found' }, { status: 404 });
      }

      const filePath = path.join(bookConfig.dir, chapter.fileName);
      const fileRaw = fs.readFileSync(filePath, 'utf8');
      const { content } = matter(fileRaw);
      pdfBuffer = await generateSingleChapterPdf(chapter, content, bookConfig);
      filename = `${bookConfig.numberPrefix}-${String(chapter.number).padStart(2, '0')}-${chapter.slug}.pdf`;
    } else {
      pdfBuffer = await generateFullBookPdf(chapters, bookConfig);
      filename = `${bookConfig.id}-complete.pdf`;
    }

    const uint8Array = new Uint8Array(pdfBuffer);
    return new NextResponse(uint8Array, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}
