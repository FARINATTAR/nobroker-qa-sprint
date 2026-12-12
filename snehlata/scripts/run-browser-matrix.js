const { spawn } = require('child_process');
const path = require('path');

const browsers = ['chromium', 'firefox', 'webkit'];
const runner = path.resolve(__dirname, 'run-cucumber.js');
const failures = [];
let completed = 0;
const completedBrowsers = new Set();

function finish(browser, error) {
    if (completedBrowsers.has(browser)) {
        return;
    }
    completedBrowsers.add(browser);
    completed += 1;
    if (error) {
        failures.push(error);
    }

    if (completed === browsers.length && failures.length > 0) {
        console.error(`Browser matrix failed: ${failures.join('; ')}`);
        process.exitCode = 1;
    }
}

for (const browser of browsers) {
    const child = spawn(process.execPath, [runner, 'parallel', browser], {
        cwd: path.resolve(__dirname, '..'),
        env: {
            ...process.env,
            HEADLESS: process.env.HEADLESS || 'true'
        },
        stdio: 'inherit'
    });

    child.on('error', error => {
        finish(browser, `${browser}: ${error.message}`);
    });

    child.on('exit', code => {
        if (code !== 0) {
            finish(browser, `${browser}: exited with code ${code}`);
        } else {
            finish(browser);
        }
    });
}
