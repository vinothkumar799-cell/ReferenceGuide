const { execSync } = require('child_process');
const chapterSlug = 'chapter-10';
const chapterNum = 10;
console.log('Running verify for Chapter 10...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
