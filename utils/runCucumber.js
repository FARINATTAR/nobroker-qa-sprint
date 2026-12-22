// Runs Cucumber-js and automatically generates Custom & Failed-Only HTML reports afterward
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const jsonReportPath = path.join(rootDir, 'reports', 'cucumber-report.json');

// Remove stale JSON report before running so leftover trailing bytes cannot corrupt JSON.parse
if (fs.existsSync(jsonReportPath)) {
  fs.rmSync(jsonReportPath, { force: true });
}

const cucumberArgs = process.argv.slice(2);
const result = spawnSync('npx', ['cucumber-js', ...cucumberArgs], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true
});

// Always generate custom-report.html and failed-report.html, even if tests failed
spawnSync('node', [path.join(__dirname, 'reportGenerator.js')], {
  cwd: rootDir,
  stdio: 'inherit'
});

process.exit(result.status ?? 1);
