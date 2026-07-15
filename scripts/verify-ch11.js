const { execSync } = require('child_process');
const chapterSlug = 'chapter-11';
const chapterNum = 11;
console.log('Running verify for Chapter 11...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
