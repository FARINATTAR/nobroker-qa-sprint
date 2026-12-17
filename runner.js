// Unified Cucumber Runner with automatic Extent-style HTML Report generation
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { generateCustomReport } = require('./utils/reportGenerator');

const CUCUMBER_BIN = path.join(__dirname, 'node_modules', '@cucumber', 'cucumber', 'bin', 'cucumber-js');
const args = process.argv.slice(2);

function extractFlagValue(flagName) {
  const idx = args.indexOf(flagName);
  if (idx !== -1 && args[idx + 1]) {
    return { idx, value: args[idx + 1] };
  }
  return { idx: -1, value: null };
}

const profileFlag = extractFlagValue('--profile');
const singleFlag = extractFlagValue('--single');

// Forward any remaining Cucumber CLI arguments (e.g., --tags "@BL_03", features/blog.feature)
const extraArgs = args.filter((_, i) => {
  if (profileFlag.idx !== -1 && (i === profileFlag.idx || i === profileFlag.idx + 1)) return false;
  if (singleFlag.idx !== -1 && (i === singleFlag.idx || i === singleFlag.idx + 1)) return false;
  return true;
});

function runProfile(profileName) {
  return new Promise((resolve) => {
    const cucumberArgs = [CUCUMBER_BIN];
    if (profileName && profileName !== 'default') {
      cucumberArgs.push('-p', profileName);
    }
    cucumberArgs.push(...extraArgs);

    const browser = process.env.BROWSER || 'chromium';
    const suiteName = `NoBroker QA (${profileName || 'default'})`;
    console.log(`\n[Runner] Executing Cucumber profile "${profileName || 'default'}" on ${browser}...`);

    const child = spawn(process.execPath, cucumberArgs, {
      cwd: __dirname,
      env: { ...process.env, BROWSER: browser, SUITE_NAME: suiteName },
      stdio: 'inherit'
    });

    child.on('close', (code) => {
      const jsonPath = path.join(__dirname, 'reports', 'cucumber-report.json');
      if (fs.existsSync(jsonPath) && fs.readFileSync(jsonPath, 'utf8').trim()) {
        generateCustomReport({ jsonPath, browser, suiteName });
      }
      process.exit(code ?? 1);
    });
  });
}

function runBrowser(browser) {
  return new Promise((resolve) => {
    const htmlReportPath = `reports/cucumber-${browser}.html`;
    const jsonReportPath = path.join(__dirname, 'reports', `cucumber-${browser}.json`);
    const suiteName = `NoBroker Cross-Browser Suite (${browser})`;
    const cucumberArgs = [
      CUCUMBER_BIN,
      '--format', 'progress-bar',
      '--format', `html:${htmlReportPath}`,
      '--format', `json:reports/cucumber-${browser}.json`,
      ...extraArgs
    ];

    console.log(`\n[${browser}] Starting Cucumber run...`);
    const child = spawn(process.execPath, cucumberArgs, {
      cwd: __dirname,
      env: { ...process.env, BROWSER: browser, SUITE_NAME: suiteName },
      stdio: 'inherit'
    });

    child.on('close', (code) => {
      if (fs.existsSync(jsonReportPath) && fs.readFileSync(jsonReportPath, 'utf8').trim()) {
        generateCustomReport({ jsonPath: jsonReportPath, browser, suiteName });
      }
      console.log(`[${browser}] Finished with exit code ${code} (Report: ${htmlReportPath})`);
      resolve({ browser, code });
    });
  });
}

(async () => {
  if (profileFlag.value) {
    await runProfile(profileFlag.value);
    return;
  }

  const browsers = singleFlag.value ? [singleFlag.value] : ['chromium', 'firefox', 'webkit'];
  console.log(`Running Cucumber on: ${browsers.join(', ')}`);
  const results = await Promise.all(browsers.map(runBrowser));
  const failed = results.filter((r) => r.code !== 0);
  if (failed.length > 0) {
    console.error(`\nFailed browsers: ${failed.map((f) => f.browser).join(', ')}`);
    process.exit(1);
  }
  console.log('\nAll browser runs passed! Videos saved in reports/videos/');
})();
