import {
  EXPECTED_BING_META,
  EXPECTED_CANONICAL_ROUTES,
  EXPECTED_GSC_META,
  KEY_ASSETS,
  SIMULATED_CRAWLERS,
  SITE_URL,
  VERIFIED_SAME_AS,
} from './config.mjs';
import {
  extractCanonicals,
  extractH1,
  extractJsonLd,
  extractMetaContents,
  extractTextLength,
  extractTitle,
  flattenJsonLdNodes,
  parseSitemapLocs,
  safeFetch,
} from './utils.mjs';

export function evaluateSecurityHeaders(headers) {
  const csp = headers.get('content-security-policy') || '';
  const scriptSrcMatch = csp.match(/script-src\s+([^;]+)/i);
  const scriptSrc = scriptSrcMatch ? scriptSrcMatch[1] : '';

  const checks = {
    cspPresent: Boolean(csp),
    scriptSrcStrict:
      Boolean(scriptSrc) &&
      !/'unsafe-inline'/i.test(scriptSrc) &&
      !/'unsafe-eval'/i.test(scriptSrc),
    hsts: Boolean(headers.get('strict-transport-security')),
    nosniff: (headers.get('x-content-type-options') || '').toLowerCase() === 'nosniff',
    frameProtection:
      Boolean(headers.get('x-frame-options')) || /frame-ancestors\s+'none'/i.test(csp),
    referrerPolicy: Boolean(headers.get('referrer-policy')),
    permissionsPolicy: Boolean(headers.get('permissions-policy')),
  };

  return { checks, cspPresent: checks.cspPresent };
}

export function makeFinding(id, severity, title, detail, recommendation) {
  return { id, severity, title, detail, recommendation };
}

export async function runTechnicalAudit({ fetchImpl = fetch, siteUrl = SITE_URL } = {}) {
  const findings = [];
  const routeResults = [];
  const assetResults = [];
  const crawlerResults = [];

  // 1. Sitemap discovery
  let sitemapUrls = [];
  let sitemapValid = false;
  try {
    const smRes = await safeFetch(`${siteUrl}/sitemap.xml`, {}, { fetchImpl });
    const smText = await smRes.text();
    if (smRes.status === 200 && smText.includes('<urlset')) {
      sitemapUrls = parseSitemapLocs(smText);
      sitemapValid = sitemapUrls.length > 0;
    } else {
      findings.push(
        makeFinding(
          'sitemap-invalid',
          'critical',
          'Sitemap unavailable or invalid',
          `/sitemap.xml returned HTTP ${smRes.status} (${sitemapUrls.length} URLs).`,
          'Restore valid XML sitemap at public/sitemap.xml.'
        )
      );
    }
  } catch (err) {
    findings.push(
      makeFinding(
        'sitemap-fetch-error',
        'critical',
        'Sitemap fetch failed',
        err.message,
        'Check hosting uptime and DNS resolution.'
      )
    );
  }

  // 2. robots.txt check
  let robotsOk = false;
  try {
    const rbRes = await safeFetch(`${siteUrl}/robots.txt`, {}, { fetchImpl });
    const rbText = await rbRes.text();
    robotsOk =
      rbRes.status === 200 &&
      /Allow:\s*\//i.test(rbText) &&
      rbText.includes(`${siteUrl}/sitemap.xml`) &&
      !/Disallow:\s*\/\s*$/m.test(rbText);
    if (!robotsOk) {
      findings.push(
        makeFinding(
          'robots-invalid',
          'critical',
          'robots.txt unavailable or blocks crawling',
          `/robots.txt returned HTTP ${rbRes.status}.`,
          'Verify public/robots.txt permits / and links sitemap.xml.'
        )
      );
    }
  } catch (err) {
    findings.push(
      makeFinding('robots-fetch-error', 'critical', 'robots.txt fetch failed', err.message, 'Check site availability.')
    );
  }

  // 3. Canonical routes check (union of expected + live sitemap paths)
  const expectedSet = new Set(EXPECTED_CANONICAL_ROUTES);
  for (const fullUrl of sitemapUrls) {
    try {
      const p = new URL(fullUrl).pathname || '/';
      expectedSet.add(p);
    } catch {
      // ignore malformed
    }
  }

  let homeSecurity = null;
  let homeChecks = null;
  let expertiseParamIssue = false;

  for (const route of expectedSet) {
    const url = `${siteUrl}${route}`;
    try {
      const res = await safeFetch(url, { redirect: 'follow' }, { fetchImpl });
      const html = await res.text();
      const canonicals = extractCanonicals(html);
      const robotsMeta = extractMetaContents(html, 'robots');
      const descMeta = extractMetaContents(html, 'description');
      const title = extractTitle(html);
      const h1 = extractH1(html);
      const textLen = extractTextLength(html);
      const xRobots = res.headers.get('x-robots-tag') || '';
      const { blocks, errors: jsonLdErrors } = extractJsonLd(html);
      const nodes = flattenJsonLdNodes(blocks);
      const hasPerson = nodes.some((n) => n['@type'] === 'Person');
      const hasProfilePage = nodes.some((n) => n['@type'] === 'ProfilePage');
      const hasNoindex =
        /noindex/i.test(robotsMeta.join(' ')) || /noindex/i.test(xRobots);

      const ok =
        res.status === 200 &&
        canonicals.length === 1 &&
        canonicals[0] === url &&
        !hasNoindex &&
        textLen > 120;

      routeResults.push({
        route,
        status: res.status,
        redirected: Boolean(res.redirected),
        canonical: canonicals[0] || null,
        canonicalCount: canonicals.length,
        hasNoindex,
        xRobots: xRobots || null,
        title,
        descCount: descMeta.length,
        h1Present: Boolean(h1),
        textLen,
        jsonLdErrors: jsonLdErrors.length,
        hasPerson,
        hasProfilePage,
        ok,
      });

      if (res.status !== 200) {
        findings.push(
          makeFinding(
            route === '/' ? 'home-non-200' : `route-non-200-${route}`,
            route === '/' ? 'critical' : 'warning',
            route === '/' ? 'Homepage returned non-200 status' : `Route ${route} returned HTTP ${res.status}`,
            `${url} responded with HTTP ${res.status}.`,
            'Inspect Vercel deployment and prerendered output.'
          )
        );
      }

      if (hasNoindex) {
        findings.push(
          makeFinding(
            `noindex-${route}`,
            route === '/' ? 'critical' : 'warning',
            `Accidental noindex detected on ${route}`,
            `robots meta or X-Robots-Tag contains noindex on ${url}.`,
            'Remove unintended noindex directive immediately.'
          )
        );
      }

      if (canonicals.length !== 1 || canonicals[0] !== url) {
        const isDomainMismatch = canonicals[0] && !canonicals[0].startsWith(siteUrl);
        findings.push(
          makeFinding(
            `canonical-mismatch-${route}`,
            isDomainMismatch || route === '/' ? 'critical' : 'warning',
            `Canonical issue on ${route}`,
            `Expected ${url}, found ${JSON.stringify(canonicals)}.`,
            'Ensure single self-referencing canonical tag per prerendered route.'
          )
        );
      }

      if (jsonLdErrors.length > 0) {
        findings.push(
          makeFinding(
            `jsonld-error-${route}`,
            'warning',
            `Invalid JSON-LD on ${route}`,
            `${jsonLdErrors.length} JSON-LD parse error(s).`,
            'Fix malformed JSON-LD in src/seo/seoConfig.ts.'
          )
        );
      }

      if (route === '/') {
        homeSecurity = evaluateSecurityHeaders(res.headers);
        const personNode = nodes.find((n) => n['@type'] === 'Person');
        const sameAs = Array.isArray(personNode?.sameAs) ? personNode.sameAs : [];
        const gscTags = extractMetaContents(html, 'google-site-verification');
        const bingTags = extractMetaContents(html, 'msvalidate.01');
        homeChecks = {
          h1,
          descLength: descMeta[0]?.length || 0,
          hasPerson,
          hasProfilePage,
          sameAsValid: VERIFIED_SAME_AS.every((u) => sameAs.includes(u)),
          gscTagValid: gscTags.includes(EXPECTED_GSC_META),
          bingTagValid: bingTags.includes(EXPECTED_BING_META),
          hasIdentityText:
            html.includes('Vivek Rathod') &&
            html.includes('K. K. Wagh') &&
            html.includes('Savitribai Phule Pune University'),
        };

        // Check if homepage still links parameterized /expertise?cat=...
        if (/href="\/expertise\?cat=/i.test(html)) {
          expertiseParamIssue = true;
          findings.push(
            makeFinding(
              'expertise-param-links',
              'warning',
              'Parameterized /expertise?cat= internal links still present',
              'Homepage links to /expertise?cat=... which Google previously chose over bare /expertise.',
              'Review and optionally switch accordion links to bare /expertise or #hash fragments.'
            )
          );
        }

        if (!hasPerson) {
          findings.push(
            makeFinding(
              'missing-person-schema',
              'critical',
              'Missing Person JSON-LD on homepage',
              'Homepage did not contain a Person structured data node.',
              'Restore BASE_PERSON_SCHEMA on homepage prerender.'
            )
          );
        }
        if (!homeChecks.gscTagValid || !homeChecks.bingTagValid) {
          findings.push(
            makeFinding(
              'verification-tag-missing',
              'critical',
              'Search engine verification tag missing',
              `GSC valid: ${homeChecks.gscTagValid}, Bing valid: ${homeChecks.bingTagValid}.`,
              'Keep Google and Bing ownership verification meta tags in index.html.'
            )
          );
        }

        // Security header checks
        const sc = homeSecurity.checks;
        if (!sc.cspPresent || !sc.scriptSrcStrict) {
          findings.push(
            makeFinding(
              'csp-regression',
              'critical',
              'Content Security Policy weakened or missing',
              `cspPresent=${sc.cspPresent}, scriptSrcStrict=${sc.scriptSrcStrict}.`,
              'Restore enforced strict script-src CSP in vercel.json.'
            )
          );
        }
        const missingHeaders = Object.entries(sc)
          .filter(([k, v]) => !v && k !== 'cspPresent' && k !== 'scriptSrcStrict')
          .map(([k]) => k);
        if (missingHeaders.length > 0) {
          findings.push(
            makeFinding(
              'security-headers-missing',
              'critical',
              'Security headers missing on homepage',
              `Missing: ${missingHeaders.join(', ')}.`,
              'Restore defensive headers in vercel.json.'
            )
          );
        }
      }
    } catch (err) {
      routeResults.push({ route, status: 0, ok: false, error: err.message });
      findings.push(
        makeFinding(
          route === '/' ? 'home-outage' : `route-outage-${route}`,
          'critical',
          route === '/' ? 'Homepage unreachable' : `Route ${route} unreachable`,
          err.message,
          'Check Vercel status and domain DNS.'
        )
      );
    }
  }

  // 4. Actual 404 check
  let notFoundStatus = null;
  try {
    const r404 = await safeFetch(`${siteUrl}/sentinel-nonexistent-404-check`, {}, { fetchImpl });
    notFoundStatus = r404.status;
    if (notFoundStatus !== 404) {
      findings.push(
        makeFinding(
          'soft-404',
          'warning',
          'Unexpected 404 handling',
          `Non-existent route returned HTTP ${notFoundStatus} instead of 404.`,
          'Verify Vercel routing and prerendered 404.html.'
        )
      );
    }
  } catch {
    notFoundStatus = null;
  }

  // 5. Key assets check
  for (const asset of KEY_ASSETS) {
    try {
      const ar = await safeFetch(`${siteUrl}${asset}`, { method: 'GET' }, { fetchImpl });
      assetResults.push({
        asset,
        status: ar.status,
        contentType: ar.headers.get('content-type') || null,
        ok: ar.status === 200,
      });
      if (ar.status !== 200) {
        findings.push(
          makeFinding(
            `asset-missing-${asset}`,
            'warning',
            `Asset unavailable: ${asset}`,
            `${siteUrl}${asset} returned HTTP ${ar.status}.`,
            'Verify asset exists in public/ and deployed cleanly.'
          )
        );
      }
    } catch (err) {
      assetResults.push({ asset, status: 0, ok: false, error: err.message });
    }
  }

  // 6. Simulated AI & search crawler UA accessibility checks (NOT verified real crawler visits)
  for (const bot of SIMULATED_CRAWLERS) {
    try {
      const cr = await safeFetch(`${siteUrl}/`, { headers: { 'User-Agent': bot.ua } }, { fetchImpl });
      const text = await cr.text();
      crawlerResults.push({
        name: bot.name,
        simulated: true,
        status: cr.status,
        bytes: text.length,
        blocked: cr.status !== 200 || /noindex/i.test(cr.headers.get('x-robots-tag') || ''),
      });
      if (cr.status !== 200) {
        findings.push(
          makeFinding(
            `crawler-blocked-${bot.name}`,
            'critical',
            `Simulated crawler ${bot.name} received HTTP ${cr.status}`,
            'Simulated UA request did not receive HTTP 200.',
            'Inspect Vercel Firewall / bot protection rules.'
          )
        );
      }
    } catch (err) {
      crawlerResults.push({ name: bot.name, simulated: true, status: 0, blocked: true, error: err.message });
    }
  }

  const hasCritical = findings.some((f) => f.severity === 'critical');
  return {
    module: 'technical',
    status: hasCritical ? 'degraded' : 'ok',
    sitemapValid,
    sitemapUrlCount: sitemapUrls.length,
    robotsOk,
    notFoundStatus,
    routesTotal: routeResults.length,
    routesOk: routeResults.filter((r) => r.ok).length,
    assetsOk: assetResults.filter((a) => a.ok).length,
    assetsTotal: assetResults.length,
    expertiseParamIssue,
    homeChecks,
    securityHeaders: homeSecurity?.checks || null,
    crawlerChecksNote: 'Simulated User-Agent HTTP checks only (not verified provider crawler IP visits).',
    crawlerResults,
    routeResults,
    assetResults,
    findings,
  };
}
