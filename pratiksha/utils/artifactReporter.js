const fs = require('node:fs');
const path = require('node:path');

const reportsRoot = path.resolve(__dirname, '../reports');
const screenshotDirs = {
  success: path.join(reportsRoot, 'screenshots', 'success'),
  failed: path.join(reportsRoot, 'screenshots', 'failed'),
};
const videoDirs = {
  success: path.join(reportsRoot, 'videos', 'success'),
  failed: path.join(reportsRoot, 'videos', 'failed'),
};

function sanitize(value) {
  return String(value || 'test')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

async function copyWithRetry(src, dest) {
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
      }
      return;
    } catch (error) {
      if (attempt === 5) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
    }
  }
}

class ArtifactReporter {
  constructor() {
    this.pendingCopies = [];
  }

  onBegin() {
    this.pendingCopies = [];
    for (const dir of [...Object.values(screenshotDirs), ...Object.values(videoDirs)]) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  onTestEnd(test, result) {
    if (result.status === 'skipped') {
      return;
    }

    const bucket = result.status === 'passed' ? 'success' : 'failed';
    const projectName = test.parent && test.parent.project() ? test.parent.project().name : 'browser';
    const retrySuffix = result.retry > 0 ? `-retry${result.retry}` : '';
    const baseName = `${sanitize(projectName)}-${sanitize(test.title)}${retrySuffix}`;

    let screenshotIndex = 0;
    let videoIndex = 0;

    for (const attachment of result.attachments) {
      if (!attachment.path) {
        continue;
      }

      if (attachment.name === 'screenshot') {
        screenshotIndex += 1;
        const suffix = screenshotIndex > 1 ? `-${screenshotIndex}` : '';
        this.pendingCopies.push({
          src: attachment.path,
          dest: path.join(screenshotDirs[bucket], `${baseName}${suffix}.png`),
        });
      } else if (attachment.name === 'video') {
        videoIndex += 1;
        const suffix = videoIndex > 1 ? `-${videoIndex}` : '';
        this.pendingCopies.push({
          src: attachment.path,
          dest: path.join(videoDirs[bucket], `${baseName}${suffix}.webm`),
        });
      }
    }
  }

  async onEnd() {
    for (const item of this.pendingCopies) {
      await copyWithRetry(item.src, item.dest);
    }
  }
}

module.exports = ArtifactReporter;
