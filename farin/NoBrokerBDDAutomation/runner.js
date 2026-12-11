// Cucumber Runner for parallel cross-browser and single-browser execution
const { spawn } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const singleIdx = args.indexOf('--single');
const browsers = singleIdx !== -1 && args[singleIdx + 1]
  ? [args[singleIdx + 1]]
  : ['chromium', 'firefox', 'webkit'];

// Forward optional flags (e.g. --tags "@ts04", --parallel 3) excluding --single <browser>
const extraArgs = args.filter((_, i) => i !== singleIdx && (singleIdx === -1 || i !== singleIdx + 1));

function runBrowser(browser) {
  return new Promise((resolve) => {
    const reportPath = `reports/cucumber-${browser}.html`;
    const cucumberArgs = [
      'cucumber-js',
      '--format', 'progress-bar',
      '--format', `html:${reportPath}`,
      ...extraArgs
    ];

    console.log(`\n[${browser}] Starting Cucumber run...`);
    const child = spawn('npx', cucumberArgs, {
      cwd: __dirname,
      env: { ...process.env, BROWSER: browser },
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      console.log(`[${browser}] Finished with exit code ${code} (Report: ${path.join('reports', `cucumber-${browser}.html`)})`);
      resolve({ browser, code });
    });
  });
}

(async () => {
  console.log(`Running Cucumber on: ${browsers.join(', ')}`);
  const results = await Promise.all(browsers.map(runBrowser));
  const failed = results.filter((r) => r.code !== 0);
  if (failed.length > 0) {
    console.error(`\nFailed browsers: ${failed.map((f) => f.browser).join(', ')}`);
    process.exit(1);
  }
  console.log('\nAll browser runs passed! Videos saved in reports/videos/');
})();
