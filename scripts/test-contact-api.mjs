import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import fs from 'node:fs';
import path from 'node:path';
import handler, {
  processContactRequest,
  resetRateLimiterForTesting,
} from '../api/contact.ts';

function mockReq({ method = 'POST', headers = {}, body } = {}) {
  const payload = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body);
  const stream = Readable.from(payload ? [Buffer.from(payload, 'utf8')] : []);
  stream.method = method;
  stream.headers = headers;
  stream.socket = { remoteAddress: '203.0.113.10' };
  return stream;
}

function mockRes() {
  const headers = {};
  let raw = '';
  return {
    statusCode: 200,
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    end(chunk) {
      raw += chunk ? String(chunk) : '';
    },
    get headers() {
      return headers;
    },
    get json() {
      return JSON.parse(raw || '{}');
    },
  };
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });

test('rejects non-POST method with 405 and Allow: POST', async () => {
  const res = mockRes();
  await handler(mockReq({ method: 'GET' }), res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, 'POST');
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
});

test('rejects cross-site Origin with 403', async () => {
  const res = mockRes();
  await handler(
    mockReq({
      headers: {
        origin: 'https://evil.example.com',
        'content-type': 'application/json',
      },
      body: { name: 'Alice', email: 'alice@example.com', subject: 'Hello', message: 'Testing origin.' },
    }),
    res
  );
  assert.equal(res.statusCode, 403);
});

test('rejects sec-fetch-site: cross-site with 403', async () => {
  const res = mockRes();
  await handler(
    mockReq({
      headers: {
        'sec-fetch-site': 'cross-site',
        'content-type': 'application/json',
      },
      body: { name: 'Alice', email: 'alice@example.com', subject: 'Hello', message: 'Testing fetch site.' },
    }),
    res
  );
  assert.equal(res.statusCode, 403);
});

test('rejects missing Content-Type with 415', async () => {
  const res = mockRes();
  await handler(
    mockReq({
      headers: { origin: 'https://vivekrathod-portfolio.vercel.app' },
      body: { name: 'Alice', email: 'alice@example.com', subject: 'Hello', message: 'No content type.' },
    }),
    res
  );
  assert.equal(res.statusCode, 415);
});

test('rejects oversized body (>16 KB) with 413', async () => {
  const res = mockRes();
  await handler(
    mockReq({
      headers: {
        origin: 'https://vivekrathod-portfolio.vercel.app',
        'content-type': 'application/json',
      },
      body: { name: 'Alice', email: 'alice@example.com', subject: 'Big', message: 'A'.repeat(17000) },
    }),
    res
  );
  assert.equal(res.statusCode, 413);
});

test('rejects invalid email and control chars cleanly', async () => {
  resetRateLimiterForTesting();
  const r = await processContactRequest(
    { name: 'Alice', email: 'not-an-email', subject: 'Hi', message: 'Hello world!' },
    '203.0.113.10',
    { dispatcher: async () => ({ ok: true }) }
  );
  assert.equal(r.status, 400);
  assert.equal(r.body.field, 'email');
});

test('honeypot silently returns 200 without invoking dispatcher', async () => {
  resetRateLimiterForTesting();
  let called = false;
  const r = await processContactRequest(
    { name: 'Bot', email: 'bot@example.com', subject: 'Spam', message: 'Buy now!', website: 'http://spam.test' },
    '203.0.113.11',
    { dispatcher: async () => { called = true; return { ok: true }; } }
  );
  assert.equal(r.status, 200);
  assert.equal(called, false);
});

test('strips CRLF header injection characters before dispatch', async () => {
  resetRateLimiterForTesting();
  let captured = null;
  const r = await processContactRequest(
    {
      name: 'Alice\r\nBcc: evil@example.com',
      email: 'alice@example.com',
      subject: 'Hello\r\nX-Injected: 1',
      message: 'Valid defensive test message.',
    },
    '203.0.113.12',
    { dispatcher: async (d) => { captured = d; return { ok: true }; } }
  );
  assert.equal(r.status, 200);
  assert.ok(!captured.name.includes('\r') && !captured.name.includes('\n'));
  assert.ok(!captured.subject.includes('\r') && !captured.subject.includes('\n'));
});

test('prevents duplicate rapid submissions with 409', async () => {
  resetRateLimiterForTesting();
  const opts = { dispatcher: async () => ({ ok: true }), now: 1_000_000 };
  const payload = { name: 'Alice', email: 'alice@example.com', subject: 'Dup', message: 'Same payload test.' };
  const first = await processContactRequest(payload, '203.0.113.13', opts);
  const second = await processContactRequest(payload, '203.0.113.13', { ...opts, now: 1_005_000 });
  assert.equal(first.status, 200);
  assert.equal(second.status, 409);
});

test('enforces rate limit with 429 and Retry-After', async () => {
  resetRateLimiterForTesting();
  let last;
  for (let i = 0; i < 9; i++) {
    last = await processContactRequest(
      { name: 'Alice', email: 'alice@example.com', subject: `Msg ${i}`, message: `Unique message number ${i}` },
      '203.0.113.14',
      { dispatcher: async () => ({ ok: true }), now: 2_000_000 + i * 1000 }
    );
  }
  assert.equal(last.status, 429);
  assert.ok(Number(last.headers['Retry-After']) > 0);
});

test('rejects localhost Origin when VERCEL_ENV is production', async () => {
  const prev = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = 'production';
  try {
    const res = mockRes();
    await handler(
      mockReq({
        headers: {
          origin: 'http://localhost:5173',
          'content-type': 'application/json',
        },
        body: { name: 'Alice', email: 'alice@example.com', subject: 'Local', message: 'Prod origin test.' },
      }),
      res
    );
    assert.equal(res.statusCode, 403);
  } finally {
    if (prev === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prev;
  }
});

test('vercel.json includes enforced defensive headers and strict script-src CSP', async () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8'));
  const globalRule = cfg.headers.find((h) => h.source === '/(.*)');
  assert.ok(globalRule, 'Expected global /(.*) header rule');
  const map = Object.fromEntries(globalRule.headers.map((h) => [h.key, h.value]));
  assert.equal(map['X-Content-Type-Options'], 'nosniff');
  assert.equal(map['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(map['X-Frame-Options'], 'DENY');
  assert.ok(map['Permissions-Policy'].includes('camera=()'));
  const csp = map['Content-Security-Policy'];
  assert.ok(csp, 'Expected enforced Content-Security-Policy header');
  const scriptSrc = (csp.match(/script-src[^;]*/i) || [''])[0];
  assert.ok(!scriptSrc.includes("'unsafe-inline'"), 'script-src must not allow unsafe-inline');
  assert.ok(!scriptSrc.includes("'unsafe-eval'"), 'script-src must not allow unsafe-eval');
  assert.ok(csp.includes("frame-ancestors 'none'"));
  assert.ok(csp.includes("base-uri 'self'"));
  assert.ok(csp.includes("form-action 'self'"));
});

async function main() {
  const results = [];
  for (const t of tests) {
    await t.fn();
    results.push({ name: t.name, status: 'PASS' });
  }
  console.log(JSON.stringify({ totalTests: tests.length, passed: results.length, results }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
