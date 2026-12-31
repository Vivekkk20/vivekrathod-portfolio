import { SITE_URL } from './config.mjs';
import { redactSecrets, safeFetch } from './utils.mjs';

export async function runBingAudit({
  apiKey = process.env.BING_WEBMASTER_API_KEY,
  siteUrl = `${SITE_URL}/`,
  fetchImpl = fetch,
} = {}) {
  const findings = [];
  if (!apiKey || !apiKey.trim()) {
    return {
      module: 'bing',
      status: 'disabled',
      reason: 'BING_WEBMASTER_API_KEY secret not configured (awaiting optional Bing WMT API key).',
      dataAvailable: false,
      note: 'Not all Bing WMT dashboard features are exposed via API. IndexNow auto-submit is intentionally disabled.',
      findings,
    };
  }

  const base = 'https://ssl.bing.com/webmaster/api.svc/json';
  const qs = `siteUrl=${encodeURIComponent(siteUrl)}&apikey=${encodeURIComponent(apiKey.trim())}`;

  try {
    const [crawlRes, feedsRes, queryRes] = await Promise.all([
      safeFetch(`${base}/GetCrawlStats?${qs}`, {}, { fetchImpl }),
      safeFetch(`${base}/GetFeeds?${qs}`, {}, { fetchImpl }),
      safeFetch(`${base}/GetQueryStats?${qs}`, {}, { fetchImpl }),
    ]);

    if (crawlRes.status === 401 || crawlRes.status === 403) {
      throw new Error(`Bing API authorization rejected (HTTP ${crawlRes.status})`);
    }
    if (!crawlRes.ok) {
      throw new Error(`Bing GetCrawlStats failed with HTTP ${crawlRes.status}`);
    }

    const crawlJson = await crawlRes.json();
    const feedsJson = feedsRes.ok ? await feedsRes.json() : { d: [] };
    const queryJson = queryRes.ok ? await queryRes.json() : { d: [] };

    const latestCrawl = Array.isArray(crawlJson?.d) ? crawlJson.d.slice(-1)[0] || null : null;
    const feeds = Array.isArray(feedsJson?.d) ? feedsJson.d : [];
    const queries = Array.isArray(queryJson?.d) ? queryJson.d.slice(0, 15) : [];

    return {
      module: 'bing',
      status: 'ok',
      dataAvailable: true,
      latestCrawl: latestCrawl
        ? {
            inIndex: latestCrawl.InIndex ?? null,
            crawledPages: latestCrawl.CrawledPages ?? null,
            crawlErrors: latestCrawl.CrawlErrors ?? null,
            date: latestCrawl.Date || null,
          }
        : null,
      sitemapCount: feeds.length,
      sitemaps: feeds.map((f) => ({
        url: f.Url,
        status: f.Status,
        urlCount: f.UrlCount ?? null,
        lastCrawled: f.LastCrawled || null,
      })),
      topQueries: queries.map((q) => ({
        query: q.Query,
        impressions: q.Impressions ?? null,
        clicks: q.Clicks ?? null,
        avgPosition: q.AvgImpressionPosition ?? null,
      })),
      findings,
    };
  } catch (err) {
    const msg = redactSecrets(err.message);
    findings.push({
      id: 'bing-api-error',
      severity: 'warning',
      title: 'Bing Webmaster API unavailable',
      detail: msg,
      recommendation: 'API error does not indicate a site outage. Verify BING_WEBMASTER_API_KEY.',
    });
    return {
      module: 'bing',
      status: 'error',
      dataAvailable: false,
      error: msg,
      findings,
    };
  }
}
