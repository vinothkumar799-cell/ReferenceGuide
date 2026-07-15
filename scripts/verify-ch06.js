const { execSync } = require('child_process');
const chapterSlug = 'chapter-06';
const chapterNum = 6;
console.log('Running verify for Chapter 6...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
