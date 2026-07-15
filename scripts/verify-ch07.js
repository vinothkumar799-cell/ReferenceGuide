const { execSync } = require('child_process');
const chapterSlug = 'chapter-07';
const chapterNum = 7;
console.log('Running verify for Chapter 7...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
