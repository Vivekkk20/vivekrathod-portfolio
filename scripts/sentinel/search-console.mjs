import crypto from 'node:crypto';
import { PRIORITY_INSPECTION_URLS, SITE_URL } from './config.mjs';
import { redactSecrets, safeFetch, shiftDays, todayIsoDate } from './utils.mjs';

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGoogleAccessToken(serviceAccount, fetchImpl = fetch) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const sig = signer
    .sign(serviceAccount.private_key, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  const assertion = `${unsigned}.${sig}`;

  const tokenRes = await safeFetch(
    'https://oauth2.googleapis.com/token',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
    },
    { fetchImpl }
  );

  if (!tokenRes.ok) {
    throw new Error(`OAuth token exchange failed with HTTP ${tokenRes.status}`);
  }
  const tokenJson = await tokenRes.json();
  return tokenJson.access_token;
}

async function queryAnalytics(accessToken, propertyUrl, body, fetchImpl) {
  const encoded = encodeURIComponent(propertyUrl);
  const res = await safeFetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encoded}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
    { fetchImpl }
  );
  if (res.status === 429) {
    throw new Error('GSC API quota exhausted (HTTP 429)');
  }
  if (!res.ok) {
    throw new Error(`GSC Search Analytics failed with HTTP ${res.status}`);
  }
  return res.json();
}

async function inspectUrl(accessToken, propertyUrl, inspectionUrl, fetchImpl) {
  const res = await safeFetch(
    'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inspectionUrl,
        siteUrl: propertyUrl,
      }),
    },
    { fetchImpl }
  );
  if (res.status === 429) {
    throw new Error('GSC URL Inspection quota exhausted (HTTP 429)');
  }
  if (!res.ok) {
    throw new Error(`GSC URL Inspection failed for ${inspectionUrl} with HTTP ${res.status}`);
  }
  const data = await res.json();
  const idx = data?.inspectionResult?.indexStatusResult || {};
  return {
    url: inspectionUrl,
    isParameterized: inspectionUrl.includes('?'),
    verdict: idx.verdict || null,
    coverageState: idx.coverageState || null,
    robotsTxtState: idx.robotsTxtState || null,
    lastCrawlTime: idx.lastCrawlTime || null,
    userCanonical: idx.userCanonical || null,
    googleCanonical: idx.googleCanonical || null,
    sitemap: idx.sitemap || null,
  };
}

export async function runSearchConsoleAudit({
  serviceAccountJson = process.env.GSC_SERVICE_ACCOUNT_JSON,
  propertyUrl = `${SITE_URL}/`,
  fetchImpl = fetch,
  now = new Date(),
  runInspections = true,
} = {}) {
  const findings = [];
  if (!serviceAccountJson || !serviceAccountJson.trim()) {
    return {
      module: 'searchConsole',
      status: 'disabled',
      reason: 'GSC_SERVICE_ACCOUNT_JSON secret not configured (awaiting one-time GCP service account setup).',
      dataAvailable: false,
      note: 'Missing API data is recorded as unavailable, never zero.',
      findings,
    };
  }

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(serviceAccountJson);
    if (!serviceAccount.client_email || !serviceAccount.private_key) {
      throw new Error('Missing client_email or private_key in service account JSON');
    }
  } catch (err) {
    findings.push({
      id: 'gsc-auth-invalid',
      severity: 'warning',
      title: 'GSC service account credential invalid',
      detail: redactSecrets(err.message),
      recommendation: 'Rotate and re-save GSC_SERVICE_ACCOUNT_JSON in GitHub Actions secrets.',
    });
    return {
      module: 'searchConsole',
      status: 'auth_error',
      dataAvailable: false,
      findings,
    };
  }

  try {
    const accessToken = await getGoogleAccessToken(serviceAccount, fetchImpl);
    // Account for GSC's standard 2-3 day reporting delay
    const endDate = shiftDays(todayIsoDate(now), -2);
    const start7d = shiftDays(endDate, -6);
    const start28d = shiftDays(endDate, -27);

    const [totals7d, totals28d, queries28d, pages28d] = await Promise.all([
      queryAnalytics(accessToken, propertyUrl, { startDate: start7d, endDate }, fetchImpl),
      queryAnalytics(accessToken, propertyUrl, { startDate: start28d, endDate }, fetchImpl),
      queryAnalytics(
        accessToken,
        propertyUrl,
        { startDate: start28d, endDate, dimensions: ['query'], rowLimit: 25 },
        fetchImpl
      ),
      queryAnalytics(
        accessToken,
        propertyUrl,
        { startDate: start28d, endDate, dimensions: ['page'], rowLimit: 25 },
        fetchImpl
      ),
    ]);

    const t7 = totals7d.rows?.[0] || null;
    const t28 = totals28d.rows?.[0] || null;
    const exactRow = (queries28d.rows || []).find(
      (r) => String(r.keys?.[0] || '').toLowerCase() === 'vivek rathod'
    );

    const inspections = [];
    if (runInspections) {
      for (const u of PRIORITY_INSPECTION_URLS) {
        const res = await inspectUrl(accessToken, propertyUrl, u, fetchImpl);
        inspections.push(res);
        if (res.userCanonical && res.googleCanonical && res.userCanonical !== res.googleCanonical) {
          findings.push({
            id: `gsc-canonical-override-${u}`,
            severity: 'warning',
            title: `Google overrode declared canonical on ${u}`,
            detail: `Declared: ${res.userCanonical}; Google selected: ${res.googleCanonical}.`,
            recommendation: 'Consolidate internal links toward the declared canonical URL.',
          });
        }
      }
    }

    return {
      module: 'searchConsole',
      status: 'ok',
      dataAvailable: true,
      reportingWindow: { start7d, start28d, endDate, delayNote: 'GSC has a 2-3 day reporting lag.' },
      totals7d: t7
        ? {
            clicks: t7.clicks ?? null,
            impressions: t7.impressions ?? null,
            ctr: t7.ctr != null ? Number((t7.ctr * 100).toFixed(1)) : null,
            position: t7.position != null ? Number(t7.position.toFixed(1)) : null,
          }
        : null,
      totals28d: t28
        ? {
            clicks: t28.clicks ?? null,
            impressions: t28.impressions ?? null,
            ctr: t28.ctr != null ? Number((t28.ctr * 100).toFixed(1)) : null,
            position: t28.position != null ? Number(t28.position.toFixed(1)) : null,
          }
        : null,
      exactName28d: exactRow
        ? {
            clicks: exactRow.clicks ?? null,
            impressions: exactRow.impressions ?? null,
            ctr: exactRow.ctr != null ? Number((exactRow.ctr * 100).toFixed(1)) : null,
            position: exactRow.position != null ? Number(exactRow.position.toFixed(1)) : null,
          }
        : null,
      topQueries: (queries28d.rows || []).slice(0, 10),
      topPages: (pages28d.rows || []).slice(0, 10),
      inspections,
      inspectionsNote: 'URL Inspection API covers priority URLs only — not the full GSC indexing dashboard.',
      findings,
    };
  } catch (err) {
    const msg = redactSecrets(err.message);
    const isQuota = /429|quota/i.test(msg);
    findings.push({
      id: isQuota ? 'gsc-quota-exhausted' : 'gsc-api-error',
      severity: 'warning',
      title: isQuota ? 'GSC API quota exhausted' : 'GSC API request failed',
      detail: msg,
      recommendation: 'API error is not a website SEO failure. Check GCP quota or credentials.',
    });
    return {
      module: 'searchConsole',
      status: isQuota ? 'quota_exhausted' : 'error',
      dataAvailable: false,
      error: msg,
      findings,
    };
  }
}
