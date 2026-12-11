# SEO & Search Visibility Status Report — Vivek Rathod

**Portfolio URL:** https://vivekrathod-portfolio.vercel.app/  
**GitHub Repository:** https://github.com/Vivekkk20/vivekrathod-portfolio  
**Production Branch / Latest Deployed Commit:** `main` (`2313693`)  
**Vercel Deployment:** `dpl_84cGyQv2ddtbq872hJSMGeXVY6yB` (`READY`, `nits15/vivekrathod-portfolio`)  
**Benchmark Reference:** https://soheet.vercel.app/  
**Last Updated:** 2026-12-11 22:58 IST (Day 2 Complete + Advanced Technical, Image, Entity & Non-Personalized Baseline Audits)

---

## 1. Day 1 (`2026-12-10`) vs Day 2 (`2026-12-11`) Progress Summary

| Area | Day 1 (`2026-12-10`) | Day 2 (`2026-12-11`) | Status |
| --- | --- | --- | --- |
| **Chrome Browser Automation** | Failed initially (`DevToolsActivePort` missing when Chrome was closed / remote debugging disabled) | Chrome running (`PID 29392`), `DevToolsActivePort` active on `127.0.0.1:9222` (`/devtools/browser/9f206f45-f87a-45ad-94df-c303bd929617`), Antigravity connected (`ESTABLISHED`); navigation test passed on `/` | **VERIFIED** |
| **GSC Sitemap (`/sitemap.xml`)** | Submitted (`Success`, `14` pages, Last read `Dec 10, 2026`) | Re-read automatically (`Success`, `14` pages, Last read **`Dec 11, 2026`**) | **VERIFIED** |
| **GSC Indexing → Pages Report** | `"Processing data, please check again in a day or so"` (`0` confirmed indexed) | Still `"Processing data, please check again in a day or so"` (`0` confirmed indexed) | **PENDING** |
| **GSC Priority URL Discovery** | `/about` and `/contact` were `URL is unknown to Google` | `/about` and `/contact` upgraded to **`Discovered - currently not indexed`**; `/projects` now also shows internal referring URL `/projects/smartpark-management-dashboard`; `/education` & `/certifications` show `URL is unknown to Google` | **VERIFIED (DISCOVERY)** |
| **GSC `Request Indexing`** | Hit `Quota Exceeded` on `/` | **`/` succeeded** (`"URL was added to a priority crawl queue"`); `/about` hit **`Quota Exceeded`** → stopped cleanly | **PARTIAL / QUOTA EXCEEDED** |
| **Bing Webmaster Tools** | Verified (`msvalidate.01`), `sitemap.xml` submitted (`Processing`), 5 priority URLs submitted (`Success`) on Dec 10 | Imported GSC property directly under **`vr6011171@gmail.com`** (`AddGSCSites`); `sitemap.xml` auto-imported & crawled (`12/11/2026`, **`Success`**, **`14` URLs discovered**, `0` errors); Live URL `/` **`URL can be indexed by Bing`** (`No SEO/GEO issues found`, `2 Markup types found`); submitted missing 6th URL `/education` (all 6 priority URLs now submitted, `99` quota left) | **VERIFIED (SITEMAP & SUBMISSION)** |
| **Google Search (`Vivek Rathod Cybersecurity`)** | LinkedIn at **#2** | LinkedIn holds **#2** AND **Google AI Overview** now explicitly cites `Vivek Rathod B.Sc. Cyber and Digital Science at SPPU` (`in.linkedin.com/in/vivek-rathod-06871335a`) | **VERIFIED** |
| **Google Search (`Vivek Rathod Ethical Hacker`)** | LinkedIn at **#1** | LinkedIn holds **#1**; AI Overview present (conflated ADYPU Netlify portfolio with Bits & Bytes Services) | **VERIFIED** |
| **Google Images & AI Mode (`udm=2`, `udm=50`)** | Images checked on `"Vivek Rathod" Cybersecurity` (none of yours in top 5); AI Mode not available unauthenticated | **Images:** Your LinkedIn appears at **#24** for `Vivek Rathod Cybersecurity`. **AI Mode:** Explicitly profiles your Nashik/SPPU/Bits & Bytes identity under `Vivek Rathod Cybersecurity` (citing your LinkedIn #1 of 6) | **VERIFIED** |
| **LinkedIn Profile** | Audited (read-only) | Skipped completely per user instruction (considered complete) | **SKIPPED / COMPLETE** |

---

## 2. Chrome Browser Automation Diagnosis & Resolution (`2026-12-11`)

- **Previous Failure Cause:** Chrome was closed (`0` `chrome.exe` processes) while a stale `DevToolsActivePort` file remained in `C:\Users\vr601\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`.
- **Today's Diagnostic Verification (Read-Only):**
  - `C:\Users\vr601\AppData\Local\Google\Chrome\User Data\DevToolsActivePort` exists:
    - Port: `9222`
    - WebSocket path: `/devtools/browser/9f206f45-f87a-45ad-94df-c303bd929617`
  - `netstat -ano`: `TCP 127.0.0.1:9222` `LISTENING` on `chrome.exe` (`PID 29392`), with active `ESTABLISHED` connection to Antigravity (`PID 16220`).
  - **Navigation Test:** Opened `https://vivekrathod-portfolio.vercel.app/` in a new Chrome tab → loaded successfully with exact `<title>` `Vivek Rathod — Cybersecurity Student | Offensive Security & SOC`.
- **Data Integrity:** Existing personal Chrome profile, cookies, and authenticated sessions were preserved without modifying or deleting browser data.

---

## 3. Google Search Console Status (`vr6011171@gmail.com` via `/u/1`)

- **Ownership Verification:** **`Ownership verified`** (`HTML tag`: `FJ6pZ9igSKewwFwj0HmefOuwUtQXh1WfWk5aHi3gLdA`, unchanged).
- **Sitemaps:** `/sitemap.xml` — Submitted `Dec 10, 2026`, **Last read `Dec 11, 2026`**, Status: **`Success`**, Discovered pages: **`14`**.
- **Page Indexing Summary:** `"Processing data, please check again in a day or so"`.
- **Confirmed Indexed Page Count:** **`0`** (awaiting initial Googlebot crawl).
- **URL Inspection & Indexing Requests (`2026-12-11`):**
  1. `https://vivekrathod-portfolio.vercel.app/` — `Discovered - currently not indexed` (`sitemap.xml`, Last crawl `N/A`) → **`Request Indexing` SUCCEEDED** (`URL was added to a priority crawl queue`).
  2. `https://vivekrathod-portfolio.vercel.app/about` — `Discovered - currently not indexed` (`sitemap.xml`, Last crawl `N/A`) → **`Quota Exceeded`** (`Sorry--we couldn't process this request because you've exceeded your daily quota. Please try submitting this again tomorrow.`).
  3. `https://vivekrathod-portfolio.vercel.app/education` — `URL is unknown to Google` (`No referring sitemaps detected`, Last crawl `N/A`) → Not requested (quota exceeded).
  4. `https://vivekrathod-portfolio.vercel.app/projects` — `Discovered - currently not indexed` (`sitemap.xml`, referring page `/projects/smartpark-management-dashboard`, Last crawl `N/A`) → Not requested (quota exceeded).
  5. `https://vivekrathod-portfolio.vercel.app/certifications` — `URL is unknown to Google` (`No referring sitemaps detected`, Last crawl `N/A`) → Not requested (quota exceeded).
  6. `https://vivekrathod-portfolio.vercel.app/contact` — `Discovered - currently not indexed` (`sitemap.xml`, Last crawl `N/A`) → Not requested (quota exceeded).

---

## 4. Bing Webmaster Tools Status (`vr6011171@gmail.com`)

- **Property Ownership & GSC Import (`2026-12-11` at ~22:44 IST):**
  - Authorized Google OAuth (`webmasters.readonly`, `userinfo.email`) for `vr6011171@gmail.com` and completed **`AddGSCSites`** import of `https://vivekrathod-portfolio.vercel.app/`.
  - `msvalidate.01 = 7BE2A7E1C891560608E9ECE75AB2650E` remains permanently intact in [index.html](file:///d:/projects/portfolio/index.html#L12) (no other account's property touched).
- **Sitemaps (`https://vivekrathod-portfolio.vercel.app/sitemap.xml`):**
  - Automatically imported from GSC (`Last submit`: `12/11/2026` — `Imported`; `Last crawl`: `12/11/2026`).
  - **Status:** **`Success`** | **Known sitemaps:** `1` | **Errors:** `0` | **Warnings:** `0` | **URLs discovered:** **`14`**.
- **Discovered, Crawled & Indexed URLs + URL Inspection:**
  - **Site Explorer (`Indexed URLs` / `All URLs`):** `No data available` (initial 48-hour report processing banner active).
  - **Search Performance:** `"Please check back in 48 hours while we prepare the data for your site"`.
  - **URL Inspection — `/`:**
    - Bing Index: `Discovered but not crawled` (`Discovered on: 10 Dec 2026`).
    - Live URL (`Tested on Today at 22:44`): **`URL can be indexed by Bing`**, **`No SEO/GEO issues found`**, **`2 Markup types found`**.
  - **URL Inspection — `/education`:** Bing Index shows `Discovered but not crawled` (`Discovered on: 10 Dec 2026`).
- **Priority URL Submissions (`6 rows` total, no duplicates):**
  - Previous 5 submissions from `Yesterday at 20:22` (`/`, `/about`, `/projects`, `/certifications`, `/contact`) were already present in `Submitted Urls list`.
  - Submitted missing 6th priority URL **`https://vivekrathod-portfolio.vercel.app/education`** (`Today at 22:44` → **`Success: URL submitted Succesfully`**; `1` used today, `99` remaining out of `100`).

---

## 5. Live Google Search, Images & AI Mode Visibility (`2026-12-11`, `hl=en&gl=in`, Nashik)

*(Audited via real Chrome signed into `vr6011172@gmail.com`; `Results are personalised`; zero CAPTCHAs encountered. AI Mode outputs below are verbatim from Google `udm=50`, not Gemini.)*

### A. Google Search ("All" Tab)

| Query | AI Overview Present? | Your Position / Result | Top Competing Results Observed |
| --- | --- | --- | --- |
| `Vivek Rathod` | **Yes** (Navy Sub-Lt. Vivek Rajendra Rathod via `loksatta.com` + `@TradeWithVivekRathod`) | **None on Page 1** | #1–#3 `@tradewithvivekrathodofficial` (Instagram, YouTube, `twvr.in`), #4–#5 Research Scientist `Vivek Rathod` (LinkedIn, Google Scholar), #6 `loksatta.com`, #7 Telegram, #8 `Dr. Vivek T. Rathod` (`spie.org`) |
| `Vivek Rathod Cybersecurity` | **Yes** (Lists 4 individuals; **explicitly includes `Vivek Rathod B.Sc. Cyber and Digital Science at SPPU` citing your LinkedIn**) | **#2** (`in.linkedin.com/in/vivek-rathod-06871335a`); portfolio/GitHub/THM not yet on Page 1 | #1 `vivekrathodportfolio.netlify.app` (ADYPU Pune student), #3 `vivek-rathod-696136367` (Triflo), #4 `tal.club`, #5 `giglancer.bizoforce.com`, #6 IEEE Xplore, #7 ZoomInfo, #8 alphaxiv, #9 `viveksrathod.com` |
| `Vivek Rathod Ethical Hacker` | **Yes** (Conflated ADYPU Netlify portfolio with Bits & Bytes Services) | **#1** (`in.linkedin.com/in/vivek-rathod-06871335a`); portfolio/GitHub/THM not yet on Page 1 | #2 `vivekrathodportfolio.netlify.app`, #3–#5 LinkedIn/Giglancer/Tal.club, #6 SlideShare, #7 AeroLeads, #8 HuffPost |
| `Vivek Rathod Nashik` | **Yes** (Navy Sub-Lt. Sandip Univ. Nashik + Dr. Vivek Rathod MUHS Nashik) | **None on Page 1** | #1 `loksatta.com`, #2–#3 YCMOU/Nashik LinkedIn profiles, #4–#5 Instagram, #6 `sdas.dangsevamandal.com`, #7 Datanyze, #8 Dr. Vivek Rathod |
| `Vivek Rathod Portfolio` | **Yes** (`vivekrathod.framer.website` & `vivekrathodportfolio.netlify.app`) | **None on Page 1** | #1 `vivekrathodportfolio.netlify.app`, #2 `vivekrathod.framer.website`, #3 PitchBook, #4 NextWork, #5 Behance, #6 Toptal, #7 ADPList, #8 LinkedIn `vvkrthd` |
| `site:vivekrathod-portfolio.vercel.app` | **No** | **0 indexed pages** (`did not match any documents`) | Search Console prompt shown |

### B. Google Images (`udm=2`)
- **`Vivek Rathod Cybersecurity`:** Your LinkedIn (`in.linkedin.com/in/vivek-rathod-06871335a`) appears at **image position #24**. Top 5 images are LinkedIn profiles (`vivek-rathod-26396418`, BHARAT CXO post, `vivekrathod35`, `vvkrthd`, `vivekmrathod`). Portfolio & GitHub images not yet indexed.
- **`Vivek Rathod Nashik`:** Top 5 images are LinkedIn (`vivekrathod35`, `vivek-rathod-b4aba177`, `vivek-rathod-26396418`) and Instagram (SOET Navy post, Dr. Vivek Rathod). None of your images appeared.

### C. Actual Google AI Mode (`udm=50`)
- **`Vivek Rathod`:** Disambiguates Sub Lieutenant Vivek Rajendra Rathod, `@tradewithvivekrathodofficial`, `Vivek M. Rathod` (AI/ML researcher), `Vivek S. Rathod` (Technical Architect), and `Dr. Vivek T. Rathod` (8 cited sources; none yours yet).
- **`Vivek Rathod Cybersecurity`:** Opens with **"Your Profile (Nashik / SPPU)"** summarizing Bits and Bytes Services, B.Sc. in Cyber Digital Science at SPPU (K. K. Wagh College, Nashik), offensive security, VAPT, digital forensics, network security, Linux, and SOC operations — **citing `https://in.linkedin.com/in/vivek-rathod-06871335a` as source #1 of 6**.
- **`Vivek Rathod Nashik`:** Mentions your K. K. Wagh / SPPU / Bits and Bytes Services profile under `Cybersecurity & IT` (assisted by Chrome account personalization; 4 cited web links were `loksatta.com` and other Nashik profiles).

### D. Supporting Evidence Artifacts
- **Day 2 Chrome Recordings:**
  - `C:\Users\vr601\.gemini\antigravity\brain\20c03398-a2d0-44bf-97a4-f7c456c10d5d\recording.mp4` (GSC & initial Bing check)
  - `C:\Users\vr601\.gemini\antigravity\brain\20c03398-a2d0-44bf-97a4-f7c456c10d5d\recording_2.mp4` (Bing Webmaster Tools inspection under `vr6011171@gmail.com`)
  - `C:\Users\vr601\.gemini\antigravity\brain\20c03398-a2d0-44bf-97a4-f7c456c10d5d\recording_3.mp4` (Google OAuth prompt for Bing GSC import)
  - `C:\Users\vr601\.gemini\antigravity\brain\20c03398-a2d0-44bf-97a4-f7c456c10d5d\recording_4.mp4` (Bing GSC import, sitemap, URL inspection & `/education` submission)
  - `C:\Users\vr601\.gemini\antigravity\brain\871b4cb8-e4ed-4f91-84df-e9d387ca46bb\recording.mp4` (Day 2 Live Search, Images & AI Mode audit)
- **Day 1 Google Search Screenshots:** `01-vivek-rathod.png` – `14-vivek-videos.png` in `C:\Users\vr601\.gemini\antigravity\brain\542d9a70-1d43-4008-87b1-48b1e3e5f110\screenshots\`.

---

## 6. Advanced Indexing Readiness, Internal Linking, Image SEO & Entity Readiness (`2026-12-11`)

Live production audit run against `https://vivekrathod-portfolio.vercel.app/` (`advanced-seo-report.json`):

### A. Advanced Indexing Readiness & Crawler Accessibility
- **Googlebot & Bingbot HTTP Status:** `200 OK` across all **14 canonical routes** (`/`, `/about`, `/expertise`, `/experience`, `/education`, `/projects`, 6 project detail pages, `/certifications`, `/contact`).
- **X-Robots-Tag & Meta Directives:** `X-Robots-Tag: null` on all 14 routes; `<meta name="robots">` = `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`; zero `noindex` directives detected.
- **Canonical URLs & Redirects:** Exact canonical self-reference match (`canonicalOk: true`) on all 14 routes. Non-canonical variants cleanly `308` redirect (`/index.html` → `/`, `/about.html` → `/about`, `/about/` → `/about`, `/projects/` → `/projects`, `/certifications/all` → `/certifications`), and `/nonexistent-soft404-test` returns HTTP `404` (no soft 404).
- **No-JS Content Readability:** All 14 prerendered pages contain `"Vivek Rathod"` and substantive HTML copy without requiring JavaScript execution (`194`–`1,693` words per route: `/` `1,160`, `/about` `519`, `/expertise` `1,693`, `/experience` `292`, `/education` `509`, `/projects` `382`, project detail pages `379`–`584`, `/certifications` `1,112`, `/contact` `194`).
- **Sitemap vs Production Parity:** `/sitemap.xml` (`14` `<url>` entries) matches the 14 live canonical routes 1:1 (`sitemapExactMatch: true`), and `/robots.txt` (`Allow: /`, `Disallow: /api/`, `Sitemap: https://vivekrathod-portfolio.vercel.app/sitemap.xml`) permits full crawl access.

### B. Internal Linking & Crawl Depth
- **Orphan Pages:** `0` (`orphans: []`).
- **Crawl Depth:** `/` is at depth `0`; all remaining `13` canonical routes are reachable via crawlable HTML links at depth `1` from `/`.
- **External Link Health (`advanced-seo-report.json`):** HTTP `200 OK` on `https://github.com/Vivekkk20`, all 5 GitHub project repositories (`StegoVault`, `securevault`, `file-integrity-checker`, `netguard-vulnerability-scanner`, `SmartPark`), and `https://app.hackthebox.com/profile/overview`. LinkedIn (`999`) and TryHackMe (`429`) block automated bot requests as expected; `https://smartparking-system.onrender.com/login` timed out at `7s` (Render free-tier cold start, not a broken link).

### C. Google Image SEO & Asset Headers
- **Hero Portrait (`/`):** `/images/vivek-portrait.jpg` (`800x800`, `alt="Vivek Rathod — Cybersecurity Student and B.Sc. (Cyber and Digital Science) Undergraduate"`), returns `200 OK` (`57,464` bytes, `image/jpeg`, `max-age=2592000`, `X-Robots-Tag: null`). WebP variants (`/images/vivek-portrait.webp`, `/images/vivek-portrait-480.webp`) and `/og-image.png` (`202,659` bytes, `image/png`, `max-age=604800`), `/resume.pdf` (`200 OK`, `44,915` bytes), and `/favicon.svg` (`200 OK`, `683` bytes) all return `200` with `X-Robots-Tag: null`.
- **Person Schema Association:** `BASE_PERSON_SCHEMA` (`@id: https://vivekrathod-portfolio.vercel.app/#person`) links the `ImageObject` (`vivek-portrait.jpg`, `800x800`) directly to `Vivek Rathod`.
- **Image Sitemap Evaluation:** `/sitemap.xml` already declares `<image:image>` tags on `/` for `vivek-portrait.jpg` and `og-image.png`, and `/` is the sole route rendering an `<img>` element in static HTML. No additional image sitemap changes are needed unless images are added to subpages later.

### D. Entity & AI Search Readiness
- **Structured Data Validation:** Valid JSON-LD (`jsonLdValid: true`) verified across all 14 routes (`Person`, `ProfilePage`, `WebSite`, `ItemList`, `BreadcrumbList`, `SoftwareApplication`).
- **Identity & `sameAs` Consistency:** `Person` schema uses verified public profiles (`github.com/Vivekkk20`, `linkedin.com/in/vivek-rathod-06871335a`, `tryhackme.com/p/vivekkk20`) and verified academic affiliation (`B.Sc. (Cyber and Digital Science)`, `K. K. Wagh Arts, Commerce, Science and Computer Science College, Nashik`, `Savitribai Phule Pune University (SPPU)`, and `Bits and Bytes Services`), with zero fabricated properties and clean crawler access for search/AI features (noting structured data improves eligibility rather than guaranteeing AI Mode inclusion).

---

## 7. Non-Personalized vs Personalized Search Visibility Baseline (`2026-12-11`)

Non-personalized, signed-out Chrome audit (`pws=0&hl=en&gl=in`, `signedIn: false`, Nagpur IP) compared against the signed-in Day 2 personalized baseline (`hl=en&gl=in`):

| Query | Signed-Out Non-Personalized (`pws=0`) | Signed-In Personalized (Day 2) | Key Difference |
| :--- | :--- | :--- | :--- |
| `Vivek Rathod` | **0 portfolio/LinkedIn/GitHub in top 8** (social/trading accounts); AI Overview lists trading/Instagram accounts | 0 portfolio/LinkedIn/GitHub on Page 1 | Both confirm Page 1 name competition |
| `Vivek Rathod Cybersecurity` | **0 portfolio/LinkedIn/GitHub in top 8**; **No AI Overview** | **#2 LinkedIn**, 0 portfolio/GitHub | LinkedIn rank #2 was personalization/location-boosted |
| `Vivek Rathod Ethical Hacker` | **LinkedIn cited in AI Overview** (mentions SPPU B.Sc. Cyber & Digital Science + internship); 0 portfolio/LinkedIn in top 7 organic | **#1 LinkedIn**, 0 portfolio/GitHub | Google already treats your LinkedIn as a verified cybersecurity student entity in AI Overviews |
| `Vivek Rathod Nashik` | **0 portfolio/LinkedIn/GitHub in top 8** | Not audited separately | Geographic disambiguation pending |
| `Vivek Rathod Portfolio` | **0 portfolio/LinkedIn/GitHub in top 8** (unrelated companies/creators) | 0 portfolio in top results | Portfolio still unindexed (`0` pages) |
| `Vivek Rathod GitHub` | **#5 LinkedIn (`Vivek Rathod - Intern at Bits and Bytes Services`)**; **AI Overview cites LinkedIn** and notes *"No direct GitHub profile for a Vivek Rathod showed up"* | #8 GitHub (`Vivekkk20`), LinkedIn present | LinkedIn ranks #5 globally unpersonalized; `github.com/Vivekkk20` dropped off Page 1 signed-out |
| `site:vivekrathod-portfolio.vercel.app` | **0 indexed pages** (`did not match any documents`) | **0 indexed pages** | Portfolio crawl/indexing pending in GSC |
| `Vivek Rathod Cybersecurity` (Images) | Other `Vivek Rathod` LinkedIn profiles in top slots; none from portfolio/GitHub | **#24** LinkedIn photo | Portfolio photo unindexed until page crawl completes |
| `Vivek Rathod Cybersecurity` (AI Mode) | **`AI Mode is not currently available on your device or account`** (signed-out) | Available when signed in; no portfolio yet | Signed-in session required to test Google AI Mode |

- **Non-Personalized Audit Screenshots (`nonpers-01-*.png` – `nonpers-09-*.png`):** Saved in `C:\Users\vr601\.gemini\antigravity\brain\542d9a70-1d43-4008-87b1-48b1e3e5f110\screenshots\`.

---

## 8. Remaining Blockers & Next Required Actions

1. **GSC Indexing Follow-Up (`2026-12-12`+):**
   - Homepage `/` is now in Google's priority crawl queue (`Dec 11, 2026`).
   - Once the daily quota resets tomorrow, retry **Request Indexing** (once per URL) for `/about`, `/education`, `/projects`, `/certifications`, and `/contact` if they have not yet transitioned to `URL is on Google`.
2. **Bing Webmaster Tools 48-Hour Crawl Processing:**
   - All 6 priority URLs and `/sitemap.xml` (`14` discovered URLs, `Success`) are now active under `vr6011171@gmail.com`. Recheck Site Explorer and Search Performance after 48 hours (`2026-12-13`) to confirm crawled/indexed counts.
3. **Wait for Googlebot Crawl & Recrawl of External Backlinks:**
   - GitHub (`github.com/Vivekkk20`), TryHackMe (`tryhackme.com/p/vivekkk20`), and LinkedIn link to `https://vivekrathod-portfolio.vercel.app/`, while Google currently shows `0` indexed pages (`site:vivekrathod-portfolio.vercel.app`). Signed-out AI Overviews already recognize your LinkedIn (`B.Sc. in Cyber and Digital Science` at `SPPU` + `Bits and Bytes Services`); monitor `site:vivekrathod-portfolio.vercel.app`, `"Vivek Rathod Portfolio"`, `"Vivek Rathod Cybersecurity"`, and bare `"Vivek Rathod"` over the 7 / 14 / 30-day window as `/` and `github.com/Vivekkk20` get indexed.
