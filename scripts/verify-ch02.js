const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const saveVerificationResult = require('./save-verify');

console.log('🔍 Verifying Chapter 2 completion...\n');

const checks = [];

function checkCommand(cmd, description) {
  try {
    const output = execSync(cmd, { encoding: 'utf8', stdio: 'pipe' }).trim();
    checks.push({ check: description, passed: true, output: output.substring(0, 50) });
    return true;
  } catch (error) {
    checks.push({ check: description, passed: false, error: 'Command failed' });
    return false;
  }
}

// Check tools
checkCommand('code --version', 'VS Code installed');
checkCommand('git --version', 'Git installed');
checkCommand('node --version', 'Node.js installed');
checkCommand('npm --version', 'npm working');
checkCommand('docker --version', 'Docker installed');

// Check if Prompt Library project exists
const promptLibraryPaths = [
  path.join(process.cwd(), 'prompt-library'),
  path.join(process.cwd(), 'prompts', 'library'),
  path.join(process.cwd(), 'personal-prompt-library'),
];

let projectFound = false;
for (const projPath of promptLibraryPaths) {
  if (fs.existsSync(projPath)) {
    checks.push({ check: 'Prompt Library project exists', passed: true, file: projPath });
    projectFound = true;
    
    // Check for key files
    const keyFiles = ['package.json', 'app/page.tsx', 'components/prompts/PromptForm.tsx'];
    for (const file of keyFiles) {
      const exists = fs.existsSync(path.join(projPath, file));
      checks.push({ check: `Project has ${file}`, passed: exists, file: path.join(projPath, file) });
    }
    break;
  }
}

if (!projectFound) {
  checks.push({ check: 'Prompt Library project exists', passed: false, file: 'Not found in common locations' });
}

// Check for AI_CONTEXT.md
const contextFile = fs.existsSync(path.join(process.cwd(), 'AI_CONTEXT.md')) ||
                    fs.existsSync(path.join(process.cwd(), 'prompt-library', 'AI_CONTEXT.md'));
checks.push({ check: 'AI_CONTEXT.md created', passed: contextFile, file: 'AI_CONTEXT.md' });

console.table(checks.map(c => ({
  Check: c.check,
  Status: c.passed ? '✅' : '❌',
  Details: c.file || c.output || c.error || '',
})));

const failed = checks.filter(c => !c.passed);

if (failed.length > 0) {
  console.log(`\n❌ ${failed.length} check(s) failed. Please complete the missing items.`);
  console.log('Review Chapter 2 exercises and ensure:');
  console.log('  • All tools installed and working');
  console.log('  • Prompt Library project generated and running');
  console.log('  • AI_CONTEXT.md exists in your project');
  saveVerificationResult('ch02', checks, false);
  process.exit(1);
} else {
  console.log('\n✅ Chapter 2 complete! You are ready for Chapter 3.');
  saveVerificationResult('ch02', checks, true);
  process.exit(0);
}