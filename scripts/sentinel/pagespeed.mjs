import { SITE_URL } from './config.mjs';
import { redactSecrets, safeFetch } from './utils.mjs';

async function fetchPsi(url, strategy, apiKey, fetchImpl) {
  const params = new URLSearchParams({ url, strategy, category: 'performance' });
  if (apiKey) params.set('key', apiKey.trim());
  const res = await safeFetch(
    `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`,
    {},
    { timeoutMs: 25000, retries: 1, fetchImpl }
  );
  if (res.status === 429) {
    throw new Error('PageSpeed Insights quota exhausted (HTTP 429)');
  }
  if (!res.ok) {
    throw new Error(`PSI failed for ${url} (${strategy}) with HTTP ${res.status}`);
  }
  const json = await res.json();
  const lr = json.lighthouseResult || {};
  const audits = lr.audits || {};
  return {
    url,
    strategy,
    dataType: 'lighthouse_lab',
    perfScore: lr.categories?.performance?.score != null
      ? Math.round(lr.categories.performance.score * 100)
      : null,
    fcpMs: audits['first-contentful-paint']?.numericValue != null
      ? Math.round(audits['first-contentful-paint'].numericValue)
      : null,
    lcpMs: audits['largest-contentful-paint']?.numericValue != null
      ? Math.round(audits['largest-contentful-paint'].numericValue)
      : null,
    tbtMs: audits['total-blocking-time']?.numericValue != null
      ? Math.round(audits['total-blocking-time'].numericValue)
      : null,
    cls: audits['cumulative-layout-shift']?.numericValue != null
      ? Number(audits['cumulative-layout-shift'].numericValue.toFixed(4))
      : null,
    fieldDataAvailable: Boolean(json.loadingExperience?.overall_category),
    fieldCategory: json.loadingExperience?.overall_category || null,
  };
}

export async function runPageSpeedAudit({
  apiKey = process.env.PAGESPEED_API_KEY,
  siteUrl = SITE_URL,
  fetchImpl = fetch,
  enabled = true,
  includeCertifications = false,
} = {}) {
  const findings = [];
  if (!enabled) {
    return {
      module: 'pagespeed',
      status: 'skipped',
      reason: 'Skipped on this schedule to conserve API quota.',
      dataAvailable: false,
      results: [],
      findings,
    };
  }

  const targets = [
    { url: `${siteUrl}/`, strategy: 'mobile' },
    { url: `${siteUrl}/`, strategy: 'desktop' },
  ];
  if (includeCertifications) {
    targets.push({ url: `${siteUrl}/certifications`, strategy: 'desktop' });
  }

  const results = [];
  for (const t of targets) {
    try {
      const r = await fetchPsi(t.url, t.strategy, apiKey, fetchImpl);
      results.push(r);
    } catch (err) {
      const msg = redactSecrets(err.message);
      const isQuota = /429|quota/i.test(msg);
      findings.push({
        id: isQuota ? 'psi-quota-exhausted' : `psi-error-${t.strategy}`,
        severity: 'warning',
        title: isQuota ? 'PageSpeed Insights quota exhausted' : `PSI check failed (${t.strategy})`,
        detail: msg,
        recommendation: 'Add optional free PAGESPEED_API_KEY secret for higher quota (lab != Vercel Speed Insights RES).',
      });
      if (isQuota) break;
    }
  }

  return {
    module: 'pagespeed',
    status: results.length === targets.length ? 'ok' : results.length > 0 ? 'partial' : 'error',
    dataAvailable: results.length > 0,
    note: 'Lighthouse laboratory metrics are NOT equivalent to Vercel Speed Insights real-user RES.',
    results,
    findings,
  };
}
