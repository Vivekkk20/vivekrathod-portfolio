import { PORTFOLIO_REPO, PROFILE_REPO, REPO_OWNER, SITE_URL } from './config.mjs';
import { redactSecrets, safeFetch } from './utils.mjs';

async function fetchLatestRun(owner, repo, workflowFile, token, fetchImpl) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'seo-sentinel/1.0',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await safeFetch(
    `https://api.github.com/repos/${owner}/${repo}/actions/workflows/${workflowFile}/runs?per_page=5`,
    { headers },
    { fetchImpl }
  );
  if (!res.ok) {
    return { workflowFile, status: 'unavailable', httpStatus: res.status, runs: [] };
  }
  const json = await res.json();
  const runs = Array.isArray(json.workflow_runs) ? json.workflow_runs : [];
  const latest = runs[0] || null;
  const lastSuccess = runs.find((r) => r.conclusion === 'success') || null;
  let consecutiveFailures = 0;
  for (const r of runs) {
    if (r.conclusion === 'failure') consecutiveFailures++;
    else if (r.conclusion === 'success') break;
  }
  return {
    workflowFile,
    status: latest?.conclusion || latest?.status || 'no_runs',
    latestRunId: latest?.id || null,
    latestCreatedAt: latest?.created_at || null,
    lastSuccessAt: lastSuccess?.created_at || null,
    consecutiveFailures,
  };
}

export async function runGithubHealthAudit({
  token = process.env.GITHUB_TOKEN,
  fetchImpl = fetch,
} = {}) {
  const findings = [];
  const workflows = [];

  try {
    const syncRun = await fetchLatestRun(
      REPO_OWNER,
      PORTFOLIO_REPO,
      'sync-profile-readme.yml',
      token,
      fetchImpl
    );
    workflows.push({ repo: `${REPO_OWNER}/${PORTFOLIO_REPO}`, ...syncRun });
    if (syncRun.consecutiveFailures >= 2) {
      findings.push({
        id: 'gh-workflow-sync-failing',
        severity: 'critical',
        title: 'Sync GitHub Profile README workflow failing repeatedly',
        detail: `${syncRun.consecutiveFailures} consecutive failures on ${syncRun.workflowFile}.`,
        recommendation: 'Inspect GitHub Actions logs for sync-profile-readme.yml.',
      });
    }

    const snakeRun = await fetchLatestRun(
      REPO_OWNER,
      PROFILE_REPO,
      'snake.yml',
      token,
      fetchImpl
    );
    workflows.push({ repo: `${REPO_OWNER}/${PROFILE_REPO}`, ...snakeRun });
    if (snakeRun.consecutiveFailures >= 2) {
      findings.push({
        id: 'gh-workflow-snake-failing',
        severity: 'warning',
        title: 'Generate Contribution Snake workflow failing repeatedly',
        detail: `${snakeRun.consecutiveFailures} consecutive failures on ${REPO_OWNER}/${PROFILE_REPO}:${snakeRun.workflowFile}.`,
        recommendation: 'Inspect GitHub Actions logs for snake.yml in Vivekkk20/Vivekkk20.',
      });
    }

    // Check profile repo accessibility & README backlink
    const readmeRes = await safeFetch(
      `https://raw.githubusercontent.com/${REPO_OWNER}/${PROFILE_REPO}/main/README.md`,
      {},
      { fetchImpl }
    );
    const readmeText = readmeRes.ok ? await readmeRes.text() : '';
    const hasPortfolioBacklink = readmeRes.ok && readmeText.includes(SITE_URL);

    // Check animated ASCII portrait asset
    const asciiRes = await safeFetch(
      `https://raw.githubusercontent.com/${REPO_OWNER}/${PROFILE_REPO}/main/assets/ascii-portrait.gif`,
      { method: 'HEAD' },
      { fetchImpl }
    );
    const asciiOk = asciiRes.status === 200;

    if (!hasPortfolioBacklink && readmeRes.ok) {
      findings.push({
        id: 'gh-profile-backlink-missing',
        severity: 'warning',
        title: 'Official portfolio backlink missing in GitHub profile README',
        detail: `${SITE_URL} was not found in ${REPO_OWNER}/${PROFILE_REPO}/README.md.`,
        recommendation: 'Verify README synchronization output.',
      });
    }

    return {
      module: 'githubHealth',
      status: findings.some((f) => f.severity === 'critical') ? 'degraded' : 'ok',
      dataAvailable: true,
      workflows,
      profileReadmeAccessible: readmeRes.ok,
      hasPortfolioBacklink,
      asciiPortraitOk: asciiOk,
      findings,
    };
  } catch (err) {
    return {
      module: 'githubHealth',
      status: 'error',
      dataAvailable: false,
      error: redactSecrets(err.message),
      workflows,
      findings,
    };
  }
}
