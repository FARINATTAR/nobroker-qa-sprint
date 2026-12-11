const { spawn } = require('child_process');
const path = require('path');

const [profile = 'all', browser = 'chromium', ...rawExtraArgs] = process.argv.slice(2);
const recordVideo = rawExtraArgs.includes('--record-video');
const extraArgs = rawExtraArgs.filter(arg => arg !== '--record-video');
const cucumberCli = path.resolve(
    __dirname,
    '..',
    'node_modules',
    '@cucumber',
    'cucumber',
    'bin',
    'cucumber.js'
);

const command = process.execPath;
const args = [cucumberCli, '--profile', profile, ...extraArgs];
const child = spawn(command, args, {
    cwd: path.resolve(__dirname, '..'),
    env: {
        ...process.env,
        PLAYWRIGHT_BROWSER: browser,
        RECORD_VIDEO: recordVideo ? 'true' : 'false'
    },
    stdio: 'inherit'
});

child.on('error', error => {
    console.error(`Unable to start Cucumber: ${error.message}`);
    process.exitCode = 1;
});

child.on('exit', code => {
    process.exitCode = code ?? 1;
});
