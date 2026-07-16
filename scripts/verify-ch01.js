const fs = require('fs');
const path = require('path');
const saveVerificationResult = require('./save-verify');

const checks = [];

function checkFileExists(filePath, description) {
  const exists = fs.existsSync(filePath);
  checks.push({ check: description, passed: exists, file: filePath });
  return exists;
}

console.log('🔍 Verifying Chapter 1 completion...\n');

// Check for completed exercises
const homeDir = require('os').homedir();
const notesDir = path.join(homeDir, 'Documents', 'ai-textbook-notes');

checkFileExists(path.join(notesDir, 'chapter-1-notes.md'), 'Chapter 1 notes file exists');
checkFileExists(path.join(notesDir, 'analogy-diagram.txt'), 'Analogy diagram created');

// Check if user can identify the four AI agent roles
const agentRolesFile = path.join(notesDir, 'agent-roles-identified.txt');
if (fs.existsSync(agentRolesFile)) {
  checks.push({ check: 'Four AI agent roles identified', passed: true, file: agentRolesFile });
} else {
  checks.push({ check: 'Four AI agent roles identified (manual check)', passed: null, file: 'N/A' });
}

console.table(checks.map(c => ({
  Check: c.check,
  Status: c.passed === true ? '✅' : c.passed === false ? '❌' : '⚠️',
  File: c.file,
})));

const failed = checks.filter(c => c.passed === false);
const manual = checks.filter(c => c.passed === null);

if (failed.length > 0) {
  console.log(`\n❌ ${failed.length} check(s) failed. Please complete the missing items.`);
  saveVerificationResult('ch01', checks, false);
  process.exit(1);
} else if (manual.length > 0) {
  console.log(`\n⚠️  ${manual.length} check(s) require manual verification.`);
  console.log('Please confirm:');
  console.log('  ✓ Can explain frontend/backend/database/API using an analogy');
  console.log('  ✓ Can identify the four AI agent roles and their responsibilities');
  console.log('  ✓ Completed all three exercises');
  console.log('  ✓ Saved the prompt library for future use');
  console.log('\nIf all confirmed, you are ready for Chapter 2.');
  saveVerificationResult('ch01', checks, true);
  process.exit(0);
} else {
  console.log('\n✅ Chapter 1 complete! You are ready for Chapter 2.');
  saveVerificationResult('ch01', checks, true);
  process.exit(0);
}