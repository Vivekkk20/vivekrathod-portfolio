# SEO Sentinel — Operational Guide

**SEO Sentinel** is a zero-cost-target, read-only monitoring system running on GitHub Actions (`ubuntu-latest`) for **https://vivekrathod-portfolio.vercel.app/**. It operates independently of any local computer and **never** modifies website source code, security headers, or production deployments.

> **Claude is completely excluded from this system.**  
> **Scheduled monitoring begins January 1, 2027.**

## Architecture
- **Scripts:** `scripts/sentinel/` (zero extra npm dependencies — uses Node 22+ built-in `fetch`, `node:crypto`, and `node:test`).
- **Baseline:** `seo-monitoring/baseline.json` (actual Day 20 — Dec 29, 2026 records).
- **Workflows:**
  - `.github/workflows/seo-sentinel-daily.yml` — **Daily `09:00 IST` (`30 3 * * *` UTC)**: technical SEO, security headers, CSP, assets, simulated crawlers, GitHub automation health, optional GSC/Bing APIs, deduplicated critical GitHub Issue alerts.
  - `.github/workflows/seo-sentinel-weekly.yml` — **Monday `09:30 IST` (`0 4 * * 1` UTC)**: adds weekly GSC URL Inspections, PageSpeed Insights v5 lab checks (`/` mobile/desktop + `/certifications` desktop), consolidated Markdown digest, and manual GEO verification checklist.
- **Storage:** Uploaded as **90-day GitHub Actions artifacts** (`seo-sentinel-daily-*` / `seo-sentinel-weekly-*`) + GitHub Step Summary. Reports are **not** committed to `main` so they never trigger Vercel production builds or README sync loops.

## Optional Credentials (GitHub Actions Secrets)
All optional API secrets fail gracefully to `status: disabled` when omitted:
1. **`GSC_SERVICE_ACCOUNT_JSON`** *(optional, free)* — Google Cloud Service Account JSON granted **Restricted** read-only access to `https://vivekrathod-portfolio.vercel.app/` in Google Search Console (uses `webmasters.readonly` scope via RSA-SHA256 JWT; never commits keys).
2. **`BING_WEBMASTER_API_KEY`** *(optional, free)* — Read-only API key from Bing Webmaster Tools (`Settings → API Access`).
3. **`PAGESPEED_API_KEY`** *(optional, free)* — Google Cloud API key restricted to PageSpeed Insights v5 API (25,000 q/day free quota).

## Alerts & Recovery
- Critical regressions (homepage non-200, accidental `noindex`, sitemap/robots failure, domain canonical mismatch, missing `Person` JSON-LD, missing verification tags, weakened CSP, missing security headers, simulated crawler blocks, 2+ consecutive `sync-profile-readme` failures) open a GitHub Issue labeled `seo-sentinel` + `seo-sentinel-alert`.
- Issues are **deduplicated** using hidden HTML fingerprint comments (`<!-- sentinel:critical:<id> -->`) and **auto-close** with a recovery comment when cleared.
- API authentication or quota errors raise **warnings only** — they are never treated as website outages.

## Running Manually & Dry-Run Mode
- **Local tests:** `node --test scripts/sentinel/tests/sentinel.test.mjs`
- **Local dry-run (no alerts, no file writes):** `node scripts/sentinel/run.mjs --mode=daily --dry-run`
- **GitHub Actions:** `Actions → SEO Sentinel Daily/Weekly → Run workflow` (toggle `dry_run: true` for safe validation).

## Pausing / Disabling & Credential Rotation
- **Pause:** Go to `Actions → SEO Sentinel Daily` (or `Weekly`) → `⋯ → Disable workflow`.
- **Rotate secrets:** Update the secret in `Settings → Secrets and variables → Actions`; revoke the old key in Google Cloud / Bing WMT.

## Known Limitations & Cost
- **Target cost:** `$0/month` (GitHub Actions public repo runners + free-tier official APIs).
- **Consumer AI UIs (ChatGPT Search, Gemini, Google AI Mode) & Vercel Hobby Speed Insights field data** cannot be reliably automated through free official APIs; the weekly report includes a concise manual checklist instead of scraping or faking results.
- GitHub Actions `schedule` cron runs may experience modest start delays and public-repo inactivity pauses after 60 days without commits.
