const { execSync } = require('child_process');
const chapterSlug = 'chapter-09';
const chapterNum = 9;
console.log('Running verify for Chapter 9...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
