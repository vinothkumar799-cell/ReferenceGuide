const fs = require('fs');
const path = require('path');
const saveVerificationResult = require('./save-verify');

console.log('🔍 Verifying Chapter 3 completion...\n');

const checks = [];
const homeDir = require('os').homedir();
const projectDir = path.join(homeDir, 'Documents', 'ai-textbook-projects');

function checkFileExists(filePath, description) {
  const exists = fs.existsSync(filePath);
  checks.push({ check: description, passed: exists, file: filePath });
  return exists;
}

// Check for project brief
const projectBrief = path.join(projectDir, 'PROJECT_BRIEF.md');
checkFileExists(projectBrief, 'Project brief exists');

// Check for user stories
const userStories = path.join(projectDir, 'USER_STORIES.md');
checkFileExists(userStories, 'User stories documented');

// Check for MVP scope
const mvpScope = path.join(projectDir, 'MVP_SCOPE.md');
checkFileExists(mvpScope, 'MVP scope defined');

// Check for ADR
const adrDir = path.join(projectDir, 'docs', 'architecture');
const adrFiles = fs.existsSync(adrDir) ? fs.readdirSync(adrDir).filter(f => f.startsWith('ADR-')) : [];
checks.push({ check: 'At least 1 ADR written', passed: adrFiles.length >= 1, file: adrDir });

console.table(checks.map(c => ({
  Check: c.check,
  Status: c.passed ? '✅' : '❌',
  File: c.file,
})));

const failed = checks.filter(c => !c.passed);

if (failed.length > 0) {
  console.log(`\n❌ ${failed.length} check(s) failed. Please complete the missing items.`);
  console.log('\nEnsure you have created:');
  console.log('  1. PROJECT_BRIEF.md - Your project description');
  console.log('  2. USER_STORIES.md - At least 8 user stories with acceptance criteria');
  console.log('  3. MVP_SCOPE.md - MoSCoW prioritization');
  console.log('  4. docs/architecture/ADR-*.md - At least 1 ADR');
  saveVerificationResult('ch03', checks, false);
  process.exit(1);
} else {
  console.log('\n✅ Chapter 3 complete! You are ready for Chapter 4: Frontend Fundamentals.');
  console.log('\nNext steps:');
  console.log('  1. Create your project directory');
  console.log('  2. Start with the Architecture Kickoff prompt from your library');
  console.log('  3. Generate your OpenAPI contract and database schema');
  saveVerificationResult('ch03', checks, true);
  process.exit(0);
}