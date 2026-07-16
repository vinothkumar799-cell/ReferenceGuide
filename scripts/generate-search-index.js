const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const chaptersDir = path.join(process.cwd(), 'content/chapters');
const ztpDir = path.join(process.cwd(), 'content/zero-to-prod');
const jsDir = path.join(process.cwd(), 'content/javascript/chapters');
const pyDir = path.join(process.cwd(), 'content/python/chapters');
const outputFilePath = path.join(process.cwd(), 'public/search-index.json');

function generateIndex() {
  const contentMap = {};
  
  // 1. Read AI Developer's Guide chapters
  if (fs.existsSync(chaptersDir)) {
    const files = fs.readdirSync(chaptersDir);
    for (const file of files) {
      if (file.endsWith('.md')) {
        const slug = file.replace('.md', '');
        const filePath = path.join(chaptersDir, file);
        const fileContents = fs.readFileSync(filePath, 'utf8');
        const { content } = matter(fileContents);
        contentMap[slug] = content;
      }
    }
  }

  // 2. Read Zero to Production chapters
  if (fs.existsSync(ztpDir)) {
    const files = fs.readdirSync(ztpDir);
    for (const file of files) {
      if (file.endsWith('.md')) {
        const slug = file.replace('.md', '');
        const filePath = path.join(ztpDir, file);
        const fileContents = fs.readFileSync(filePath, 'utf8');
        const { content } = matter(fileContents);
        contentMap[`zero-to-prod-${slug}`] = content;
      }
    }
  }

  // 3. Read JavaScript chapters
  if (fs.existsSync(jsDir)) {
    const files = fs.readdirSync(jsDir);
    for (const file of files) {
      if (file.endsWith('.md')) {
        const slug = file.replace('.md', '');
        const filePath = path.join(jsDir, file);
        const fileContents = fs.readFileSync(filePath, 'utf8');
        const { content } = matter(fileContents);
        contentMap[`javascript-${slug}`] = content;
      }
    }
  }

  // 4. Read Python chapters
  if (fs.existsSync(pyDir)) {
    const files = fs.readdirSync(pyDir);
    for (const file of files) {
      if (file.endsWith('.md')) {
        const slug = file.replace('.md', '');
        const filePath = path.join(pyDir, file);
        const fileContents = fs.readFileSync(filePath, 'utf8');
        const { content } = matter(fileContents);
        contentMap[`python-${slug}`] = content;
      }
    }
  }

  // 5. Read Glossary
  const glossaryPath = path.join(process.cwd(), 'content/reference/glossary.md');
  if (fs.existsSync(glossaryPath)) {
    const fileContents = fs.readFileSync(glossaryPath, 'utf8');
    const { content } = matter(fileContents);
    contentMap['glossary'] = content;
  }

  fs.writeFileSync(outputFilePath, JSON.stringify(contentMap, null, 2), 'utf8');
  console.log('Search index generated successfully at public/search-index.json');
}

generateIndex();
