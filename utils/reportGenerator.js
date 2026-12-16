// Custom HTML Report Generator (focuses on Failed Test Cases + Summary Dashboard)
const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, '..', 'reports', 'cucumber-report.json');
const outPath = path.join(__dirname, '..', 'reports', 'custom-report.html');
const failedOutPath = path.join(__dirname, '..', 'reports', 'failed-report.html');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

function generateCustomReport() {
  if (!fs.existsSync(jsonPath)) {
    console.error(`JSON report not found at: ${jsonPath}. Run Cucumber tests first.`);
    process.exit(1);
  }

  const rawJson = fs.readFileSync(jsonPath, 'utf8').trim();
  if (!rawJson) {
    console.error(`JSON report is empty at: ${jsonPath}. Run Cucumber tests to completion first.`);
    process.exit(1);
  }
  const features = JSON.parse(rawJson);
  const scenarios = [];

  for (const feature of features) {
    for (const el of feature.elements || []) {
      if (el.type === 'background') continue;
      const steps = el.steps || [];
      const failedStep = steps.find((s) => s.result?.status === 'failed');
      const status = failedStep ? 'FAILED' : 'PASSED';
      const durationMs = Math.round(
        steps.reduce((sum, s) => sum + (s.result?.duration || 0), 0) / 1e6
      );
      const tags = (el.tags || []).map((t) => t.name).join(' ');

      let screenshotSrc = '';
      for (const hook of el.after || []) {
        const img = (hook.embeddings || []).find((e) => e.mime_type === 'image/png');
        if (img?.data) {
          screenshotSrc = `data:image/png;base64,${img.data}`;
        }
      }
      if (!screenshotSrc) {
        for (const step of steps) {
          const img = (step.embeddings || []).find((e) => e.mime_type === 'image/png');
          if (img?.data) {
            screenshotSrc = `data:image/png;base64,${img.data}`;
          }
        }
      }

      const rawError = failedStep?.result?.error_message || '';
      const details = failedStep ? parseFailureDetails(rawError) : null;

      scenarios.push({
        feature: feature.name,
        name: el.name,
        tags,
        status,
        durationMs,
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
  const passRate = total ? Math.round((passed / total) * 100) : 0;
  const browser = process.env.BROWSER || 'chromium';

  const failedHtml = failed === 0
    ? '<p class="empty-ok">All test cases passed! No failures to report.</p>'
    : failedList.map((s) => `
      <div class="fail-card">
        <h3>${escapeHtml(s.name)}</h3>
        <p><strong>Feature:</strong> ${escapeHtml(s.feature)} &nbsp;|&nbsp; <strong>Failed Step:</strong> ${escapeHtml(s.failedStep)}</p>
        <p><strong>Reason:</strong> ${escapeHtml(s.details?.reason || 'See error details below')}</p>
        ${s.details?.expected ? `<p><strong>Expected:</strong> ${escapeHtml(s.details.expected)}${s.details?.actual ? ` &nbsp;|&nbsp; <strong>Actual:</strong> ${escapeHtml(s.details.actual)}` : ''}</p>` : ''}
        ${s.details?.locator ? `<p><strong>Locator:</strong> <code>${escapeHtml(s.details.locator)}</code></p>` : ''}
        <pre>${escapeHtml(s.errorMessage)}</pre>
        ${s.screenshotSrc ? `<img src="${s.screenshotSrc}" alt="Failure Screenshot" />` : ''}
      </div>
    `).join('');

  const rowsHtml = scenarios.map((s) => `
    <tr class="row-${s.status.toLowerCase()}">
      <td>${escapeHtml(s.feature)}</td>
      <td>${escapeHtml(s.name)}</td>
      <td><code>${escapeHtml(s.tags)}</code></td>
      <td><span class="badge ${s.status.toLowerCase()}">${s.status}</span></td>
      <td>${(s.durationMs / 1000).toFixed(1)}s</td>
    </tr>
  `).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>NoBroker - Custom QA Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 24px; background: #f8fafc; color: #1e293b; }
    h1 { margin-bottom: 4px; }
    .meta { color: #64748b; margin-bottom: 20px; font-size: 14px; }
    .cards { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .card { background: #fff; padding: 16px 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); min-width: 130px; }
    .card .num { font-size: 28px; font-weight: bold; }
    .card.pass .num { color: #16a34a; }
    .card.fail .num { color: #dc2626; }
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
  </style>
</head>
<body>
  <h1>NoBroker - Custom Test Report</h1>
  <div class="meta">Browser: ${escapeHtml(browser)} | Generated: ${new Date().toLocaleString()}</div>
  <div class="cards">
    <div class="card"><div>Total</div><div class="num">${total}</div></div>
    <div class="card pass"><div>Passed</div><div class="num">${passed}</div></div>
    <div class="card fail"><div>Failed</div><div class="num">${failed}</div></div>
    <div class="card"><div>Pass Rate</div><div class="num">${passRate}%</div></div>
  </div>

  <h2>Failed Test Cases (${failed})</h2>
  ${failedHtml}

  <h2>All Scenarios</h2>
  <div class="filters">
    <button onclick="filterRows('all')">All (${total})</button>
    <button onclick="filterRows('failed')">Failed Only (${failed})</button>
    <button onclick="filterRows('passed')">Passed Only (${passed})</button>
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

  fs.writeFileSync(outPath, html, 'utf8');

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
  <div class="meta">Browser: ${escapeHtml(browser)} | Total Run: ${total} | Failed: ${failed} | Generated: ${new Date().toLocaleString()}</div>
  ${failedHtml}
</body>
</html>`;

  fs.writeFileSync(failedOutPath, failedOnlyHtml, 'utf8');
  console.log(`Custom report generated: ${outPath} (Total: ${total}, Passed: ${passed}, Failed: ${failed})`);
  console.log(`Failed-only report generated: ${failedOutPath} (Failed: ${failed})`);
}

generateCustomReport();
