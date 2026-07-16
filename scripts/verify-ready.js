const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const saveVerificationResult = require('./save-verify');

const checks = [
  {
    name: 'Node.js',
    command: 'node --version',
    minVersion: 'v18.0.0',
  },
  {
    name: 'npm',
    command: 'npm --version',
    minVersion: '9.0.0',
  },
  {
    name: 'VS Code',
    command: 'code --version',
    minVersion: '1.80.0',
  },
  {
    name: 'Git',
    command: 'git --version',
    minVersion: '2.40.0',
  },
  {
    name: 'Docker',
    command: 'docker --version',
    minVersion: '24.0.0',
  },
];

function checkVersion(installed, min) {
  const installedNum = installed.replace(/[^\d.]/g, '').split('.')[0];
  const minNum = min.replace(/[^\d.]/g, '').split('.')[0];
  return parseInt(installedNum, 10) >= parseInt(minNum, 10);
}

console.log('🔍 Verifying your environment is ready for Chapter 1...\n');

let allPassed = true;
const results = [];

for (const check of checks) {
  try {
    const output = execSync(check.command, { encoding: 'utf8' }).trim();
    const versionMatch = output.match(/[\d]+\.[\d]+\.[\d]+/);
    const version = versionMatch ? versionMatch[0] : output;
    const passed = checkVersion(version, check.minVersion);
    
    results.push({
      name: check.name,
      passed,
      version,
      minVersion: check.minVersion,
    });
    
    if (!passed) {
      allPassed = false;
    }
  } catch (error) {
    results.push({
      name: check.name,
      passed: false,
      version: 'NOT FOUND',
      minVersion: check.minVersion,
      error: error.message.split('\n')[0],
    });
    allPassed = false;
  }
}

console.table(results.map(r => ({
  Tool: r.name,
  'Installed': r.passed ? '✅' : '❌',
  Version: r.version,
  'Required': r.minVersion,
  ...(r.error ? { Error: r.error } : {}),
})));

if (allPassed) {
  console.log('\n✅ All tools are installed and meet minimum version requirements!');
  console.log('You are ready for Chapter 1.');
  saveVerificationResult('ready', results, true);
  process.exit(0);
} else {
  console.log('\n❌ Some tools are missing or outdated. Please install/update them before continuing.');
  console.log('See Chapter 2 for installation instructions.');
  saveVerificationResult('ready', results, false);
  process.exit(1);
}