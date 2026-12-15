const { spawn } = require('node:child_process');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const defaultBrowsers = ['chromium', 'firefox', 'edge'];

function parseArgs(argv) {
  const options = {
    suite: 'cucumber',
    mode: 'parallel',
    browsers: [...defaultBrowsers],
    profile: '',
    tags: '',
    grep: '',
    file: '',
    headed: false,
    parallel: '',
  };

  for (const arg of argv) {
    if (arg === '--headed') {
      options.headed = true;
    } else if (arg.startsWith('--suite=')) {
      options.suite = arg.split('=')[1].toLowerCase();
    } else if (arg.startsWith('--mode=')) {
      options.mode = arg.split('=')[1].toLowerCase();
    } else if (arg.startsWith('--browsers=')) {
      options.browsers = arg
        .split('=')[1]
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
    } else if (arg.startsWith('--profile=')) {
      options.profile = arg.slice('--profile='.length);
    } else if (arg.startsWith('--tags=')) {
      options.tags = arg.slice('--tags='.length);
    } else if (arg.startsWith('--grep=')) {
      options.grep = arg.slice('--grep='.length);
    } else if (arg.startsWith('--file=')) {
      options.file = arg.slice('--file='.length);
    } else if (arg.startsWith('--parallel=')) {
      options.parallel = arg.slice('--parallel='.length);
    }
  }

  return options;
}

function buildRunCommand(browserName, options) {
  if (options.suite === 'playwright') {
    const args = ['playwright', 'test'];
    if (options.file) {
      args.push(options.file);
    }
    args.push(`--project=${browserName}`);
    if (options.mode === 'serial') {
      args.push('--workers=1');
    } else if (options.parallel) {
      args.push(`--workers=${options.parallel}`);
    }
    if (options.grep) {
      args.push('--grep', options.grep);
    }
    if (options.headed) {
      args.push('--headed');
    }

    const env = {
      ...process.env,
      EXECUTION_MODE: options.mode === 'serial' ? 'serial' : 'parallel',
    };
    return { args, env };
  }

  const profileName = options.profile || browserName;
  const args = ['cucumber-js', '--config', 'cucumber.js', '-p', profileName];
  if (options.mode === 'serial') {
    args.push('--parallel', '0');
  } else if (options.parallel) {
    args.push('--parallel', options.parallel);
  }
  if (options.tags) {
    args.push('--tags', options.tags);
  }

  const env = {
    ...process.env,
    BROWSER: browserName,
    BROWSER_REPORT_SUFFIX: options.profile ? `-${browserName}` : '',
    ...(options.headed ? { HEADLESS: 'false' } : {}),
  };
  return { args, env };
}

function runSingleBrowser(browserName, options) {
  return new Promise((resolve) => {
    const { args, env } = buildRunCommand(browserName, options);
    const startedAt = Date.now();
    console.log(
      `\n[${browserName}] Starting (${options.suite} | ${options.mode}): ${npxCommand} ${args.join(' ')}`
    );

    const child =
      process.platform === 'win32'
        ? spawn(process.env.ComSpec || 'cmd.exe', ['/c', npxCommand, ...args], {
            cwd: projectRoot,
            env,
          })
        : spawn(npxCommand, args, {
            cwd: projectRoot,
            env,
          });

    const writeLines = (stream, chunk) => {
      const text = chunk.toString();
      for (const line of text.split(/\r?\n/)) {
        if (line.length > 0) {
          stream.write(`[${browserName}] ${line}\n`);
        }
      }
    };

    child.stdout.on('data', (chunk) => writeLines(process.stdout, chunk));
    child.stderr.on('data', (chunk) => writeLines(process.stderr, chunk));

    child.on('close', (code) => {
      const durationSec = ((Date.now() - startedAt) / 1000).toFixed(1);
      resolve({
        browserName,
        exitCode: code ?? 1,
        durationSec,
      });
    });
  });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const results = [];

  if (options.mode === 'serial') {
    for (const browserName of options.browsers) {
      const result = await runSingleBrowser(browserName, options);
      results.push(result);
    }
  } else {
    const parallelResults = await Promise.all(
      options.browsers.map((browserName) => runSingleBrowser(browserName, options))
    );
    results.push(...parallelResults);
  }

  console.log('\n=== Cross-Browser Execution Summary ===');
  let hasFailure = false;
  for (const item of results) {
    const status = item.exitCode === 0 ? 'PASSED' : `FAILED (exit ${item.exitCode})`;
    if (item.exitCode !== 0) {
      hasFailure = true;
    }
    console.log(`- ${item.browserName}: ${status} (${item.durationSec}s)`);
  }

  process.exit(hasFailure ? 1 : 0);
}

main();
