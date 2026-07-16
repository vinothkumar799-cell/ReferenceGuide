const fs = require('fs');
const path = require('path');
const saveVerificationResult = require('./save-verify');

const chapterSlug = process.argv[2];
const chapterNum = process.argv[3];
const filePath = path.join('content', 'chapters', `${chapterSlug}.md`);

if (!chapterSlug || !chapterNum) {
  console.error('Usage: node verify-template.js <chapter-slug> <chapter-number>');
  process.exit(1);
}

console.log(`🔍 Verifying Chapter ${chapterNum}: ${chapterSlug}...\n`);

const checks = [
  { name: `content/chapters/${chapterSlug}.md exists`, check: () => fs.existsSync(filePath) },
  { name: 'Chapter has frontmatter', check: () => {
    if (!fs.existsSync(filePath)) return false;
    const content = fs.readFileSync(filePath, 'utf8');
    return content.startsWith('---');
  }},
  { name: 'Chapter has learning objectives', check: () => {
    if (!fs.existsSync(filePath)) return false;
    const content = fs.readFileSync(filePath, 'utf8');
    return content.includes('Learning Objectives') || content.includes('🎯');
  }},
  { name: 'Chapter has exercises', check: () => {
    if (!fs.existsSync(filePath)) return false;
    const content = fs.readFileSync(filePath, 'utf8');
    return /exercise|Exercise/i.test(content);
  }},
  { name: 'Chapter has completion checklist', check: () => {
    if (!fs.existsSync(filePath)) return false;
    const content = fs.readFileSync(filePath, 'utf8');
    return content.includes('[ ]') || content.includes('Checklist');
  }},
  { name: 'Chapter content is at least 100 lines', check: () => {
    if (!fs.existsSync(filePath)) return false;
    const content = fs.readFileSync(filePath, 'utf8');
    return content.split('\n').length >= 100;
  }},
];

let allPassed = true;
let passed = 0;
let failed = 0;

const statusChecks = [];

checks.forEach(({ name, check }) => {
  try {
    if (check()) {
      console.log(`  ✅ ${name}`);
      passed++;
      statusChecks.push({ check: name, passed: true });
    } else {
      console.log(`  ❌ ${name}`);
      allPassed = false;
      failed++;
      statusChecks.push({ check: name, passed: false });
    }
  } catch {
    console.log(`  ❌ ${name} (error)`);
    allPassed = false;
    failed++;
    statusChecks.push({ check: name, passed: false });
  }
});

console.log(`\n📊 Results: ${passed} passed, ${failed} failed`);
const key = 'ch' + String(chapterNum).padStart(2, '0');
saveVerificationResult(key, statusChecks, allPassed);
process.exit(allPassed ? 0 : 1);
