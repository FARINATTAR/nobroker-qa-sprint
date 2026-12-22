// Extent-Style & Custom HTML Report Generator (supports Passed, Failed, Skipped, Screenshots & Timestamped History)
const fs = require('fs');
const path = require('path');
const os = require('os');

const DEFAULT_JSON_PATH = path.join(__dirname, '..', 'reports', 'cucumber-report.json');
const REPORTS_DIR = path.join(__dirname, '..', 'reports');
const EXTENT_DIR = path.join(REPORTS_DIR, 'extent-report');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDuration(ms) {
  if (ms < 1000) return `${ms}ms`;
  const totalSec = ms / 1000;
  if (totalSec < 60) return `${totalSec.toFixed(1)}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(1);
  return `${mins}m ${secs}s`;
}

function getTimestampSlug(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join('-') + '_' + [
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds())
  ].join('-');
}

function parseFailureDetails(errorMessage) {
  const text = String(errorMessage || '').replace(/\u001b\[[0-9;]*m/g, '');
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const expectedLine = lines.find((l) => /^Expected:/i.test(l));
  const receivedLine = lines.find((l) => /^Received:/i.test(l));
  const innerErrorLine = lines.find((l, idx) => idx > 0 && /^Error:/i.test(l));
  const timeoutLine = lines.find((l) => /^Timeout:/i.test(l));
  const locatorLine = lines.find((l) => /^Locator:/i.test(l));
  const firstLine = lines[0] || 'Test step failed';

  const expected = expectedLine ? expectedLine.replace(/^Expected:\s*/i, '') : '';
  const actual = receivedLine
    ? receivedLine.replace(/^Received:\s*/i, '')
    : innerErrorLine
      ? innerErrorLine.replace(/^Error:\s*/i, '')
      : '';

  // Build a clear human-readable reason dynamically from whatever error occurred
  let reason = firstLine.replace(/^Error:\s*/i, '');
  if (innerErrorLine) {
    reason += ` — ${innerErrorLine.replace(/^Error:\s*/i, '')}`;
  } else if (/Timeout\s+\d+ms\s+exceeded/i.test(firstLine)) {
    const waitingLine = lines.find((l) => /^-\s*waiting for/i.test(l));
    if (waitingLine) {
      reason += ` (${waitingLine.replace(/^-\s*/, '')})`;
    }
  }
  if (timeoutLine && !reason.includes(timeoutLine)) {
    reason += ` (${timeoutLine})`;
  }

  return {
    reason,
    expected,
    actual,
    locator: locatorLine ? locatorLine.replace(/^Locator:\s*/i, '') : ''
  };
}

function extractScreenshot(el, steps) {
  for (const hook of el.after || []) {
    const img = (hook.embeddings || []).find((e) => e.mime_type === 'image/png');
    if (img?.data) return `data:image/png;base64,${img.data}`;
  }
  for (const step of steps) {
    const img = (step.embeddings || []).find((e) => e.mime_type === 'image/png');
    if (img?.data) return `data:image/png;base64,${img.data}`;
  }
  return '';
}

function buildExtentHtml(meta, scenarios, stats) {
  const { projectName, suiteName, generatedAt, browser, environment } = meta;
  const { total, passed, failed, skipped, passRate, totalDurationFormatted } = stats;

  const passPct = total ? (passed / total) * 100 : 0;
  const failPct = total ? (failed / total) * 100 : 0;
  const skipPct = total ? (skipped / total) * 100 : 0;
  const circumference = 2 * Math.PI * 52;
  const passArc = (passPct / 100) * circumference;
  const failArc = (failPct / 100) * circumference;
  const skipArc = (skipPct / 100) * circumference;

  const sidebarItems = scenarios.map((s, idx) => `
    <a class="nav-item status-${s.status.toLowerCase()}" href="#tc-${idx}" data-status="${s.status.toLowerCase()}" data-search="${escapeHtml((s.name + ' ' + s.feature + ' ' + s.tags).toLowerCase())}">
      <span class="dot ${s.status.toLowerCase()}"></span>
      <span class="nav-title">${escapeHtml(s.name)}</span>
      <span class="nav-dur">${escapeHtml(formatDuration(s.durationMs))}</span>
    </a>
  `).join('');

  const scenarioCards = scenarios.map((s, idx) => {
    const statusLower = s.status.toLowerCase();
    const stepsRows = s.stepsList.map((st) => `
      <tr class="step-${st.status}">
        <td><span class="kw">${escapeHtml(st.keyword)}</span>${escapeHtml(st.name)}</td>
        <td><span class="badge ${st.status}">${st.status.toUpperCase()}</span></td>
        <td class="dur-cell">${escapeHtml(formatDuration(st.durationMs))}</td>
      </tr>
    `).join('');

    const failureBlock = s.status === 'FAILED' ? `
      <div class="failure-box">
        <div class="failure-row"><strong>Failed Step:</strong> ${escapeHtml(s.failedStep)}</div>
        <div class="failure-row"><strong>Reason:</strong> ${escapeHtml(s.details?.reason || 'See error details below')}</div>
        ${s.details?.expected ? `<div class="failure-row"><strong>Expected:</strong> ${escapeHtml(s.details.expected)} &nbsp;|&nbsp; <strong>Actual:</strong> ${escapeHtml(s.details.actual || 'N/A')}</div>` : ''}
        ${s.details?.locator ? `<div class="failure-row"><strong>Locator:</strong> <code>${escapeHtml(s.details.locator)}</code></div>` : ''}
        <details class="stack-details">
          <summary>View Full Error & Stack Trace</summary>
          <pre>${escapeHtml(s.errorMessage)}</pre>
        </details>
        ${s.screenshotSrc ? `
          <div class="screenshot-wrap">
            <div class="screenshot-label">Failure Screenshot (click to enlarge):</div>
            <img src="${s.screenshotSrc}" alt="Failure Screenshot for ${escapeHtml(s.name)}" onclick="openLightbox(this.src)" />
          </div>
        ` : ''}
      </div>
    ` : '';

    return `
      <article class="tc-card status-${statusLower}" id="tc-${idx}" data-status="${statusLower}" data-search="${escapeHtml((s.name + ' ' + s.feature + ' ' + s.tags + ' ' + s.description).toLowerCase())}">
        <div class="tc-header">
          <div>
            <span class="badge ${statusLower}">${s.status}</span>
            <h3 class="tc-title">${escapeHtml(s.name)}</h3>
            <div class="tc-meta">
              <span><strong>Feature:</strong> ${escapeHtml(s.feature)}</span>
              <span><strong>Duration:</strong> ${escapeHtml(formatDuration(s.durationMs))}</span>
              ${s.tags ? `<span><code>${escapeHtml(s.tags)}</code></span>` : ''}
            </div>
            ${s.description ? `<p class="tc-desc">${escapeHtml(s.description)}</p>` : ''}
          </div>
        </div>
        ${failureBlock}
        <details class="steps-details" ${s.status === 'FAILED' ? 'open' : ''}>
          <summary>Execution Steps (${s.stepsList.length})</summary>
          <table class="steps-table">
            <thead><tr><th>Step</th><th>Status</th><th>Duration</th></tr></thead>
            <tbody>${stepsRows}</tbody>
          </table>
        </details>
      </article>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(projectName)} - Extent Automation Report</title>
  <style>
    :root {
      --bg: #f1f5f9; --surface: #ffffff; --border: #e2e8f0; --text: #0f172a; --muted: #64748b;
      --pass: #16a34a; --pass-bg: #dcfce7; --fail: #dc2626; --fail-bg: #fee2e2;
      --skip: #d97706; --skip-bg: #fef3c7; --accent: #0f766e;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Segoe UI', Arial, sans-serif; background: var(--bg); color: var(--text); }
    header { background: linear-gradient(135deg, #0f172a, #1e293b); color: #fff; padding: 20px 28px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    header h1 { margin: 0; font-size: 22px; }
    .suite-sub { color: #cbd5e1; font-size: 13px; margin-top: 4px; }
    .env-pills { display: flex; gap: 8px; flex-wrap: wrap; }
    .pill { background: rgba(255,255,255,0.12); padding: 5px 11px; border-radius: 999px; font-size: 12px; color: #f8fafc; }
    .layout { display: grid; grid-template-columns: 300px 1fr; min-height: calc(100vh - 82px); }
    aside { background: var(--surface); border-right: 1px solid var(--border); padding: 16px; position: sticky; top: 0; height: 100vh; overflow-y: auto; }
    .search-box { width: 100%; padding: 8px 10px; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 10px; font-size: 13px; }
    .filter-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-bottom: 14px; }
    .filter-btn { padding: 6px 8px; border: 1px solid var(--border); background: #fff; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 600; }
    .filter-btn.active { background: #0f172a; color: #fff; border-color: #0f172a; }
    .nav-list { display: flex; flex-direction: column; gap: 6px; }
    .nav-item { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 6px; text-decoration: none; color: var(--text); font-size: 12px; border: 1px solid transparent; }
    .nav-item:hover { background: #f8fafc; border-color: var(--border); }
    .nav-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .nav-dur { color: var(--muted); font-size: 11px; }
    .dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
    .dot.passed { background: var(--pass); } .dot.failed { background: var(--fail); } .dot.skipped { background: var(--skip); }
    main { padding: 24px; max-width: 1180px; width: 100%; }
    .dashboard { display: grid; grid-template-columns: 1fr 260px; gap: 18px; margin-bottom: 24px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 12px; }
    .card { background: var(--surface); padding: 16px; border-radius: 10px; border: 1px solid var(--border); }
    .card .label { font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.4px; }
    .card .num { font-size: 26px; font-weight: 700; margin-top: 6px; }
    .card.pass .num { color: var(--pass); } .card.fail .num { color: var(--fail); } .card.skip .num { color: var(--skip); }
    .chart-card { background: var(--surface); padding: 16px; border-radius: 10px; border: 1px solid var(--border); display: flex; flex-direction: column; align-items: center; justify-content: center; }
    .chart-legend { display: flex; gap: 10px; font-size: 12px; margin-top: 8px; }
    .tc-card { background: var(--surface); border: 1px solid var(--border); border-left: 5px solid var(--pass); border-radius: 8px; padding: 16px 18px; margin-bottom: 14px; }
    .tc-card.status-failed { border-left-color: var(--fail); }
    .tc-card.status-skipped { border-left-color: var(--skip); }
    .tc-title { margin: 8px 0 4px; font-size: 17px; }
    .tc-meta { display: flex; flex-wrap: wrap; gap: 14px; font-size: 13px; color: var(--muted); }
    .tc-desc { margin: 8px 0 0; font-size: 13px; color: #334155; }
    .badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .badge.passed { background: var(--pass-bg); color: #166534; }
    .badge.failed { background: var(--fail-bg); color: #991b1b; }
    .badge.skipped, .badge.pending, .badge.undefined { background: var(--skip-bg); color: #92400e; }
    .failure-box { background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 12px 14px; margin-top: 12px; font-size: 13px; }
    .failure-row { margin-bottom: 6px; }
    .stack-details summary, .steps-details summary { cursor: pointer; font-weight: 600; font-size: 13px; color: #334155; margin-top: 8px; }
    .stack-details pre { background: #fff; border: 1px solid #e2e8f0; padding: 10px; border-radius: 6px; overflow-x: auto; font-size: 12px; }
    .screenshot-wrap { margin-top: 10px; }
    .screenshot-label { font-size: 12px; font-weight: 600; margin-bottom: 6px; color: #7f1d1d; }
    .screenshot-wrap img { max-width: 460px; width: 100%; border: 1px solid #cbd5e1; border-radius: 6px; cursor: zoom-in; }
    .steps-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    .steps-table th, .steps-table td { padding: 7px 10px; border-bottom: 1px solid var(--border); text-align: left; }
    .steps-table th { background: #f8fafc; }
    .kw { font-weight: 700; color: var(--accent); }
    .dur-cell { color: var(--muted); white-space: nowrap; }
    .lightbox { display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.85); align-items: center; justify-content: center; z-index: 9999; padding: 24px; }
    .lightbox.open { display: flex; }
    .lightbox img { max-width: 95vw; max-height: 92vh; border-radius: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.4); }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } aside { position: static; height: auto; } .dashboard { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${escapeHtml(projectName)} — Extent Report</h1>
      <div class="suite-sub">Suite: ${escapeHtml(suiteName)}</div>
    </div>
    <div class="env-pills">
      <span class="pill">Browser: ${escapeHtml(browser)}</span>
      <span class="pill">OS: ${escapeHtml(environment.platform)}</span>
      <span class="pill">Node: ${escapeHtml(environment.nodeVersion)}</span>
      <span class="pill">Executed: ${escapeHtml(generatedAt)}</span>
    </div>
  </header>

  <div class="layout">
    <aside>
      <input type="text" class="search-box" id="searchInput" placeholder="Search test cases, features, tags..." oninput="applyFilters()" />
      <div class="filter-row">
        <button class="filter-btn active" onclick="setStatusFilter('all', this)">All (${total})</button>
        <button class="filter-btn" onclick="setStatusFilter('passed', this)">Passed (${passed})</button>
        <button class="filter-btn" onclick="setStatusFilter('failed', this)">Failed (${failed})</button>
        <button class="filter-btn" onclick="setStatusFilter('skipped', this)">Skipped (${skipped})</button>
      </div>
      <div class="nav-list">${sidebarItems}</div>
    </aside>

    <main>
      <section class="dashboard">
        <div class="cards">
          <div class="card"><div class="label">Total Cases</div><div class="num">${total}</div></div>
          <div class="card pass"><div class="label">Passed</div><div class="num">${passed}</div></div>
          <div class="card fail"><div class="label">Failed</div><div class="num">${failed}</div></div>
          <div class="card skip"><div class="label">Skipped</div><div class="num">${skipped}</div></div>
          <div class="card"><div class="label">Pass Rate</div><div class="num">${passRate}%</div></div>
          <div class="card"><div class="label">Total Duration</div><div class="num">${escapeHtml(totalDurationFormatted)}</div></div>
        </div>
        <div class="chart-card">
          <svg width="136" height="136" viewBox="0 0 136 136">
            <circle cx="68" cy="68" r="52" fill="none" stroke="#e2e8f0" stroke-width="16"></circle>
            <circle cx="68" cy="68" r="52" fill="none" stroke="#16a34a" stroke-width="16" stroke-dasharray="${passArc} ${circumference}" transform="rotate(-90 68 68)"></circle>
            <circle cx="68" cy="68" r="52" fill="none" stroke="#dc2626" stroke-width="16" stroke-dasharray="${failArc} ${circumference}" stroke-dashoffset="-${passArc}" transform="rotate(-90 68 68)"></circle>
            <circle cx="68" cy="68" r="52" fill="none" stroke="#d97706" stroke-width="16" stroke-dasharray="${skipArc} ${circumference}" stroke-dashoffset="-${passArc + failArc}" transform="rotate(-90 68 68)"></circle>
            <text x="68" y="73" text-anchor="middle" font-size="18" font-weight="700" fill="#0f172a">${passRate}%</text>
          </svg>
          <div class="chart-legend">
            <span style="color:#16a34a;">● Pass ${passed}</span>
            <span style="color:#dc2626;">● Fail ${failed}</span>
            <span style="color:#d97706;">● Skip ${skipped}</span>
          </div>
        </div>
      </section>

      <section id="scenariosContainer">
        ${scenarioCards}
      </section>
    </main>
  </div>

  <div class="lightbox" id="lightbox" onclick="this.classList.remove('open')">
    <img id="lightboxImg" src="" alt="Full Size Screenshot" />
  </div>

  <script>
    let activeStatus = 'all';
    function setStatusFilter(status, btn) {
      activeStatus = status;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyFilters();
    }
    function applyFilters() {
      const q = document.getElementById('searchInput').value.trim().toLowerCase();
      document.querySelectorAll('.tc-card, .nav-item').forEach(el => {
        const statusMatch = activeStatus === 'all' || el.dataset.status === activeStatus;
        const textMatch = !q || el.dataset.search.includes(q);
        el.style.display = (statusMatch && textMatch) ? '' : 'none';
      });
    }
    function openLightbox(src) {
      document.getElementById('lightboxImg').src = src;
      document.getElementById('lightbox').classList.add('open');
    }
  </script>
</body>
</html>`;
}

function parseCucumberJson(rawJson, jsonPath) {
  try {
    return JSON.parse(rawJson);
  } catch (err) {
    // Recover if a non-truncated overwrite or OneDrive lock left trailing bytes after the root JSON array
    if (rawJson.startsWith('[')) {
      let depth = 0;
      let inString = false;
      let escaped = false;
      for (let i = 0; i < rawJson.length; i++) {
        const ch = rawJson[i];
        if (escaped) {
          escaped = false;
          continue;
        }
        if (ch === '\\' && inString) {
          escaped = true;
          continue;
        }
        if (ch === '"') {
          inString = !inString;
          continue;
        }
        if (!inString) {
          if (ch === '[') depth++;
          else if (ch === ']') {
            depth--;
            if (depth === 0) {
              const recovered = rawJson.slice(0, i + 1);
              console.warn(`Recovered valid Cucumber JSON from trailing bytes in ${jsonPath}`);
              return JSON.parse(recovered);
            }
          }
        }
      }
    }
    throw err;
  }
}

function generateCustomReport(options = {}) {
  const jsonPath = options.jsonPath || DEFAULT_JSON_PATH;
  const browser = options.browser || process.env.BROWSER || 'chromium';
  const projectName = options.projectName || 'NoBroker QA Sprint';
  const suiteName = options.suiteName || process.env.SUITE_NAME || 'NoBroker Playwright + Cucumber BDD Suite';

  if (!fs.existsSync(jsonPath)) {
    console.error(`JSON report not found at: ${jsonPath}. Run Cucumber tests first.`);
    process.exit(1);
  }

  const rawJson = fs.readFileSync(jsonPath, 'utf8').trim();
  if (!rawJson) {
    console.error(`JSON report is empty at: ${jsonPath}. Run Cucumber tests to completion first.`);
    process.exit(1);
  }
  const features = parseCucumberJson(rawJson, jsonPath);
  const scenarios = [];

  for (const feature of features) {
    for (const el of feature.elements || []) {
      if (el.type === 'background') continue;
      const allSteps = el.steps || [];
      const visibleSteps = allSteps.filter((s) => !s.hidden);
      const failedStep = allSteps.find((s) => s.result?.status === 'failed');
      const hasSkippedOrPending = visibleSteps.some((s) =>
        ['skipped', 'pending', 'undefined'].includes(s.result?.status)
      );
      const hasPassedVisible = visibleSteps.some((s) => s.result?.status === 'passed');

      let status = 'PASSED';
      if (failedStep) {
        status = 'FAILED';
      } else if (hasSkippedOrPending && !hasPassedVisible) {
        status = 'SKIPPED';
      } else if (hasSkippedOrPending) {
        status = 'SKIPPED';
      }

      const durationMs = Math.round(
        allSteps.reduce((sum, s) => sum + (s.result?.duration || 0), 0) / 1e6
      );
      const tags = (el.tags || []).map((t) => t.name).join(' ');
      const screenshotSrc = extractScreenshot(el, allSteps);
      const rawError = failedStep?.result?.error_message || '';
      const details = failedStep ? parseFailureDetails(rawError) : null;

      const stepsList = visibleSteps.map((s) => ({
        keyword: s.keyword || '',
        name: s.name || '',
        status: s.result?.status || 'skipped',
        durationMs: Math.round((s.result?.duration || 0) / 1e6)
      }));

      const description =
        (el.description && el.description.trim()) ||
        (feature.description && feature.description.trim()) ||
        visibleSteps.map((s) => `${s.keyword || ''}${s.name || ''}`.trim()).join(' → ');

      scenarios.push({
        feature: feature.name,
        name: el.name,
        description,
        tags,
        status,
        durationMs,
        stepsList,
        failedStep: failedStep ? `${failedStep.keyword}${failedStep.name}` : '',
        errorMessage: rawError,
        details,
        screenshotSrc
      });
    }
  }

  const total = scenarios.length;
  const passed = scenarios.filter((s) => s.status === 'PASSED').length;
  const failedList = scenarios.filter((s) => s.status === 'FAILED');
  const failed = failedList.length;
  const skipped = scenarios.filter((s) => s.status === 'SKIPPED').length;
  const passRate = total ? Math.round((passed / total) * 100) : 0;
  const totalDurationMs = scenarios.reduce((sum, s) => sum + s.durationMs, 0);
  const totalDurationFormatted = formatDuration(totalDurationMs);
  const now = new Date();
  const generatedAt = now.toLocaleString();

  // 1. Write Timestamped + Latest Extent-Style HTML Report inside reports/extent-report/
  fs.mkdirSync(EXTENT_DIR, { recursive: true });
  const timestamp = getTimestampSlug(now);
  const extentFileName = `extent-report-${timestamp}-${browser}.html`;
  const extentOutPath = path.join(EXTENT_DIR, extentFileName);
  const extentLatestPath = path.join(EXTENT_DIR, 'latest-extent-report.html');

  const extentHtml = buildExtentHtml(
    {
      projectName,
      suiteName,
      generatedAt,
      browser,
      environment: {
        platform: `${os.type()} ${os.release()}`,
        nodeVersion: process.version
      }
    },
    scenarios,
    { total, passed, failed, skipped, passRate, totalDurationFormatted }
  );
  fs.writeFileSync(extentOutPath, extentHtml, 'utf8');
  fs.writeFileSync(extentLatestPath, extentHtml, 'utf8');

  // 2. Write Legacy Custom Report & Failed-Only Report for backward compatibility
  const outPath = path.join(REPORTS_DIR, 'custom-report.html');
  const failedOutPath = path.join(REPORTS_DIR, 'failed-report.html');

  const failedHtml = failed === 0
    ? '<p class="empty-ok">All test cases passed! No failures to report.</p>'
    : failedList.map((s) => `
      <div class="fail-card">
        <h3>${escapeHtml(s.name)}</h3>
        <p><strong>Feature:</strong> ${escapeHtml(s.feature)} &nbsp;|&nbsp; <strong>Failed Step:</strong> ${escapeHtml(s.failedStep)}</p>
        <p><strong>Reason:</strong> ${escapeHtml(s.details?.reason || 'See error details below')}</p>
        ${s.details?.expected ? `<p><strong>Expected:</strong> ${escapeHtml(s.details.expected)}${s.details?.actual ? ` &nbsp;|&nbsp; <strong>Actual:</strong> ${escapeHtml(s.details.actual)}` : ''}</p>` : ''}
        ${s.details?.locator ? `<p><strong>Locator:</strong> <code>${escapeHtml(s.details.locator)}</code></p>` : ''}
        <details><summary>Error Details & Stack Trace</summary><pre>${escapeHtml(s.errorMessage)}</pre></details>
        ${s.screenshotSrc ? `<img src="${s.screenshotSrc}" alt="Failure Screenshot" />` : ''}
      </div>
    `).join('');

  const rowsHtml = scenarios.map((s) => `
    <tr class="row-${s.status.toLowerCase()}">
      <td>${escapeHtml(s.feature)}</td>
      <td>${escapeHtml(s.name)}</td>
      <td><code>${escapeHtml(s.tags)}</code></td>
      <td><span class="badge ${s.status.toLowerCase()}">${s.status}</span></td>
      <td>${escapeHtml(formatDuration(s.durationMs))}</td>
    </tr>
  `).join('');

  const customHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(projectName)} - Custom QA Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; background: #f8fafc; color: #1e293b; }
    h1 { margin-bottom: 4px; }
    .meta { color: #64748b; margin-bottom: 20px; font-size: 14px; }
    .cards { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .card { background: #fff; padding: 16px 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); min-width: 120px; }
    .card .num { font-size: 28px; font-weight: bold; }
    .card.pass .num { color: #16a34a; }
    .card.fail .num { color: #dc2626; }
    .card.skip .num { color: #d97706; }
    .fail-card { background: #fef2f2; border-left: 4px solid #dc2626; padding: 16px; border-radius: 6px; margin-bottom: 16px; }
    .fail-card pre { background: #fff; padding: 10px; overflow-x: auto; border-radius: 4px; font-size: 12px; }
    .fail-card img { max-width: 100%; border: 1px solid #cbd5e1; margin-top: 10px; border-radius: 4px; }
    .empty-ok { background: #dcfce7; color: #166534; padding: 12px 16px; border-radius: 6px; font-weight: bold; }
    .filters button { padding: 6px 14px; margin-right: 8px; cursor: pointer; border: 1px solid #cbd5e1; border-radius: 4px; background: #fff; }
    table { width: 100%; border-collapse: collapse; background: #fff; margin-top: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    th, td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: left; font-size: 14px; }
    th { background: #f1f5f9; }
    .badge { padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
    .badge.passed { background: #dcfce7; color: #166534; }
    .badge.failed { background: #fee2e2; color: #991b1b; }
    .badge.skipped { background: #fef3c7; color: #92400e; }
  </style>
</head>
<body>
  <h1>NoBroker - Custom Test Report</h1>
  <div class="meta">Project: ${escapeHtml(projectName)} | Suite: ${escapeHtml(suiteName)} | Browser: ${escapeHtml(browser)} | Duration: ${escapeHtml(totalDurationFormatted)} | Generated: ${escapeHtml(generatedAt)}</div>
  <div class="cards">
    <div class="card"><div>Total</div><div class="num">${total}</div></div>
    <div class="card pass"><div>Passed</div><div class="num">${passed}</div></div>
    <div class="card fail"><div>Failed</div><div class="num">${failed}</div></div>
    <div class="card skip"><div>Skipped</div><div class="num">${skipped}</div></div>
    <div class="card"><div>Pass Rate</div><div class="num">${passRate}%</div></div>
  </div>
  <h2>Failed Test Cases (${failed})</h2>
  ${failedHtml}
  <h2>All Scenarios</h2>
  <div class="filters">
    <button onclick="filterRows('all')">All (${total})</button>
    <button onclick="filterRows('failed')">Failed Only (${failed})</button>
    <button onclick="filterRows('passed')">Passed Only (${passed})</button>
    <button onclick="filterRows('skipped')">Skipped Only (${skipped})</button>
  </div>
  <table>
    <thead><tr><th>Feature</th><th>Scenario</th><th>Tags</th><th>Status</th><th>Duration</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <script>
    function filterRows(type) {
      document.querySelectorAll('tbody tr').forEach(tr => {
        tr.style.display = (type === 'all' || tr.classList.contains('row-' + type)) ? '' : 'none';
      });
    }
  </script>
</body>
</html>`;

  const failedOnlyHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>NoBroker - Failed Test Case Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; background: #f8fafc; color: #1e293b; }
    .meta { color: #64748b; margin-bottom: 20px; font-size: 14px; }
    .fail-card { background: #fef2f2; border-left: 4px solid #dc2626; padding: 16px; border-radius: 6px; margin-bottom: 16px; }
    .fail-card pre { background: #fff; padding: 10px; overflow-x: auto; border-radius: 4px; font-size: 12px; }
    .fail-card img { max-width: 100%; border: 1px solid #cbd5e1; margin-top: 10px; border-radius: 4px; }
    .empty-ok { background: #dcfce7; color: #166534; padding: 14px 18px; border-radius: 6px; font-weight: bold; }
  </style>
</head>
<body>
  <h1>NoBroker - Failed Test Case</h1>
  <div class="meta">Browser: ${escapeHtml(browser)} | Total Run: ${total} | Failed: ${failed} | Skipped: ${skipped} | Duration: ${escapeHtml(totalDurationFormatted)} | Generated: ${escapeHtml(generatedAt)}</div>
  ${failedHtml}
</body>
</html>`;

  fs.writeFileSync(outPath, customHtml, 'utf8');
  fs.writeFileSync(failedOutPath, failedOnlyHtml, 'utf8');

  console.log(`Extent report generated: ${extentOutPath}`);
  console.log(`Latest Extent report: ${extentLatestPath}`);
  console.log(`Custom report generated: ${outPath} (Total: ${total}, Passed: ${passed}, Failed: ${failed}, Skipped: ${skipped})`);
  console.log(`Failed-only report generated: ${failedOutPath} (Failed: ${failed})`);

  return { extentOutPath, extentLatestPath, outPath, failedOutPath, total, passed, failed, skipped };
}

if (require.main === module) {
  generateCustomReport();
}

module.exports = { generateCustomReport, parseCucumberJson, parseFailureDetails, formatDuration };
