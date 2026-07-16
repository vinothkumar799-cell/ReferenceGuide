const fs = require('fs');
const path = require('path');

function saveVerificationResult(chapterKey, checks, allPassed) {
  const jsonPath = path.join(__dirname, '../public/verification-status.json');
  let data = {};
  if (fs.existsSync(jsonPath)) {
    try {
      data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    } catch (e) {
      // ignore parse errors
    }
  }
  data[chapterKey] = {
    updatedAt: new Date().toISOString(),
    completed: allPassed,
    checks: checks.map(c => ({
      name: c.check || c.name || c.Tool || 'Check item',
      passed: c.passed === null ? null : (c.passed === undefined ? true : !!c.passed)
    }))
  };
  fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = saveVerificationResult;
