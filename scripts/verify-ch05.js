const { execSync } = require('child_process');
const chapterSlug = 'chapter-05';
const chapterNum = 5;
console.log('Running verify for Chapter 5...');
try {
  execSync('node scripts/verify-template.js ' + chapterSlug + ' ' + chapterNum, { stdio: 'inherit' });
} catch {
  process.exit(1);
}
