const { execSync } = require('child_process');
const chapterSlug = 'chapter-04';
const chapterNum = 4;
console.log('Running verify for Chapter 4...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
