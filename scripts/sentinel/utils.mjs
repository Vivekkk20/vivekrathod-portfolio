import { DEFAULT_RETRIES, DEFAULT_TIMEOUT_MS } from './config.mjs';

const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /"private_key"\s*:\s*"[^"]+"/g,
  /(api_key|apikey|token|secret|password|authorization)=([^&\s]+)/gi,
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/g,
  /ghp_[A-Za-z0-9]{20,}/g,
  /github_pat_[A-Za-z0-9_]{20,}/g,
];

export function redactSecrets(input) {
  let text = typeof input === 'string' ? input : JSON.stringify(input ?? '');
  for (const pat of SECRET_PATTERNS) {
    text = text.replace(pat, '[REDACTED]');
  }
  return text;
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function safeFetch(url, options = {}, { timeoutMs = DEFAULT_TIMEOUT_MS, retries = DEFAULT_RETRIES, fetchImpl = fetch } = {}) {
  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, { ...options, signal: controller.signal });
      clearTimeout(timer);
      if ((res.status === 429 || res.status >= 500) && attempt < retries) {
        await sleep(500 * Math.pow(2, attempt));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < retries) {
        await sleep(500 * Math.pow(2, attempt));
        continue;
      }
    }
  }
  const msg = redactSecrets(lastError?.message || String(lastError));
  throw new Error(`Fetch failed for ${redactSecrets(url)}: ${msg}`);
}

export function extractTagAttr(html, tagRegex, attrName) {
  const matches = [];
  let m;
  while ((m = tagRegex.exec(html)) !== null) {
    const attrs = m[1] || m[0];
    const attrRe = new RegExp(`${attrName}\\s*=\\s*["']([^"']*)["']`, 'i');
    const am = attrs.match(attrRe);
    if (am) matches.push(am[1]);
  }
  return matches;
}

export function extractMetaContents(html, name) {
  const re = new RegExp(`<meta\\b([^>]*\\bname\\s*=\\s*["']${name}["'][^>]*)>`, 'gi');
  return extractTagAttr(html, re, 'content');
}

export function extractCanonicals(html) {
  const re = /<link\b([^>]*\brel\s*=\s*["']canonical["'][^>]*)>/gi;
  return extractTagAttr(html, re, 'href');
}

export function extractTitle(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeHtmlEntities(m[1].trim()) : '';
}

export function extractH1(html) {
  const m = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  return m ? decodeHtmlEntities(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
}

export function extractJsonLd(html) {
  const blocks = [];
  const errors = [];
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      blocks.push(JSON.parse(m[1]));
    } catch (e) {
      errors.push(e.message);
    }
  }
  return { blocks, errors };
}

export function flattenJsonLdNodes(blocks) {
  const nodes = [];
  for (const b of blocks) {
    if (Array.isArray(b?.['@graph'])) nodes.push(...b['@graph']);
    else if (b && typeof b === 'object') nodes.push(b);
  }
  return nodes;
}

export function extractTextLength(html) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const src = mainMatch ? mainMatch[1] : html;
  return src
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim().length;
}

export function decodeHtmlEntities(str) {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
}

export function parseSitemapLocs(xml) {
  const locs = [];
  const re = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    locs.push(m[1].trim());
  }
  return locs;
}

export function todayIsoDate(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function shiftDays(isoDate, deltaDays) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export function getIsoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}
