// Runs Cucumber-js and automatically generates Custom & Failed-Only HTML reports afterward
const { spawnSync } = require('child_process');
const path = require('path');

const cucumberArgs = process.argv.slice(2);
const result = spawnSync('npx', ['cucumber-js', ...cucumberArgs], {
  cwd: path.resolve(__dirname, '..'),
  stdio: 'inherit',
  shell: true
});

// Always generate custom-report.html and failed-report.html, even if tests failed
spawnSync('node', [path.join(__dirname, 'reportGenerator.js')], {
  cwd: path.resolve(__dirname, '..'),
  stdio: 'inherit'
});

process.exit(result.status ?? 1);
