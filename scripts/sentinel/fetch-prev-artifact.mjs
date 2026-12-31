import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PORTFOLIO_REPO, REPO_OWNER } from './config.mjs';
import { redactSecrets, safeFetch } from './utils.mjs';

export async function fetchPreviousArtifactSnapshot({
  token = process.env.GITHUB_TOKEN,
  repo = process.env.GITHUB_REPOSITORY || `${REPO_OWNER}/${PORTFOLIO_REPO}`,
  outPath = path.resolve('seo-monitoring', 'previous.json'),
  fetchImpl = fetch,
} = {}) {
  if (!token) {
    return { status: 'skipped', reason: 'No GITHUB_TOKEN available.' };
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'seo-sentinel/1.0',
  };

  try {
    const listRes = await safeFetch(
      `https://api.github.com/repos/${repo}/actions/artifacts?per_page=20`,
      { headers },
      { fetchImpl }
    );
    if (!listRes.ok) {
      return { status: 'unavailable', httpStatus: listRes.status };
    }
    const data = await listRes.json();
    const candidates = (Array.isArray(data.artifacts) ? data.artifacts : [])
      .filter((a) => !a.expired && /^seo-sentinel-(daily|weekly)-/.test(a.name))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    if (!candidates.length) {
      return { status: 'none_found', reason: 'No previous sentinel artifact exists yet.' };
    }

    const latest = candidates[0];
    const zipRes = await safeFetch(latest.archive_download_url, { headers }, { fetchImpl });
    if (!zipRes.ok) {
      return { status: 'download_failed', httpStatus: zipRes.status, artifactName: latest.name };
    }

    const tmpZip = path.resolve('seo-monitoring', '.prev-artifact.zip');
    const tmpDir = path.resolve('seo-monitoring', '.prev-artifact');
    fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(tmpZip, Buffer.from(await zipRes.arrayBuffer()));

    execFileSync('unzip', ['-o', '-q', tmpZip, '-d', tmpDir]);
    const extractedLatest = path.join(tmpDir, 'latest.json');
    if (fs.existsSync(extractedLatest)) {
      fs.copyFileSync(extractedLatest, outPath);
    }

    fs.rmSync(tmpZip, { force: true });
    fs.rmSync(tmpDir, { recursive: true, force: true });

    return {
      status: fs.existsSync(outPath) ? 'ok' : 'missing_latest_json',
      artifactName: latest.name,
      createdAt: latest.created_at,
    };
  } catch (err) {
    return { status: 'error', error: redactSecrets(err.message) };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  fetchPreviousArtifactSnapshot().then((r) => console.log('[prev-artifact]', JSON.stringify(r)));
}
