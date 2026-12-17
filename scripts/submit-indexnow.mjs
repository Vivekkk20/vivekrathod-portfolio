/**
 * Manual IndexNow submission helper (never invoked automatically during build).
 * Usage:
 *   node scripts/submit-indexnow.mjs               # all URLs from sitemap.xml
 *   node scripts/submit-indexnow.mjs / /about ...  # only specified changed paths/URLs
 */

const HOST = 'vivekrathod-portfolio.vercel.app';
const KEY = 'bbd2e5675508f573b4fdc43046c5f2b2';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

async function main() {
  // 1. Verify the hosted key file is publicly accessible and matches
  const keyRes = await fetch(KEY_LOCATION);
  const keyText = (await keyRes.text()).trim();
  if (!keyRes.ok || keyText !== KEY) {
    throw new Error(
      `Hosted IndexNow key check failed at ${KEY_LOCATION}: HTTP ${keyRes.status}, body="${keyText}"`
    );
  }
  console.log(`[indexnow] Verified key file (${keyRes.status} OK): ${KEY_LOCATION}`);

  // 2. Resolve target canonical URLs (CLI args if provided, otherwise live sitemap.xml)
  const cliArgs = process.argv.slice(2).filter(Boolean);
  let urlList;
  if (cliArgs.length > 0) {
    urlList = cliArgs.map((arg) =>
      arg.startsWith('https://')
        ? arg.trim()
        : `https://${HOST}${arg.startsWith('/') ? arg : `/${arg}`}`
    );
    console.log(`[indexnow] Using ${urlList.length} specified changed URLs`);
  } else {
    const sitemapRes = await fetch(SITEMAP_URL);
    if (!sitemapRes.ok) {
      throw new Error(`Failed to fetch sitemap ${SITEMAP_URL}: HTTP ${sitemapRes.status}`);
    }
    const sitemapXml = await sitemapRes.text();
    urlList = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    if (urlList.length === 0) {
      throw new Error(`No <loc> entries found in ${SITEMAP_URL}`);
    }
    console.log(`[indexnow] Loaded ${urlList.length} canonical URLs from ${SITEMAP_URL}`);
  }

  // 3. Submit a single batch payload
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  const submitRes = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const submitBody = await submitRes.text();
  console.log(
    JSON.stringify(
      {
        endpoint: INDEXNOW_ENDPOINT,
        status: submitRes.status,
        statusText: submitRes.statusText,
        submittedCount: urlList.length,
        urlList,
        responseBody: submitBody || '(empty)',
      },
      null,
      2
    )
  );

  if (!submitRes.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[indexnow] Error:', err);
  process.exit(1);
});
