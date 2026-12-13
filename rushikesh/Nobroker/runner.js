const { spawn } = require('child_process');
const path = require('path');

const browserNames = ['chrome', 'edge', 'firefox'];
const supportedBrowserNames = [...browserNames, 'chromium'];
const args = process.argv.slice(2);
const singleIndex = args.indexOf('--single');

if (singleIndex !== -1 && !supportedBrowserNames.includes(args[singleIndex + 1])) {
  console.error(`Usage: node runner.js [--single ${supportedBrowserNames.join('|')}] [Cucumber arguments]`);
  process.exitCode = 2;
} else {
  const browsers = singleIndex === -1 ? browserNames : [args[singleIndex + 1]];
  const cucumberArgs = args.filter(
    (_, index) =>
      singleIndex === -1 ||
      (index !== singleIndex && index !== singleIndex + 1)
  );
  const cucumberCli = path.resolve(
    path.dirname(require.resolve('@cucumber/cucumber')),
    '..',
    'bin',
    'cucumber.js'
  );

  function runBrowser(browserName) {
    return new Promise((resolve, reject) => {
      console.log(`\n[${browserName}] Running Rushikesh BDD scenarios...`);
      const child = spawn(process.execPath, [cucumberCli, ...cucumberArgs], {
        cwd: __dirname,
        env: {
          ...process.env,
          BROWSER: browserName,
          BROWSER_REPORT_SUFFIX: `-${browserName}`,
        },
        stdio: 'inherit',
      });

      child.once('error', reject);
      child.once('close', (code, signal) => {
        if (signal) {
          reject(new Error(`${browserName} Cucumber process exited from signal ${signal}`));
          return;
        }
        resolve({ browserName, code: code === null ? 1 : code });
      });
    });
  }

  Promise.all(browsers.map(runBrowser))
    .then((results) => {
      const failures = results.filter((result) => result.code !== 0);
      if (failures.length > 0) {
        console.error(
          `\nFailed browsers: ${failures.map((result) => result.browserName).join(', ')}`
        );
        process.exitCode = 1;
        return;
      }
      console.log('\nAll browser runs passed.');
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
