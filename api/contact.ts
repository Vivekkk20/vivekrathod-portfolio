import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { Resend } from 'resend';

export interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot field
}

export interface ContactProcessResult {
  status: number;
  body: {
    ok: boolean;
    message?: string;
    error?: string;
    field?: 'name' | 'email' | 'subject' | 'message';
  };
  headers?: Record<string, string>;
}

export type EmailDispatchResult =
  | { ok: true; messageId?: string }
  | { ok: false; status: number; error: string };

export type EmailDispatcher = (data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) => Promise<EmailDispatchResult>;

const DEFAULT_RECIPIENT = 'vr6011171@gmail.com';
const DEFAULT_RESEND_FROM = 'onboarding@resend.dev';
const EMAILJS_ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
const SUCCESS_MESSAGE = 'Your message has been sent successfully. Thank you for contacting me!';
const DELIVERY_UNAVAILABLE_MESSAGE =
  'Unable to send your message automatically right now. Please try again shortly or email vr6011171@gmail.com directly.';
const MAX_BODY_BYTES = 16 * 1024; // 16 KB max payload
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_SENDS = 8; // Max successful deliveries per IP per window
const RATE_LIMIT_MAX_ATTEMPTS = 20; // Max provider API attempts per IP per window (protects quota on retries)
const DUPLICATE_SUBMISSION_WINDOW_MS = 60 * 1000; // 60 seconds dedup for identical submissions

const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// Best-effort per-instance sliding window tracking (never penalizes 400/503 responses)
const successfulSendLog = new Map<string, number[]>();
const providerAttemptLog = new Map<string, number[]>();
const recentDuplicateSignatures = new Map<string, number>();

export function resetRateLimiterForTesting(): void {
  successfulSendLog.clear();
  providerAttemptLog.clear();
  recentDuplicateSignatures.clear();
}

function stripHeaderControlChars(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

function sanitizeMessageBody(value: string): string {
  return value.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getClientIp(req: IncomingMessage): string {
  // Prefer Vercel's edge-assigned x-real-ip header before falling back to x-forwarded-for
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function pruneMapTimestamps(store: Map<string, number[]>, windowStart: number): void {
  if (store.size <= 500) return;
  store.forEach((timestamps, key) => {
    const active = timestamps.filter((ts) => ts > windowStart);
    if (active.length === 0) {
      store.delete(key);
    } else {
      store.set(key, active);
    }
  });
}

function inspectRateLimit(
  ip: string,
  now = Date.now()
): { allowed: boolean; retryAfterSec: number; sendCount: number; attemptCount: number } {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recentSends = (successfulSendLog.get(ip) || []).filter((ts) => ts > windowStart);
  const recentAttempts = (providerAttemptLog.get(ip) || []).filter((ts) => ts > windowStart);

  successfulSendLog.set(ip, recentSends);
  providerAttemptLog.set(ip, recentAttempts);

  if (recentSends.length >= RATE_LIMIT_MAX_SENDS) {
    const oldest = recentSends[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return {
      allowed: false,
      retryAfterSec,
      sendCount: recentSends.length,
      attemptCount: recentAttempts.length,
    };
  }

  if (recentAttempts.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    const oldest = recentAttempts[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    return {
      allowed: false,
      retryAfterSec,
      sendCount: recentSends.length,
      attemptCount: recentAttempts.length,
    };
  }

  return {
    allowed: true,
    retryAfterSec: 0,
    sendCount: recentSends.length,
    attemptCount: recentAttempts.length,
  };
}

function recordProviderAttempt(ip: string, now = Date.now()): void {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (providerAttemptLog.get(ip) || []).filter((ts) => ts > windowStart);
  recent.push(now);
  providerAttemptLog.set(ip, recent);
  pruneMapTimestamps(providerAttemptLog, windowStart);
}

function recordSuccessfulSend(ip: string, signature: string, now = Date.now()): void {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (successfulSendLog.get(ip) || []).filter((ts) => ts > windowStart);
  recent.push(now);
  successfulSendLog.set(ip, recent);
  pruneMapTimestamps(successfulSendLog, windowStart);

  recentDuplicateSignatures.set(signature, now);
  if (recentDuplicateSignatures.size > 500) {
    const dupCutoff = now - DUPLICATE_SUBMISSION_WINDOW_MS;
    recentDuplicateSignatures.forEach((ts, key) => {
      if (ts <= dupCutoff) {
        recentDuplicateSignatures.delete(key);
      }
    });
  }
}

function buildSubmissionSignature(
  ip: string,
  data: { email: string; subject: string; message: string }
): string {
  return crypto
    .createHash('sha256')
    .update(`${ip}\n${data.email.toLowerCase()}\n${data.subject}\n${data.message}`)
    .digest('hex');
}

function isRecentDuplicate(signature: string, now = Date.now()): boolean {
  const previousTs = recentDuplicateSignatures.get(signature);
  if (previousTs === undefined) return false;
  if (now - previousTs < DUPLICATE_SUBMISSION_WINDOW_MS) {
    return true;
  }
  recentDuplicateSignatures.delete(signature);
  return false;
}

function buildEmailContent(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const textBody = [
    'New Portfolio Contact Form Submission',
    '====================================',
    '',
    `From / Visitor Name: ${data.name}`,
    `Visitor Email: ${data.email}`,
    `Subject: ${data.subject}`,
    '',
    'Message:',
    data.message,
  ].join('\n');

  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safeSubject = escapeHtml(data.subject);
  const safeMessage = escapeHtml(data.message).replace(/\n/g, '<br />');

  const htmlBody = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; color: #0B192C; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #E5ECF5; border-radius: 12px; background-color: #FFFFFF;">
      <h2 style="margin: 0 0 16px; font-size: 18px; color: #0066FF;">New Portfolio Contact Inquiry</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #65758B; width: 170px;">From / Visitor Name:</td>
          <td style="padding: 8px 0; color: #0B192C;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #65758B;">Visitor Email:</td>
          <td style="padding: 8px 0;"><a href="mailto:${safeEmail}" style="color: #0066FF; text-decoration: none;">${safeEmail}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #65758B;">Subject:</td>
          <td style="padding: 8px 0; color: #0B192C;">${safeSubject}</td>
        </tr>
      </table>
      <div style="padding: 16px; background-color: #F7FAFF; border: 1px solid #E5ECF5; border-radius: 8px; font-size: 14px; line-height: 1.6; color: #17243A;">
        <div style="font-weight: 600; color: #65758B; margin-bottom: 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em;">Message</div>
        <div>${safeMessage}</div>
      </div>
    </div>
  `.trim();

  return { textBody, htmlBody };
}

function getConfiguredEmailProvider(): 'emailjs' | 'resend' | null {
  const serviceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim();
  const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();

  if (serviceId && templateId && publicKey) {
    return 'emailjs';
  }
  if (process.env.RESEND_API_KEY?.trim()) {
    return 'resend';
  }
  return null;
}

async function dispatchEmailWithEmailJS(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<EmailDispatchResult> {
  const serviceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim();
  const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();
  const privateKey = process.env.EMAILJS_PRIVATE_KEY?.trim();

  if (!serviceId || !templateId || !publicKey) {
    console.error('[contact-api] Incomplete EmailJS configuration.');
    return { ok: false, status: 503, error: DELIVERY_UNAVAILABLE_MESSAGE };
  }

  const recipient = (process.env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT).trim();
  const payload: Record<string, unknown> = {
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    template_params: {
      to_email: recipient,
      to_name: 'Vivek Rathod',
      from_name: data.name,
      from_email: data.email,
      reply_to: data.email,
      subject: data.subject,
      message: data.message,
      // Common aliases so standard EmailJS templates work immediately
      name: data.name,
      email: data.email,
      title: data.subject,
    },
  };

  if (privateKey) {
    payload.accessToken = privateKey;
  }

  try {
    const response = await fetch(EMAILJS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    const responseText = await response.text().catch(() => '');
    if (!response.ok) {
      console.error('[contact-api] EmailJS rejected send:', {
        status: response.status,
      });

      if (response.status === 429) {
        return {
          ok: false,
          status: 503,
          error: 'The email delivery service is temporarily busy. Please try again in a few moments or email vr6011171@gmail.com directly.',
        };
      }

      if (response.status === 401 || response.status === 403) {
        return {
          ok: false,
          status: 502,
          error: 'Email delivery could not be authorized by the mail service right now. Please email vr6011171@gmail.com directly.',
        };
      }

      return {
        ok: false,
        status: 502,
        error: 'Unable to send your message right now. Please try again shortly or email vr6011171@gmail.com directly.',
      };
    }

    return { ok: true, messageId: responseText || 'emailjs-ok' };
  } catch (err) {
    console.error('[contact-api] EmailJS request failed:', err instanceof Error ? err.message : 'Unknown error');
    return {
      ok: false,
      status: 502,
      error: 'Network error communicating with the email service. Please try again shortly.',
    };
  }
}

async function dispatchEmailWithResend(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<EmailDispatchResult> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (!resendApiKey) {
    console.error('[contact-api] Missing RESEND_API_KEY environment variable.');
    return {
      ok: false,
      status: 503,
      error: DELIVERY_UNAVAILABLE_MESSAGE,
    };
  }

  const recipient = (process.env.CONTACT_TO_EMAIL || DEFAULT_RECIPIENT).trim();
  const fromAddress = (
    process.env.RESEND_FROM_EMAIL ||
    process.env.CONTACT_FROM_EMAIL ||
    DEFAULT_RESEND_FROM
  ).trim();
  const formattedFrom = fromAddress.includes('<')
    ? fromAddress
    : `Vivek Rathod Portfolio <${fromAddress}>`;
  const { textBody, htmlBody } = buildEmailContent(data);
  const mailSubject = `[Portfolio Contact] ${data.subject}`;

  try {
    const resend = new Resend(resendApiKey);
    const { data: sentData, error } = await resend.emails.send({
      from: formattedFrom,
      to: [recipient],
      replyTo: data.email,
      subject: mailSubject,
      text: textBody,
      html: htmlBody,
    });

    if (error || !sentData?.id) {
      const statusCode = error?.statusCode ?? null;
      console.error('[contact-api] Resend rejected send:', {
        statusCode,
        name: error?.name || 'UnknownError',
        message: error?.message || 'No message id returned',
      });

      if (statusCode === 429) {
        return {
          ok: false,
          status: 503,
          error: 'The email delivery service is temporarily busy. Please try again in a few moments or email vr6011171@gmail.com directly.',
        };
      }

      if (statusCode === 401 || statusCode === 403) {
        return {
          ok: false,
          status: 502,
          error: 'Email delivery could not be authorized by the mail service right now. Please email vr6011171@gmail.com directly.',
        };
      }

      return {
        ok: false,
        status: 502,
        error: 'Unable to send your message right now. Please try again shortly or email vr6011171@gmail.com directly.',
      };
    }

    return { ok: true, messageId: sentData.id };
  } catch (err) {
    console.error('[contact-api] Resend request failed:', err instanceof Error ? err.message : 'Unknown error');
    return {
      ok: false,
      status: 502,
      error: 'Network error communicating with the email service. Please try again shortly.',
    };
  }
}

export async function processContactRequest(
  rawPayload: unknown,
  clientIp: string,
  options?: { dispatcher?: EmailDispatcher; now?: number }
): Promise<ContactProcessResult> {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return {
      status: 400,
      body: { ok: false, error: 'Invalid request payload.' },
    };
  }

  const payload = rawPayload as ContactPayload;

  // Honeypot spam check: silently succeed without dispatching if hidden bot field is filled
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return {
      status: 200,
      body: { ok: true, message: SUCCESS_MESSAGE },
    };
  }

  const rawName = typeof payload.name === 'string' ? stripHeaderControlChars(payload.name) : '';
  const rawEmail = typeof payload.email === 'string' ? stripHeaderControlChars(payload.email) : '';
  const rawSubject = typeof payload.subject === 'string' ? stripHeaderControlChars(payload.subject) : '';
  const rawMessage = typeof payload.message === 'string' ? sanitizeMessageBody(payload.message) : '';

  if (rawName.length < 2) {
    return {
      status: 400,
      body: { ok: false, field: 'name', error: 'Please enter your full name (at least 2 characters).' },
    };
  }
  if (rawName.length > 100) {
    return {
      status: 400,
      body: { ok: false, field: 'name', error: 'Full name must be 100 characters or fewer.' },
    };
  }

  if (!rawEmail || rawEmail.length > 254 || !STRICT_EMAIL_REGEX.test(rawEmail)) {
    return {
      status: 400,
      body: { ok: false, field: 'email', error: 'Please enter a valid email address (e.g. you@example.com).' },
    };
  }

  if (rawSubject.length < 2) {
    return {
      status: 400,
      body: { ok: false, field: 'subject', error: 'Please enter a subject (at least 2 characters).' },
    };
  }
  if (rawSubject.length > 150) {
    return {
      status: 400,
      body: { ok: false, field: 'subject', error: 'Subject must be 150 characters or fewer.' },
    };
  }

  if (rawMessage.length < 5) {
    return {
      status: 400,
      body: { ok: false, field: 'message', error: 'Please enter a message (at least 5 characters).' },
    };
  }
  if (rawMessage.length > 5000) {
    return {
      status: 400,
      body: { ok: false, field: 'message', error: 'Message must be 5,000 characters or fewer.' },
    };
  }

  const provider = options?.dispatcher ? 'custom' : getConfiguredEmailProvider();
  if (!provider) {
    console.error(
      '[contact-api] Missing email provider configuration (set EMAILJS_SERVICE_ID + EMAILJS_TEMPLATE_ID + EMAILJS_PUBLIC_KEY + EMAILJS_PRIVATE_KEY, or RESEND_API_KEY).'
    );
    return {
      status: 503,
      body: {
        ok: false,
        error: DELIVERY_UNAVAILABLE_MESSAGE,
      },
    };
  }

  const now = options?.now ?? Date.now();
  const signature = buildSubmissionSignature(clientIp, {
    email: rawEmail,
    subject: rawSubject,
    message: rawMessage,
  });

  // Prevent accidental duplicate sends (e.g. rapid double-clicks/retries right after a success)
  if (isRecentDuplicate(signature, now)) {
    return {
      status: 409,
      body: {
        ok: false,
        error: 'Your message was just sent. Please wait a moment before submitting the same message again.',
      },
    };
  }

  const rate = inspectRateLimit(clientIp, now);
  if (!rate.allowed) {
    console.warn('[contact-api] Rate limit exceeded:', {
      sendCount: rate.sendCount,
      attemptCount: rate.attemptCount,
      retryAfterSec: rate.retryAfterSec,
    });
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      body: {
        ok: false,
        error: 'You have reached the temporary message limit for your connection. Please wait a few minutes or email vr6011171@gmail.com directly.',
      },
    };
  }

  recordProviderAttempt(clientIp, now);

  const dispatch: EmailDispatcher =
    options?.dispatcher ??
    (provider === 'emailjs' ? dispatchEmailWithEmailJS : dispatchEmailWithResend);
  const result = await dispatch({
    name: rawName,
    email: rawEmail,
    subject: rawSubject,
    message: rawMessage,
  });

  if (result.ok === false) {
    return {
      status: result.status,
      body: { ok: false, error: result.error },
    };
  }

  recordSuccessfulSend(clientIp, signature, now);

  return {
    status: 200,
    body: {
      ok: true,
      message: SUCCESS_MESSAGE,
    },
  };
}

function isAllowedOrigin(req: IncomingMessage): boolean {
  const secFetchSite = req.headers['sec-fetch-site'];
  if (typeof secFetchSite === 'string' && secFetchSite === 'cross-site') {
    return false;
  }

  const origin = req.headers['origin'];
  if (typeof origin !== 'string' || !origin.trim()) {
    // Non-browser clients / same-origin requests without Origin header
    return true;
  }

  try {
    const parsed = new URL(origin);
    const hostname = parsed.hostname.toLowerCase();
    const env = process.env.VERCEL_ENV;
    const isProd = hostname === 'vivekrathod-portfolio.vercel.app';
    const isPreview =
      env !== 'production' &&
      hostname.startsWith('vivekrathod-portfolio-') &&
      hostname.endsWith('-nits15.vercel.app');
    const isLocal =
      env !== 'production' &&
      (hostname === 'localhost' || hostname === '127.0.0.1');
    return (isProd || isPreview || isLocal) && (parsed.protocol === 'https:' || isLocal);
  } catch {
    return false;
  }
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const maybeParsed = (req as IncomingMessage & { body?: unknown }).body;
    if (maybeParsed !== undefined) {
      if (typeof maybeParsed === 'string') {
        if (Buffer.byteLength(maybeParsed, 'utf8') > MAX_BODY_BYTES) {
          reject(new Error('PAYLOAD_TOO_LARGE'));
          return;
        }
        try {
          resolve(JSON.parse(maybeParsed));
        } catch {
          reject(new Error('INVALID_JSON'));
        }
        return;
      }
      try {
        if (Buffer.byteLength(JSON.stringify(maybeParsed), 'utf8') > MAX_BODY_BYTES) {
          reject(new Error('PAYLOAD_TOO_LARGE'));
          return;
        }
      } catch {
        reject(new Error('INVALID_JSON'));
        return;
      }
      resolve(maybeParsed);
      return;
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        aborted = true;
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (aborted) return;
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(body));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(
      res,
      405,
      { ok: false, error: 'Method not allowed.' },
      { Allow: 'POST' }
    );
    return;
  }

  if (!isAllowedOrigin(req)) {
    sendJson(res, 403, { ok: false, error: 'Forbidden origin.' });
    return;
  }

  const contentType = String(req.headers['content-type'] || '');
  if (!contentType.toLowerCase().includes('application/json')) {
    sendJson(res, 415, { ok: false, error: 'Content-Type must be application/json.' });
    return;
  }

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(req);
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { ok: false, error: 'Request payload is too large.' });
      return;
    }
    sendJson(res, 400, { ok: false, error: 'Invalid JSON request body.' });
    return;
  }

  const result = await processContactRequest(parsedBody, getClientIp(req));
  sendJson(res, result.status, result.body, result.headers);
}
