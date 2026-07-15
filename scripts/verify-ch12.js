const { execSync } = require('child_process');
const chapterSlug = 'chapter-12';
const chapterNum = 12;
console.log('Running verify for Chapter 12...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
