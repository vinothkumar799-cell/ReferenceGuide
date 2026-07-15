const { execSync } = require('child_process');
const chapterSlug = 'chapter-08';
const chapterNum = 8;
console.log('Running verify for Chapter 8...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
