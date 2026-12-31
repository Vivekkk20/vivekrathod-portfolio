import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPECTED_BING_META,
  EXPECTED_GSC_META,
  SITE_URL,
  VERIFIED_SAME_AS,
} from '../config.mjs';
import { evaluateSecurityHeaders, runTechnicalAudit } from '../technical.mjs';
import { runSearchConsoleAudit } from '../search-console.mjs';
import { runBingAudit } from '../bing.mjs';
import { runPageSpeedAudit } from '../pagespeed.mjs';
import { compareSnapshots } from '../compare.mjs';
import { processAlerts, fingerprintFinding } from '../alerts.mjs';
import { buildDailyMarkdown, buildWeeklyMarkdown } from '../report.mjs';
import { redactSecrets } from '../utils.mjs';

function makeHeaders(overrides = {}) {
  const base = {
    'content-security-policy':
      "default-src 'self'; script-src 'self' https://va.vercel-scripts.com; frame-ancestors 'none'",
    'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=()',
    ...overrides,
  };
  return new Map(Object.entries(base));
}

function makeHtml({
  canonical = `${SITE_URL}/`,
  robots = 'index, follow',
  includePerson = true,
  includeVerification = true,
  extra = '',
} = {}) {
  const ld = includePerson
    ? JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'Person', name: 'Vivek Rathod', sameAs: VERIFIED_SAME_AS },
          { '@type': 'ProfilePage', name: 'Vivek Rathod' },
        ],
      })
    : '{}';
  return `<!doctype html><html><head>
    <title>Vivek Rathod</title>
    <meta name="description" content="Official portfolio of Vivek Rathod." />
    <meta name="robots" content="${robots}" />
    ${includeVerification ? `<meta name="google-site-verification" content="${EXPECTED_GSC_META}" /><meta name="msvalidate.01" content="${EXPECTED_BING_META}" />` : ''}
    ${canonical ? `<link rel="canonical" href="${canonical}" />` : ''}
    <script type="application/ld+json">${ld}</script>
  </head><body><main><h1>Vivek Rathod</h1><p>${'Vivek Rathod K. K. Wagh Savitribai Phule Pune University '.repeat(5)}</p>${extra}</main></body></html>`;
}

function mockFetch(handler) {
  return async (url, opts) => {
    const res = await handler(String(url), opts || {});
    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      redirected: Boolean(res.redirected),
      headers: makeHeaders(res.headers || {}),
      text: async () => res.body ?? '',
      json: async () => res.json ?? JSON.parse(res.body || '{}'),
    };
  };
}

function makeHealthyFetch(overrides = {}) {
  return mockFetch((url) => {
    if (overrides[url]) return overrides[url];
    if (url.endsWith('/sitemap.xml')) {
      return {
        status: 200,
        body: `<urlset><url><loc>${SITE_URL}/</loc></url><url><loc>${SITE_URL}/about</loc></url></urlset>`,
      };
    }
    if (url.endsWith('/robots.txt')) {
      return { status: 200, body: `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml` };
    }
    if (url.includes('sentinel-nonexistent-404')) {
      return { status: 404, body: 'Not Found' };
    }
    if (/\.(svg|ico|png|jpg|webp|pdf|txt)$/.test(url)) {
      return { status: 200, body: 'ok' };
    }
    const u = new URL(url);
    return { status: 200, body: makeHtml({ canonical: `${SITE_URL}${u.pathname}` }) };
  });
}

test('1. Healthy website passes technical audit with zero criticals', async () => {
  const res = await runTechnicalAudit({ fetchImpl: makeHealthyFetch() });
  assert.equal(res.status, 'ok');
  assert.equal(res.sitemapValid, true);
  assert.equal(res.robotsOk, true);
  assert.equal(res.notFoundStatus, 404);
  assert.equal(res.findings.filter((f) => f.severity === 'critical').length, 0);
});

test('2. HTTP outage on homepage raises critical finding', async () => {
  const res = await runTechnicalAudit({
    fetchImpl: makeHealthyFetch({ [`${SITE_URL}/`]: { status: 503, body: 'Down' } }),
  });
  assert.equal(res.status, 'degraded');
  assert.ok(res.findings.some((f) => f.id === 'home-non-200' && f.severity === 'critical'));
});

test('3. Missing canonical on homepage raises critical finding', async () => {
  const res = await runTechnicalAudit({
    fetchImpl: makeHealthyFetch({
      [`${SITE_URL}/`]: { status: 200, body: makeHtml({ canonical: '' }) },
    }),
  });
  assert.ok(res.findings.some((f) => f.id === 'canonical-mismatch-/' && f.severity === 'critical'));
});

test('4. Accidental noindex on homepage raises critical finding', async () => {
  const res = await runTechnicalAudit({
    fetchImpl: makeHealthyFetch({
      [`${SITE_URL}/`]: { status: 200, body: makeHtml({ robots: 'noindex, nofollow' }) },
    }),
  });
  assert.ok(res.findings.some((f) => f.id === 'noindex-/' && f.severity === 'critical'));
});

test('5. Missing Person structured data raises critical finding', async () => {
  const res = await runTechnicalAudit({
    fetchImpl: makeHealthyFetch({
      [`${SITE_URL}/`]: { status: 200, body: makeHtml({ includePerson: false }) },
    }),
  });
  assert.ok(res.findings.some((f) => f.id === 'missing-person-schema' && f.severity === 'critical'));
});

test('6. Invalid sitemap raises critical finding', async () => {
  const res = await runTechnicalAudit({
    fetchImpl: makeHealthyFetch({
      [`${SITE_URL}/sitemap.xml`]: { status: 200, body: '<html>Not XML</html>' },
    }),
  });
  assert.equal(res.sitemapValid, false);
  assert.ok(res.findings.some((f) => f.id === 'sitemap-invalid' && f.severity === 'critical'));
});

test('7. Missing security headers & weakened CSP detected', () => {
  const bad = evaluateSecurityHeaders(
    makeHeaders({
      'content-security-policy': "script-src 'self' 'unsafe-inline'",
      'strict-transport-security': '',
      'x-content-type-options': '',
    })
  );
  assert.equal(bad.checks.scriptSrcStrict, false);
  assert.equal(bad.checks.hsts, false);
  assert.equal(bad.checks.nosniff, false);
});

test('8. GSC invalid credential returns auth_error without crashing', async () => {
  const res = await runSearchConsoleAudit({ serviceAccountJson: '{bad json' });
  assert.equal(res.status, 'auth_error');
  assert.equal(res.dataAvailable, false);
});

test('9. PageSpeed quota exhaustion (429) handled gracefully as warning', async () => {
  const res = await runPageSpeedAudit({
    fetchImpl: mockFetch(() => ({ status: 429, body: 'Quota exceeded' })),
    enabled: true,
  });
  assert.equal(res.status, 'error');
  assert.ok(res.findings.some((f) => f.id === 'psi-quota-exhausted' && f.severity === 'warning'));
});

test('10. Missing optional API credentials disable modules without error', async () => {
  const gsc = await runSearchConsoleAudit({ serviceAccountJson: '' });
  const bing = await runBingAudit({ apiKey: '' });
  assert.equal(gsc.status, 'disabled');
  assert.equal(gsc.dataAvailable, false);
  assert.equal(bing.status, 'disabled');
  assert.equal(bing.dataAvailable, false);
});

test('11. Partial PageSpeed failure reports partial status', async () => {
  let n = 0;
  const res = await runPageSpeedAudit({
    enabled: true,
    fetchImpl: mockFetch(() => {
      n++;
      if (n === 1) {
        return {
          status: 200,
          json: {
            lighthouseResult: {
              categories: { performance: { score: 0.94 } },
              audits: { 'first-contentful-paint': { numericValue: 2200 } },
            },
          },
        };
      }
      return { status: 500, body: 'err' };
    }),
  });
  assert.equal(res.status, 'partial');
  assert.equal(res.results.length, 1);
  assert.equal(res.results[0].perfScore, 94);
});

test('12. Historical comparison emits warning on large drop & leaves missing as null', () => {
  const cmp = compareSnapshots(
    {
      technical: { routesOk: 15, routesTotal: 15, sitemapUrlCount: 15 },
      searchConsole: {
        dataAvailable: true,
        totals28d: { impressions: 80, clicks: 12 },
        exactName28d: { position: 9.0 },
      },
    },
    {
      recordedAt: '2026-12-29',
      gsc: { totalImpressions: 122, totalClicks: 29, exactNamePosition: 4.3 },
      technical: { sitemapUrlCount: 15 },
    }
  );
  assert.equal(cmp.gscComparison.impressions28d.delta, -42);
  assert.ok(cmp.warnings.some((w) => w.id === 'gsc-impressions-drop'));
  assert.ok(cmp.warnings.some((w) => w.id === 'gsc-exact-name-pos-drop'));
});

test('13. Duplicate alert prevention skips already-open fingerprint', async () => {
  const finding = { id: 'home-non-200', severity: 'critical', title: 'Down', detail: '503', recommendation: 'Check' };
  const fp = fingerprintFinding(finding);
  const posted = [];
  const res = await processAlerts({
    findings: [finding],
    dryRun: false,
    token: 'fake',
    fetchImpl: mockFetch((url, opts) => {
      if (opts.method === 'POST' && url.endsWith('/issues')) posted.push(opts.body);
      return { status: 200, json: [{ number: 7, body: `<!-- ${fp} -->` }] };
    }),
  });
  assert.equal(posted.length, 0);
  assert.equal(res.actions[0].type, 'deduplicated');
});

test('14. Recovery detection closes resolved sentinel issue', async () => {
  const closed = [];
  const res = await processAlerts({
    findings: [],
    dryRun: false,
    token: 'fake',
    fetchImpl: mockFetch((url, opts) => {
      if (opts.method === 'PATCH') closed.push(url);
      if (opts.method === 'POST') return { status: 201, json: {} };
      return { status: 200, json: [{ number: 12, body: '<!-- sentinel:critical:home-non-200 -->' }] };
    }),
  });
  assert.equal(closed.length, 1);
  assert.equal(res.actions[0].type, 'recovered_closed');
});

test('15. Report generation builds valid daily & weekly Markdown without Claude', () => {
  const snap = {
    date: '2026-12-31',
    collectedAt: '2026-12-31T08:30:00Z',
    mode: 'weekly',
    dryRun: true,
    siteUrl: SITE_URL,
    overallStatus: 'healthy',
    baseline: {
      geo: {
        lastVerifiedDate: '2026-12-29',
        googleImagesBareName: 3,
        googleImagesBest: 1,
        chatgptRecognition: '2/6',
        chatgptCitations: '2/6',
        geminiRecognition: '6/6',
        geminiCitations: '5/6',
        googleAiModeCitations: '3/5',
      },
    },
    technical: {
      status: 'ok',
      routesOk: 15,
      routesTotal: 15,
      assetsOk: 12,
      assetsTotal: 12,
      notFoundStatus: 404,
      sitemapUrlCount: 15,
      securityHeaders: { cspPresent: true, scriptSrcStrict: true },
      crawlerChecksNote: 'Simulated only.',
      crawlerResults: [],
    },
    searchConsole: { status: 'disabled', dataAvailable: false, reason: 'No secret' },
    bing: { status: 'disabled', dataAvailable: false, reason: 'No secret' },
    pagespeed: { status: 'skipped', dataAvailable: false, reason: 'Quota' },
    githubHealth: { status: 'ok', hasPortfolioBacklink: true, asciiPortraitOk: true },
    comparison: null,
    findings: [],
  };
  const d = buildDailyMarkdown(snap);
  const w = buildWeeklyMarkdown(snap, '2026-W53');
  assert.ok(d.includes('# SEO Sentinel Daily Report — 2026-12-31'));
  assert.ok(w.includes('Weekly Manual Verification Checklist'));
  assert.ok(!/run claude/i.test(w));
});

test('16. Secret redaction strips private keys, tokens, and API keys', () => {
  const raw =
    'err api_key=SECRET123 Bearer abcdef1234567890 ghp_1234567890123456789012345 "private_key":"-----BEGIN PRIVATE KEY-----abc-----END PRIVATE KEY-----"';
  const clean = redactSecrets(raw);
  assert.ok(!clean.includes('SECRET123'));
  assert.ok(!clean.includes('abcdef1234567890'));
  assert.ok(!clean.includes('ghp_1234567890'));
  assert.ok(!clean.includes('BEGIN PRIVATE KEY'));
});
