const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const CHAPTERS_DIR = path.join(process.cwd(), 'content/chapters');
const ZTP_DIR = path.join(process.cwd(), 'content/zero-to-prod');
const JS_DIR = path.join(process.cwd(), 'content/javascript/chapters');
const PY_DIR = path.join(process.cwd(), 'content/python/chapters');
const OUTPUT_DIR = path.join(process.cwd(), 'public/pdf');

const BOOK_CONFIGS = [
  { id: 'ai-agents', dir: CHAPTERS_DIR, prefix: '', title: "AI Developer's Reference Guide", slug: 'ai-agents' },
  { id: 'zero-to-prod', dir: ZTP_DIR, prefix: 'zero-to-prod-', title: 'Zero to Production', slug: 'zero-to-prod' },
  { id: 'javascript', dir: JS_DIR, prefix: 'javascript-', title: 'JavaScript Language Mastery', slug: 'javascript' },
  { id: 'python', dir: PY_DIR, prefix: 'python-', title: 'Python Language Mastery', slug: 'python' },
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getMarkdownFiles(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.md'))
    .map(f => ({
      slug: f.replace('.md', ''),
      prefix,
      path: path.join(dir, f),
    }));
}

function parseMarkdown(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const { data, content: mdContent } = matter(content);
  return { frontmatter: data, markdown: mdContent };
}

function markdownToHtml(markdown) {
  return marked.parse(markdown);
}

function getChapterHtml(chapter, bookConfig, allChapters, index) {
  const { frontmatter, markdown } = parseMarkdown(chapter.path);
  const htmlContent = markdownToHtml(markdown);

  const prevChapter = index > 0 ? allChapters[index - 1] : null;
  const nextChapter = index < allChapters.length - 1 ? allChapters[index + 1] : null;

  const prevLink = prevChapter ? `<a href="${bookConfig.slug}/chapters/${prevChapter.slug}.pdf" class="nav-link">← Previous: ${prevChapter.frontmatter.title}</a>` : '';
  const nextLink = nextChapter ? `<a href="${bookConfig.slug}/chapters/${nextChapter.slug}.pdf" class="nav-link">Next: ${nextChapter.frontmatter.title} →</a>` : '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${frontmatter.title} - ${bookConfig.title}</title>
  <style>
    @page {
      margin: 2.5cm;
      @top-center { content: "${bookConfig.title}"; font-size: 10pt; color: #666; }
      @bottom-center { content: "Page " counter(page); font-size: 10pt; color: #666; }
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.7;
      color: #1a1a2e;
      max-width: 100%;
      margin: 0;
      padding: 0;
    }
    .chapter-header {
      border-bottom: 2px solid #0284c7;
      padding-bottom: 1.5rem;
      margin-bottom: 2rem;
      page-break-after: avoid;
    }
    .chapter-meta {
      display: flex;
      gap: 2rem;
      margin-top: 1rem;
      flex-wrap: wrap;
      font-size: 0.9rem;
      color: #64748b;
    }
    .chapter-meta span { display: flex; align-items: center; gap: 0.4rem; }
    h1, h2, h3, h4 { color: #0f172a; line-height: 1.3; margin-top: 2rem; page-break-after: avoid; }
    h1 { font-size: 2.2rem; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.5rem; }
    h2 { font-size: 1.6rem; color: #0284c7; }
    h3 { font-size: 1.3rem; color: #1e293b; }
    p { margin: 1rem 0; text-align: justify; }
    code { background: #f1f5f9; padding: 0.2em 0.4em; border-radius: 4px; font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace; font-size: 0.9em; }
    pre { background: #0f172a; color: #e2e8f0; padding: 1.5rem; border-radius: 8px; overflow-x: auto; margin: 1.5rem 0; page-break-inside: avoid; }
    pre code { background: none; padding: 0; font-size: 0.85rem; line-height: 1.6; }
    .code-header { color: #94a3b8; font-size: 0.75rem; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.05em; }
    ul, ol { margin: 1rem 0; padding-left: 1.5rem; }
    li { margin: 0.5rem 0; }
    blockquote { border-left: 4px solid #0284c7; padding-left: 1rem; margin: 1.5rem 0; color: #475569; font-style: italic; background: #f8fafc; padding: 1rem 1.5rem; border-radius: 0 8px 8px 0; }
    table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; page-break-inside: avoid; }
    th, td { border: 1px solid #e2e8f0; padding: 0.75rem; text-align: left; }
    th { background: #f1f5f9; font-weight: 600; }
    tr:nth-child(even) td { background: #f8fafc; }
    .nav-links { display: flex; justify-content: space-between; margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid #e2e8f0; font-size: 0.9rem; }
    .nav-link { color: #0284c7; text-decoration: none; }
    .nav-link:hover { text-decoration: underline; }
    .concepts { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1rem 0; }
    .concept-tag { background: #e0f2fe; color: #0284c7; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.8rem; font-weight: 500; }
    .objectives, .prereqs { margin: 1rem 0; padding-left: 1.5rem; }
    .objectives li, .prereqs li { margin: 0.4rem 0; }
    hr { border: none; border-top: 1px solid #e2e8f0; margin: 2rem 0; }
    .cover-page {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100vh;
      text-align: center;
      page-break-after: always;
    }
    .cover-page h1 { font-size: 3rem; margin-bottom: 1rem; }
    .cover-page .subtitle { font-size: 1.5rem; color: #64748b; margin-bottom: 2rem; }
    .cover-page .meta { font-size: 1rem; color: #94a3b8; }
    .toc { page-break-after: always; }
    .toc h2 { font-size: 1.8rem; margin-bottom: 1.5rem; }
    .toc ul { list-style: none; padding: 0; }
    .toc li { padding: 0.5rem 0; border-bottom: 1px dotted #cbd5e1; display: flex; justify-content: space-between; }
    .toc a { color: #1e293b; text-decoration: none; }
    .toc a:hover { color: #0284c7; }
    .page-break { page-break-before: always; }
    .avoid-break { page-break-inside: avoid; }
    @media print {
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <div class="chapter-header avoid-break">
    <h1>${frontmatter.title}</h1>
    <p style="font-size: 1.2rem; color: #64748b; margin: 0.5rem 0 0;">${frontmatter.subtitle}</p>
    <div class="chapter-meta">
      <span>⏱ ${frontmatter.estimatedTime}</span>
      <span>📊 ${frontmatter.difficulty}</span>
      <span>📚 Chapter ${frontmatter.number}</span>
    </div>
  </div>

  <div class="avoid-break">
    <h2>About This Chapter</h2>
    <p>${frontmatter.description}</p>
    
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin: 1.5rem 0;">
      <div class="prereqs">
        <h3>Prerequisites</h3>
        <ul>
          ${frontmatter.prerequisites.map(p => `<li>${p}</li>`).join('')}
        </ul>
      </div>
      <div class="objectives">
        <h3>Learning Objectives</h3>
        <ul>
          ${frontmatter.learningObjectives.map(o => `<li>${o}</li>`).join('')}
        </ul>
      </div>
    </div>

    <h3>Key Concepts</h3>
    <div class="concepts">
      ${frontmatter.keyConcepts.map(c => `<span class="concept-tag">${c}</span>`).join('')}
    </div>
  </div>

  <hr>

  <div class="chapter-content">
    ${htmlContent}
  </div>

  <div class="nav-links no-print">
    ${prevLink}
    ${nextLink}
  </div>
</body>
</html>
  `;
}

function getBookCoverHtml(bookConfig, chapters) {
  const totalTime = chapters.reduce((sum, c) => {
    const time = c.frontmatter.estimatedTime;
    const match = time.match(/(\d+(?:\.\d+)?)\s*(hour|hr|min)/i);
    if (match) {
      const val = parseFloat(match[1]);
      const unit = match[2].toLowerCase();
      return sum + (unit.startsWith('h') ? val * 60 : val);
    }
    return sum;
  }, 0);
  const hours = Math.floor(totalTime / 60);
  const mins = totalTime % 60;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${bookConfig.title}</title>
  <style>
    @page { margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .cover {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
      color: white;
      text-align: center;
      padding: 2rem;
    }
    .cover h1 { font-size: 3.5rem; margin: 0 0 1rem; line-height: 1.2; font-weight: 700; }
    .cover .subtitle { font-size: 1.5rem; color: #94a3b8; margin-bottom: 3rem; font-weight: 300; }
    .cover .meta { display: flex; gap: 2rem; font-size: 1.1rem; color: #64748b; }
    .cover .meta span { display: flex; align-items: center; gap: 0.5rem; }
    .cover .accent { height: 4px; width: 100px; background: linear-gradient(90deg, #0284c7, #06b6d4); margin: 2rem auto 0; border-radius: 2px; }
  </style>
</head>
<body>
  <div class="cover">
    <h1>${bookConfig.title}</h1>
    <div class="accent"></div>
    <p class="subtitle">${bookConfig.title === "AI Developer's Reference Guide" ? 'Build Production-Grade Software with AI Agents' : 'Complete Learning Path'}</p>
    <div class="meta">
      <span>📖 ${chapters.length} Chapters</span>
      <span>⏱ ~${hours}h ${mins}m</span>
      <span>🎯 Beginner to Advanced</span>
    </div>
  </div>
</body>
</html>
  `;
}

function getTocHtml(bookConfig, chapters) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Table of Contents - ${bookConfig.title}</title>
  <style>
    @page { margin: 2.5cm; @bottom-center { content: "Page " counter(page); font-size: 10pt; color: #666; } }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.7; color: #1a1a2e; max-width: 100%; margin: 0; padding: 0; }
    h1 { font-size: 2.2rem; color: #0f172a; border-bottom: 2px solid #0284c7; padding-bottom: 0.5rem; margin-bottom: 2rem; }
    .toc { display: grid; gap: 0.5rem; }
    .toc-item { display: flex; justify-content: space-between; align-items: baseline; padding: 0.75rem 0; border-bottom: 1px dotted #cbd5e1; }
    .toc-item:last-child { border-bottom: none; }
    .toc-chapter { display: flex; flex-direction: column; gap: 0.25rem; }
    .toc-title { font-weight: 600; color: #1e293b; font-size: 1.05rem; }
    .toc-subtitle { color: #64748b; font-size: 0.9rem; }
    .toc-meta { display: flex; gap: 1rem; align-items: center; font-size: 0.85rem; color: #64748b; white-space: nowrap; }
    .toc-dots { flex: 1; border-bottom: 1px dotted #cbd5e1; margin: 0 1rem; height: 1em; }
  </style>
</head>
<body>
  <h1>Table of Contents</h1>
  <div class="toc">
    ${chapters.map((c, i) => `
      <div class="toc-item">
        <div class="toc-chapter">
          <span class="toc-title">${c.frontmatter.number}. ${c.frontmatter.title}</span>
          <span class="toc-subtitle">${c.frontmatter.subtitle}</span>
        </div>
        <div class="toc-meta">
          <span>⏱ ${c.frontmatter.estimatedTime}</span>
          <span>📊 ${c.frontmatter.difficulty}</span>
        </div>
      </div>
    `).join('')}
  </div>
</body>
</html>
  `;
}

function findLocalBrowserExecutable() {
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

  function search(dir) {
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

async function generatePdf(html, outputPath, options = {}) {
  const launchOptions = {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  };
  const localExecutable = findLocalBrowserExecutable();
  if (localExecutable) {
    launchOptions.executablePath = localExecutable;
  }
  const browser = await puppeteer.launch(launchOptions);
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({
    path: outputPath,
    format: 'A4',
    printBackground: true,
    margin: { top: '2.5cm', right: '2.5cm', bottom: '2.5cm', left: '2.5cm' },
    ...options,
  });
  await browser.close();
}

async function generateChapterPdf(chapter, bookConfig, allChapters, index) {
  const html = getChapterHtml(chapter, bookConfig, allChapters, index);
  const outputPath = path.join(OUTPUT_DIR, bookConfig.slug, 'chapters', `${chapter.slug}.pdf`);
  ensureDir(path.dirname(outputPath));
  await generatePdf(html, outputPath);
  console.log(`Generated: ${outputPath}`);
}

async function generateBookPdf(bookConfig, chapters) {
  // Generate cover
  const coverHtml = getBookCoverHtml(bookConfig, chapters);
  const coverPath = path.join(OUTPUT_DIR, bookConfig.slug, 'cover.pdf');
  ensureDir(path.dirname(coverPath));
  await generatePdf(coverHtml, coverPath);

  // Generate TOC
  const tocHtml = getTocHtml(bookConfig, chapters);
  const tocPath = path.join(OUTPUT_DIR, bookConfig.slug, 'toc.pdf');
  await generatePdf(tocHtml, tocPath);

  // Generate chapters
  for (let i = 0; i < chapters.length; i++) {
    await generateChapterPdf(chapters[i], bookConfig, chapters, i);
  }

  // Merge PDFs using pdf-lib
  const { PDFDocument } = require('pdf-lib');
  const mergedPdf = await PDFDocument.create();

  // Add cover
  const coverBytes = fs.readFileSync(coverPath);
  const coverPdf = await PDFDocument.load(coverBytes);
  const coverPages = await mergedPdf.copyPages(coverPdf, coverPdf.getPageIndices());
  coverPages.forEach(p => mergedPdf.addPage(p));

  // Add TOC
  const tocBytes = fs.readFileSync(tocPath);
  const tocPdf = await PDFDocument.load(tocBytes);
  const tocPages = await mergedPdf.copyPages(tocPdf, tocPdf.getPageIndices());
  tocPages.forEach(p => mergedPdf.addPage(p));

  // Add chapters
  for (const chapter of chapters) {
    const chapterPath = path.join(OUTPUT_DIR, bookConfig.slug, 'chapters', `${chapter.slug}.pdf`);
    const chapterBytes = fs.readFileSync(chapterPath);
    const chapterPdf = await PDFDocument.load(chapterBytes);
    const chapterPages = await mergedPdf.copyPages(chapterPdf, chapterPdf.getPageIndices());
    chapterPages.forEach(p => mergedPdf.addPage(p));
  }

  const mergedBytes = await mergedPdf.save();
  const bookOutputPath = path.join(OUTPUT_DIR, bookConfig.slug, `${bookConfig.slug}-complete.pdf`);
  fs.writeFileSync(bookOutputPath, mergedBytes);
  console.log(`Generated complete book: ${bookOutputPath}`);
}

async function main() {
  console.log('Starting PDF generation...');
  ensureDir(OUTPUT_DIR);

  for (const bookConfig of BOOK_CONFIGS) {
    console.log(`\nProcessing: ${bookConfig.title}`);
    const files = getMarkdownFiles(bookConfig.dir, bookConfig.prefix);
    const chapters = files.map(f => {
      const { frontmatter } = parseMarkdown(f.path);
      return { ...f, frontmatter };
    }).sort((a, b) => a.frontmatter.number - b.frontmatter.number);

    if (chapters.length === 0) {
      console.log(`  No chapters found in ${bookConfig.dir}`);
      continue;
    }

    await generateBookPdf(bookConfig, chapters);
  }

  console.log('\nPDF generation complete!');
  console.log(`Output directory: ${OUTPUT_DIR}`);
}

main().catch(console.error);