const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { pipeline } = require('@xenova/transformers');

const chaptersDir = path.join(process.cwd(), 'content/chapters');
const ztpDir = path.join(process.cwd(), 'content/zero-to-prod');
const jsDir = path.join(process.cwd(), 'content/javascript/chapters');
const pyDir = path.join(process.cwd(), 'content/python/chapters');
const outputFilePath = path.join(process.cwd(), 'public/semantic-search-index.json');

async function generateEmbeddings() {
  console.log('Loading embedding model...');
  const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  console.log('Model loaded!');

  const allContent = [];

  // Process all chapter directories
  const directories = [
    { dir: chaptersDir, prefix: '', book: 'ai-agents' },
    { dir: ztpDir, prefix: 'zero-to-prod-', book: 'zero-to-prod' },
    { dir: jsDir, prefix: 'javascript-', book: 'javascript' },
    { dir: pyDir, prefix: 'python-', book: 'python' },
  ];

  for (const { dir, prefix, book } of directories) {
    if (!fs.existsSync(dir)) {
      console.log(`Directory not found: ${dir}`);
      continue;
    }

    const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
    
    for (const file of files) {
      const filePath = path.join(dir, file);
      const fileContents = fs.readFileSync(filePath, 'utf8');
      const { data, content } = matter(fileContents);
      
      // Split content into chunks for better semantic search
      const chunks = splitIntoChunks(content, data.title);
      
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const slug = prefix + file.replace('.md', '');
        const chunkId = `${slug}-chunk-${i}`;
        
        console.log(`Generating embedding for: ${chunkId}`);
        
        try {
          const output = await embedder(chunk.text, { pooling: 'mean', normalize: true });
          const embedding = Array.from(output.data);
          
          allContent.push({
            id: chunkId,
            book,
            chapterSlug: slug,
            chapterNumber: data.number,
            chapterTitle: data.title,
            chapterSubtitle: data.subtitle,
            sectionTitle: chunk.sectionTitle,
            text: chunk.text,
            embedding,
            keyConcepts: data.keyConcepts || [],
          });
        } catch (err) {
          console.error(`Error generating embedding for ${chunkId}:`, err.message);
        }
      }
    }
  }

  fs.writeFileSync(outputFilePath, JSON.stringify(allContent, null, 2), 'utf8');
  console.log(`Semantic search index generated successfully at ${outputFilePath}`);
  console.log(`Total chunks indexed: ${allContent.length}`);
}

function splitIntoChunks(content, chapterTitle) {
  // Split by headings (## and ###)
  const sections = content.split(/^### /m);
  const chunks = [];
  
  for (const section of sections) {
    const subSections = section.split(/^## /m);
    for (const subSection of subSections) {
      const trimmed = subSection.trim();
      if (trimmed.length < 100) continue; // Skip very short sections
      
      // Extract section title
      const lines = trimmed.split('\n');
      const sectionTitle = lines[0] || 'Introduction';
      
      // Further split long sections into ~500 token chunks
      const words = trimmed.split(/\s+/);
      if (words.length > 400) {
        for (let i = 0; i < words.length; i += 350) {
          const chunkText = words.slice(i, i + 350).join(' ');
          chunks.push({
            text: chunkText,
            sectionTitle: `${sectionTitle} (part ${Math.floor(i/350) + 1})`,
          });
        }
      } else {
        chunks.push({
          text: trimmed,
          sectionTitle,
        });
      }
    }
  }
  
  // If no chunks created, use the whole content
  if (chunks.length === 0) {
    chunks.push({
      text: content,
      sectionTitle: 'Full Chapter',
    });
  }
  
  return chunks;
}

generateEmbeddings().catch(console.error);