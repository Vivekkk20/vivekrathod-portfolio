import { ALERT_LABELS, PORTFOLIO_REPO, REPO_OWNER } from './config.mjs';
import { redactSecrets, safeFetch } from './utils.mjs';

export function fingerprintFinding(finding) {
  return `sentinel:${finding.severity}:${finding.id}`;
}

export async function processAlerts({
  findings = [],
  dryRun = true,
  token = process.env.GITHUB_TOKEN,
  repo = process.env.GITHUB_REPOSITORY || `${REPO_OWNER}/${PORTFOLIO_REPO}`,
  fetchImpl = fetch,
} = {}) {
  const criticals = findings.filter((f) => f.severity === 'critical');
  const summary = {
    criticalCount: criticals.length,
    warningCount: findings.filter((f) => f.severity === 'warning').length,
    actions: [],
  };

  if (dryRun) {
    summary.actions.push({ type: 'dry_run_skip', criticalCount: criticals.length });
    return summary;
  }
  if (!token) {
    summary.actions.push({ type: 'no_token_skip' });
    return summary;
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'seo-sentinel/1.0',
  };

  // List currently open sentinel issues for deduplication & recovery closing
  const listRes = await safeFetch(
    `https://api.github.com/repos/${repo}/issues?state=open&labels=seo-sentinel-alert&per_page=30`,
    { headers },
    { fetchImpl }
  );
  const openIssues = listRes.ok ? await listRes.json() : [];
  const activeFingerprints = new Set(criticals.map(fingerprintFinding));

  // Open new issue only if no matching fingerprint is already open
  for (const finding of criticals) {
    const fp = fingerprintFinding(finding);
    const existing = openIssues.find((iss) => String(iss.body || '').includes(`<!-- ${fp} -->`));
    if (existing) {
      summary.actions.push({ type: 'deduplicated', fingerprint: fp, issueNumber: existing.number });
      continue;
    }

    const createRes = await safeFetch(
      `https://api.github.com/repos/${repo}/issues`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: `[SEO Sentinel] ${finding.title}`,
          labels: ALERT_LABELS,
          body: redactSecrets(
            `<!-- ${fp} -->\n` +
              `**Severity:** \`${finding.severity.toUpperCase()}\`\n` +
              `**Details:** ${finding.detail}\n` +
              `**Recommended Action:** ${finding.recommendation}\n\n` +
              `_Automatically opened by SEO Sentinel. Will close automatically once resolved._`
          ),
        }),
      },
      { fetchImpl }
    );
    summary.actions.push({
      type: createRes.ok ? 'opened' : 'open_failed',
      fingerprint: fp,
      status: createRes.status,
    });
  }

  // Recovery detection: close previously open sentinel issues whose fingerprint cleared
  for (const iss of openIssues) {
    const match = String(iss.body || '').match(/<!--\s*(sentinel:[^\s]+)\s*-->/);
    if (!match) continue;
    const fp = match[1];
    if (!activeFingerprints.has(fp)) {
      await safeFetch(
        `https://api.github.com/repos/${repo}/issues/${iss.number}/comments`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            body: `✅ **Recovered:** \`${fp}\` is no longer active in the latest SEO Sentinel run. Closing automatically.`,
          }),
        },
        { fetchImpl }
      );
      await safeFetch(
        `https://api.github.com/repos/${repo}/issues/${iss.number}`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ state: 'closed' }),
        },
        { fetchImpl }
      );
      summary.actions.push({ type: 'recovered_closed', fingerprint: fp, issueNumber: iss.number });
    }
  }

  return summary;
}
