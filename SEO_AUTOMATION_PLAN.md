# SEO Sentinel — Autonomous Monitoring & Reporting Plan

> **Status:** Planning & Feasibility Assessment Only *(Prepared on Day 15 — December 24, 2026)*  
> **Scheduled Implementation:** December 31, 2026  
> **Autonomous Activation:** January 1, 2027  
> **Target Property:** `https://vivekrathod-portfolio.vercel.app/` (`Vivekkk20/vivekrathod-portfolio`)

## 1. Purpose & Guardrails

**SEO Sentinel** is a planned, zero-cost, read-only monitoring workflow that keeps track of search indexing, technical SEO health, performance, and historical trends for Vivek Rathod's portfolio **without requiring daily manual prompts** or leaving a local computer turned on.

### Hard Boundaries
- **Monitor, report, and recommend only** — it will **never** automatically edit production source code, redeploy Vercel, submit unchanged IndexNow URLs, or modify external profiles.
- **Zero paid dependencies** — relies exclusively on free-tier official APIs and GitHub Actions minutes for public repositories.
- **No policy violations** — zero CAPTCHA bypassing, zero unauthorized scraping, zero artificial traffic, and zero fabricated rankings.
- **No credentials committed** — all keys/tokens live exclusively in GitHub Actions Secrets (`least privilege`).

---

## 2. Recommended Architecture (Runs While PC Is Off)

Running **SEO Sentinel** via **GitHub Actions** (`schedule` cron + `workflow_dispatch`) inside `Vivekkk20/vivekrathod-portfolio` provides completely serverless, PC-off execution on GitHub-hosted `ubuntu-latest` runners (free for public repositories).

```text
GitHub Actions Cron (e.g., Daily Technical Health / Weekly Full SEO Digest)
  ├── 1. Technical & Asset Checks (HTTP 200, canonical, meta, JSON-LD, sitemap, robots, llms.txt, favicon, portrait, broken links)
  ├── 2. Official Search APIs (GSC Search Analytics, GSC URL Inspection, Bing Webmaster API)
  ├── 3. Performance Lab Check (Google PageSpeed Insights API — CrUX + Lighthouse JSON)
  ├── 4. Historical Diff Engine (Compare latest snapshot vs committed JSON baseline in repo or release artifact)
  └── 5. Reporting & Alerts (Write weekly Markdown digest + open/update GitHub Issue on critical regression or send email/webhook)
```

---

## 3. Integration Feasibility Matrix

| Integration | API Availability | Auth Requirements | Free-Tier Limits & Quotas | Required Permissions | Runs While PC Is Off? | Limitations / Manual Setup Needed |
| --- | --- | --- | --- | --- | --- | --- |
| **GSC Search Analytics API** (`searchconsole.googleapis.com`) | Official & stable (v1/v3) | Google Cloud Service Account JSON key **or** OAuth2 refresh token | 1,200 queries/min per project (plenty for daily/weekly checks); free | Add Service Account email (`...iam.gserviceaccount.com`) as **Restricted** user on GSC property | **Yes** (GitHub Actions) | One-time Google Cloud project creation + enabling Search Console API + adding Service Account in GSC UI. Data has standard 2–3 day reporting lag. |
| **GSC URL Inspection API** (`urlInspection.index.inspect`) | Official & stable (v1) | Same Service Account JSON key | 2,000 queries/day per site, 600/min; free | **Restricted** or **Full** user on GSC property | **Yes** (GitHub Actions) | Read-only (checks index status, last crawl time, canonical, mobile/rich results). **Cannot** trigger "Request Indexing" via API. |
| **Bing Webmaster API** (`ssl.bing.com/webmaster/api.svc`) | Official & stable (JSON/REST) | Bing Webmaster API Key (generated in Bing WMT Settings → API Access) | Generous free read quota (tens of thousands/day for verified sites) | Verified owner key scoped to `vivekrathod-portfolio.vercel.app` | **Yes** (GitHub Actions) | One-time API key copy into GitHub Secret (`BING_WEBMASTER_API_KEY`). Mirrors Bing WMT data; cannot fix Bing-side transient live-inspection processor errors. |
| **Website Availability & Uptime** | Native HTTP `fetch()` | None | Unlimited (keep polling modest, e.g. daily/6h) | None | **Yes** (GitHub Actions) | Checks HTTP status, TTFB, TLS response, redirect chains across all 15 canonical routes. |
| **Canonical & Meta Validation** | Native HTML parser (Node `cheerio` / regex) | None | Unlimited | None | **Yes** (GitHub Actions) | Verifies exact 1 `<meta name="description">` (≤160 chars on `/`), `<link rel="canonical">`, no stray `noindex`, GSC/Bing verification tags. |
| **Sitemap, `robots.txt` & `llms.txt` Check** | Native HTTP `fetch()` + XML parser | None | Unlimited | None | **Yes** (GitHub Actions) | Verifies `HTTP 200`, valid XML, `15` expected `<loc>` entries, `Sitemap:` directive in `robots.txt`, non-empty `llms.txt`, and IndexNow key file body. |
| **Structured Data (`JSON-LD`) Validation** | Native `JSON.parse` + schema invariants | None | Unlimited | None | **Yes** (GitHub Actions) | Validates syntax, `@id` continuity (`#person`), `sameAs` URLs, ISO-8601 `dateModified`, `WebSite`/`Person`/`ProfilePage`/`ItemList`. Note: structural check != Google Rich Results guarantee. |
| **Broken Link Detection** | Native HTTP `HEAD`/`GET` crawler | None | Unlimited (rate-limit external domains politely) | None | **Yes** (GitHub Actions) | Checks internal links and key external URLs (GitHub, portfolio assets). Some hosts (e.g., LinkedIn `999`) block headless requests — whitelist known anti-bot domains as *skip/warn*. |
| **Performance Monitoring (PageSpeed Insights API)** | Official Google PSI v5 API | Optional free API key (higher quota) | Free: up to 25,000 queries/day with free key (400/100s) | Google Cloud API key restricted to PSI API | **Yes** (GitHub Actions) | Lab Lighthouse scores vary run-to-run; pair with **manual** Vercel Speed Insights RES field data reviews (Vercel Web Analytics/Speed Insights read API requires Pro or manual dashboard check on Hobby). |
| **Historical Ranking & Indexing Comparisons** | Local JSON snapshots (`reports/seo-history/`) | None | Free (repo storage; tiny KB/week JSON files) | `contents: write` on repo (or GitHub Actions Artifact) | **Yes** (GitHub Actions) | Compares Day-over-Day / Week-over-Week deltas for clicks, impressions, avg position, indexed URLs, and Lighthouse scores. |
| **Automated Weekly Reports** | Markdown generator + GitHub Job Summary / committed report | Default `GITHUB_TOKEN` | Free | `contents: write` (if committing) or `issues: write` | **Yes** (GitHub Actions) | Writes clean weekly Markdown table + deltas in `reports/weekly-YYYY-WW.md` and/or posts a single rolling GitHub Issue comment. |
| **Critical Issue Notifications** | GitHub Issues / email notification (via repo Watch) or optional Slack/Discord webhook | Default `GITHUB_TOKEN` (no extra secret for Issues!) | Free | `issues: write` | **Yes** (GitHub Actions) | Fires only on critical regressions (e.g., route != 200, missing canonical, missing GSC/Bing tag, accidental `noindex`, JSON-LD parse error, drop in indexed pages). Zero spam when healthy. |

---

## 4. AI Search Visibility (ChatGPT, Claude, Gemini) — Honest Feasibility

**Critical Distinction:** **API-generated LLM answers are NOT equivalent to consumer search results.**  
Calling OpenAI, Anthropic, or Gemini APIs tests model recall or API-side grounding — it does **not** replicate what an unrelated signed-out user sees in `chatgpt.com`, `claude.ai`, or `gemini.google.com/app` (different ranking stacks, UI citation chips, favicons, personalization, and caching).

| Platform | Automated Consumer Search Option? | Free-Tier API Option? | Recommended Approach for Jan 2027 |
| --- | --- | --- | --- |
| **ChatGPT Search** (`chatgpt.com`) | **No official public API** matching consumer UI citations. Automated headless browser scraping violates ToS / hits anti-bot. | Paid API only (`gpt-*` with `web_search` tool); no recurring free tier. | Keep **manual monthly/bi-weekly spot checks** (6 fresh temporary chats) triggered by a gentle reminder in the weekly GitHub report. |
| **Claude Web Search** (`claude.ai`) | **No official public API** matching consumer web UI. Login-walled. | Paid API only (`web_search` tool); no recurring free tier. | Keep **manual monthly/bi-weekly spot checks** (6 fresh incognito chats). Focus upstream effort on external authority & Bing/Google indexation. |
| **Google Gemini** (`gemini.google.com`) | **No official public API** matching consumer UI link chips. | **Yes — Google AI Studio free tier** exists for Gemini models (with rate limits; Google Search grounding quota varies by model/tier). | Optional low-frequency diagnostic check only — always label output explicitly as **`API (not consumer UI)`**. Keep manual consumer UI spot checks for true link-chip verification. |
| **Google Organic / AI Mode** | **No free official SERP API**; automated scraping triggers HTTP `429` `/sorry/` reCAPTCHA. | Use **GSC Search Analytics API** for exact-name impressions, clicks, and average position! | Rely on **GSC API** for automated ranking trends (completely ToS-safe and zero CAPTCHA) + occasional manual signed-out Google checks. |

---

## 5. Planned Secret & Configuration Checklist (Create on Dec 31, 2026)

Do **not** create these yet — listed here strictly for Dec 31 readiness:
1. `GSC_SERVICE_ACCOUNT_JSON` — Minimal Google Cloud Service Account JSON with **Restricted** read-only access on `https://vivekrathod-portfolio.vercel.app/` in Google Search Console.
2. `BING_WEBMASTER_API_KEY` — Read-only API key from Bing Webmaster Tools (`Settings → API Access`).
3. `PAGESPEED_API_KEY` *(optional)* — Free Google Cloud API key restricted exclusively to `pagespeedonline.googleapis.com`.
4. `ALERT_WEBHOOK_URL` *(optional)* — Discord/Slack webhook URL if instant phone alerts are preferred over GitHub Issue email notifications (GitHub Issues work out-of-the-box with zero extra secrets via default `GITHUB_TOKEN`).

---

## 6. Post-Redesign & Security-Hardened Monitoring Additions (`Updated Dec 25, 2026`)

Following the **Sage + Tide** redesign, updated studio portrait, strict enforced **Content-Security-Policy**, and **Contact API** hardening (`8f78f93`), **SEO Sentinel** will additionally monitor:
- **CSP & Security Headers:** Assert enforced `Content-Security-Policy` (no `'unsafe-inline'`/`'unsafe-eval'` in `script-src`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, and `Permissions-Policy` on `/` and `/api/contact`.
- **Prerendered Content Integrity:** Confirm all `15` canonical routes return meaningful non-empty static HTML (`textLen > 1000`), `<h1>`, self-referencing canonical, zero `noindex`, and zero intro overlay leak (`Initializing system`).
- **Portrait & Asset Accessibility:** Verify `HTTP 200`, byte sizes, and MIME types for `/images/vivek-portrait.jpg`, `/images/vivek-portrait.webp`, `/images/vivek-portrait-480.webp`, `/og-image.png`, `cert-csf.jpg`, and all `10` skill logos.
- **Intro Animation & CWV Monitoring:** Track lab Lighthouse **LCP, FCP, TBT, CLS** and `renderBlocking` items across runs to ensure the 8-second Globe-to-VR intro and Google Fonts loading never cause unexpected regressions (without weakening CSP or removing the animation).
- **Certification Structure Check:** Confirm `Featured Certifications` on `/` includes exactly 5 items (`Certified Cloud Security Fundamentals (CSF)` #1) and `/certifications` exposes all `24` credentials including `Deloitte — Cyber Job Simulation`.

## 7. Final Timeline & Execution Schedule

- **December 29, 2026:** Complete Day 20 optimization phase.
- **December 30, 2026:** Final comprehensive pre-automation audit.
- **December 31, 2026:** Build, test, and deploy **SEO Sentinel** (GitHub Actions + secrets + alerts).
- **January 1, 2027:** Begin autonomous monitoring without daily manual prompts.

**Cron Cadence (Starting Jan 1, 2027):**
- **Daily (`09:00 IST`, cron `30 3 * * *`):** Lightweight technical health, security headers, CSP, prerender integrity, portrait, and route check. Opens a GitHub Issue **only** if a critical regression occurs.
- **Weekly (Monday `09:30 IST`, cron `0 4 * * 1`):** Full digest combining GSC Search Analytics (`7d` vs prior `7d` + exact-name `"vivek rathod"` query), GSC URL Inspection (5 priority identity pages), Bing Webmaster API stats, PageSpeed Insights scores, broken-link check, and a concise manual checklist reminder for ChatGPT/Claude/Gemini/Vercel Speed Insights.


---

## 8. Final Implementation Checklist (Prepared Day 18 — Dec 27, 2026)

> **Do NOT create credentials or build the bot before December 31, 2026.**

| Checklist Item | Specification | Automation Type |
| --- | --- | --- |
| **1. Required API Credentials** | Google Cloud Service Account JSON (Search Console API read-only); Bing Webmaster API Key (read-only); optional Google PSI API key | Automated (GitHub Actions) |
| **2. Authentication Methods** | Service Account **Restricted** user on GSC property; API key header for Bing WMT; default `GITHUB_TOKEN` for Issues/commits | Automated |
| **3. GitHub Actions Secrets** | `GSC_SERVICE_ACCOUNT_JSON`, `BING_WEBMASTER_API_KEY`, optional `PAGESPEED_API_KEY`, optional `ALERT_WEBHOOK_URL` | Stored in GitHub Secrets only |
| **4. Minimum Permissions** | `contents: write` (only for `reports/seo-history/` JSON/MD snapshots) + `issues: write` (critical regression alerts only); **no** Vercel deploy token | Least privilege |
| **5. Workflow Schedules** | Daily `09:00 IST` (`30 3 * * *`) technical/CSP/route health; Weekly Mon `09:30 IST` (`0 4 * * 1`) full digest + historical diff | Serverless (PC can be off) |
| **6. Report Storage** | Committed tiny JSON snapshots + weekly Markdown summaries under `reports/seo-history/` | Repo history |
| **7. Notification Delivery** | Open/comment on a GitHub Issue **only** on critical failure (HTTP ≠ 200, missing canonical/GSC/Bing tag, CSP weakening, `noindex`, JSON-LD error, indexed-page drop); email via repo Watch or optional webhook | Zero spam when healthy |
| **8. Failure Handling** | Non-zero exit on unexpected fetch/schema error; retry transient `5xx`/`429` with backoff; mark anti-bot domains (LinkedIn `999`) as *skip/warn*; never auto-modify production code | Safe fail-closed |
| **9. Free-Tier Usage Limits** | GitHub Actions public repo (unlimited standard runners); GSC API `1,200 q/min`; URL Inspection `2,000 q/day`; PSI API `25,000 q/day` with free key | `$0 / month` |
| **10. Fully Automated vs. Manual** | **Automated:** 15-route uptime, CSP/headers, canonical/meta/JSON-LD, sitemap/robots/`llms.txt`/IndexNow/portrait/favicon, GSC Search Analytics + URL Inspection, Bing WMT API, PSI lab CWV, historical diffs, alerts.<br>**Manual Spot Checks:** Consumer UI answers on ChatGPT Search, Claude, Google Gemini, Google AI Mode, Bing Copilot, and Vercel Hobby Speed Insights field data. | Honest split |
| **11. Manual Setup Needed on Dec 31** | Create GCP Service Account + add as Restricted GSC user; copy Bing WMT API key; add GitHub Secrets; run one dry-run `workflow_dispatch`; confirm clean activation for **January 1, 2027**. | One-time setup |


---

## 9. Final Implementation Specification (Prepared Day 20 — Dec 29, 2026)

> **Build Date:** December 31, 2026 | **Activation:** January 1, 2027 | **Operating Cost Target:** `$0/month` (free-tier APIs + GitHub Actions for public repo).  
> **Guardrail:** Monitor, report, and recommend **only** — never auto-edit production SEO, source code, or security headers. **Do not build or create credentials before Dec 31.**

### A. Proposed Directory Structure & Scripts
```text
.github/workflows/
  seo-sentinel-daily.yml       # Daily 09:00 IST (cron: "30 3 * * *")
  seo-sentinel-weekly.yml      # Weekly Mon 09:30 IST (cron: "0 4 * * 1")
scripts/sentinel/
  check-health.mjs             # 15 routes, 404, canonicals, meta, JSON-LD, prerender, CSP/headers, assets, IndexNow key
  fetch-gsc.mjs                # GSC Search Analytics (7d vs prior 7d + "vivek rathod") & URL Inspection (5 priority URLs)
  fetch-bing.mjs               # Bing Webmaster API stats (read-only)
  fetch-psi.mjs                # Google PageSpeed Insights v5 (mobile & desktop lab CWV)
  check-gh-automation.mjs      # Verify latest Sync Profile README & Contribution Snake runs
  compare-and-report.mjs       # Historical diff + Markdown weekly digest + GitHub Issue deduplicated alert
reports/seo-history/
  latest.json                  # Rolling baseline snapshot
  weekly-YYYY-WW.md            # Archived weekly reports
```

### B. Automation Classification Matrix
| Task | Classification | Notes |
| --- | --- | --- |
| Uptime (`15` routes + `404`), canonicals, meta, JSON-LD, prerender, portrait/assets, CSP/headers, `sitemap.xml`/`robots.txt`/`llms.txt`/IndexNow key | **Fully automated** | Zero secrets needed |
| GitHub Actions health (`Sync README` + `Snake`) | **Fully automated** | Uses default `GITHUB_TOKEN` |
| Historical diffs, weekly MD report, deduplicated GitHub Issue alerts | **Fully automated** | Rolling issue label `seo-sentinel-alert` prevents duplicate spam |
| GSC Search Analytics + URL Inspection | **Automated with credentials** | Requires `GSC_SERVICE_ACCOUNT_JSON` (Restricted read-only) |
| Bing Webmaster API stats | **Automated with credentials** | Requires `BING_WEBMASTER_API_KEY` |
| PageSpeed Insights v5 lab CWV | **Automated with credentials** | Optional free `PAGESPEED_API_KEY` (`25,000 q/day`) |
| External link health (GitHub, portfolio) | **Partially automated** | Anti-bot hosts (LinkedIn `999`, THM `429`) marked `skip/warn` |
| Consumer ChatGPT, Gemini, Google AI Mode, Copilot & Vercel Hobby Speed Insights field data | **Manual verification required** | Weekly digest appends a short reminder checklist; **never** presented as automated UI scraping |

### C. Credentials, Permissions, Schedules & Failure Handling
- **Secrets (Dec 31 only):** `GSC_SERVICE_ACCOUNT_JSON`, `BING_WEBMASTER_API_KEY`, optional `PAGESPEED_API_KEY`, optional `ALERT_WEBHOOK_URL`.
- **Least-Privilege Permissions:** `contents: write` (only to commit tiny JSON/MD under `reports/seo-history/`) + `issues: write` (alerts only). **Zero Vercel deploy tokens.**
- **Schedules (UTC / IST):** Daily `30 3 * * *` (`09:00 IST`) | Weekly `0 4 * * 1` (`Mon 09:30 IST`).
- **Retry & Alert Dedup:** Exponential backoff retry (`2×`) on transient `5xx`/`429`; update a single open `seo-sentinel-alert` issue instead of opening duplicates; auto-close when regression resolves.
- **Acceptance Criteria (Dec 31 Test Plan):** Dry-run `workflow_dispatch` succeeds with zero source mutations, catches a simulated bad canonical/missing CSP header, produces a valid Markdown summary, deduplicates repeat alerts, and exits `0` when healthy.

### D. December 30 Final Audit & December 31 Implementation Checklists
- **Dec 30 Final Audit:** Confirm no regressions on `7f1c9d6`; optionally approve `/expertise?cat=...` internal link cleanup & `/certifications` `a11y` fixes; review external authority launch approval (`Dev.to` / `Hashnode` / `Gravatar` / `Peerlist`).
- **Dec 31 Sentinel Build:** Create GCP Service Account (Restricted GSC user), copy Bing WMT API key, add GitHub Secrets, commit `scripts/sentinel/*` + both workflow YAMLs, run `workflow_dispatch` dry-run, confirm healthy green run for **January 1, 2027** activation.


---

## 10. Implementation Completed (`2026-12-31`)

- **Implemented Files:** `scripts/sentinel/*` (`config`, `utils`, `technical`, `search-console`, `bing`, `pagespeed`, `github-health`, `compare`, `report`, `alerts`, `run`, `tests/sentinel.test.mjs`), `seo-monitoring/baseline.json`, `seo-monitoring/README.md`, `.github/workflows/seo-sentinel-daily.yml`, and `.github/workflows/seo-sentinel-weekly.yml`.
- **Verification:** `16/16` offline tests passed; existing `typecheck`, `12/12` contact API tests, and `9/9` README sync tests passed; live read-only daily dry-run passed (`15/15` routes, `12/12` assets, `7/7` security headers, `5/5` simulated crawlers, `0` criticals, `1` expected `/expertise?cat=` warning).
- **Activation Schedule:** Daily `09:00 IST` (`30 3 * * *` UTC) and Weekly Monday `09:30 IST` (`0 4 * * 1` UTC) starting **January 1, 2027**.
- **Optional Next Step (User):** Add `GSC_SERVICE_ACCOUNT_JSON`, `BING_WEBMASTER_API_KEY`, and/or `PAGESPEED_API_KEY` in GitHub Actions secrets when ready to enable those API modules.
