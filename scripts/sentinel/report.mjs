import { redactSecrets } from './utils.mjs';

export function buildDailyMarkdown(snapshot) {
  const { technical, searchConsole, bing, pagespeed, githubHealth, comparison, findings, baseline } =
    snapshot;
  const lines = [];
  lines.push(`# SEO Sentinel Daily Report — ${snapshot.date}`);
  lines.push('');
  lines.push(`- **Collected At (UTC):** \`${snapshot.collectedAt}\``);
  lines.push(`- **Mode:** \`${snapshot.mode}\` | **Dry Run:** \`${snapshot.dryRun}\``);
  lines.push(`- **Overall Status:** **${snapshot.overallStatus.toUpperCase()}**`);
  lines.push(`- **Site:** ${snapshot.siteUrl}`);
  lines.push('');
  lines.push('## Module Status');
  lines.push('| Module | Status | Summary |');
  lines.push('| --- | --- | --- |');
  lines.push(
    `| Technical & Security | \`${technical.status}\` | Routes \`${technical.routesOk}/${technical.routesTotal}\`, Assets \`${technical.assetsOk}/${technical.assetsTotal}\`, 404=\`${technical.notFoundStatus}\`, Sitemap=\`${technical.sitemapUrlCount}\` |`
  );
  lines.push(
    `| Google Search Console | \`${searchConsole.status}\` | ${searchConsole.dataAvailable ? `28d: ${searchConsole.totals28d?.impressions ?? 'N/A'} imp / ${searchConsole.totals28d?.clicks ?? 'N/A'} clicks` : searchConsole.reason || 'Unavailable'} |`
  );
  lines.push(
    `| Bing Webmaster API | \`${bing.status}\` | ${bing.dataAvailable ? `InIndex: ${bing.latestCrawl?.inIndex ?? 'N/A'}` : bing.reason || 'Unavailable'} |`
  );
  lines.push(
    `| PageSpeed Insights (Lab) | \`${pagespeed.status}\` | ${pagespeed.dataAvailable ? pagespeed.results.map((r) => `${r.strategy}:${r.perfScore}`).join(', ') : pagespeed.reason || 'Unavailable'} |`
  );
  lines.push(
    `| GitHub Automation | \`${githubHealth.status}\` | Backlink=\`${githubHealth.hasPortfolioBacklink ?? 'N/A'}\`, ASCII=\`${githubHealth.asciiPortraitOk ?? 'N/A'}\` |`
  );
  lines.push('');

  if (technical.securityHeaders) {
    lines.push('## Security Headers Snapshot');
    for (const [k, v] of Object.entries(technical.securityHeaders)) {
      lines.push(`- \`${k}\`: ${v ? 'PASS' : 'FAIL'}`);
    }
    lines.push('');
  }

  lines.push('## Simulated Crawler Accessibility');
  lines.push(`_${technical.crawlerChecksNote}_`);
  for (const c of technical.crawlerResults || []) {
    lines.push(`- \`${c.name}\`: HTTP \`${c.status}\` (${c.blocked ? 'BLOCKED' : 'OK'})`);
  }
  lines.push('');

  lines.push('## Findings & Alerts');
  if (!findings.length) {
    lines.push('- No warnings or critical regressions detected.');
  } else {
    for (const f of findings) {
      lines.push(`- **[${f.severity.toUpperCase()}] ${f.title}**: ${f.detail} _(${f.recommendation})_`);
    }
  }
  lines.push('');

  if (baseline?.geo) {
    lines.push(`## Preserved Manual GEO Baseline (Last Verified: ${baseline.geo.lastVerifiedDate})`);
    lines.push('- *Consumer AI UIs are not scraped or faked. Verify manually.*');
    lines.push(`- Google Images bare \`"Vivek Rathod"\`: **#${baseline.geo.googleImagesBareName}** (best #${baseline.geo.googleImagesBest})`);
    lines.push(`- ChatGPT recognition: **${baseline.geo.chatgptRecognition}** | Direct citations: **${baseline.geo.chatgptCitations}**`);
    lines.push(`- Google Gemini recognition: **${baseline.geo.geminiRecognition}** | Direct citations: **${baseline.geo.geminiCitations}**`);
    lines.push(`- Google AI Mode direct citations: **${baseline.geo.googleAiModeCitations}**`);
    lines.push('');
  }

  if (comparison?.gscComparison?.impressions28d?.current != null) {
    lines.push('## Baseline Comparison');
    lines.push(`- 28d Impressions: ${comparison.gscComparison.impressions28d.current} (vs baseline ${comparison.gscComparison.impressions28d.baseline ?? 'N/A'})`);
    lines.push(`- 28d Clicks: ${comparison.gscComparison.clicks28d.current} (vs baseline ${comparison.gscComparison.clicks28d.baseline ?? 'N/A'})`);
    lines.push('');
  }

  return redactSecrets(lines.join('\n'));
}

export function buildWeeklyMarkdown(snapshot, weekLabel) {
  const daily = buildDailyMarkdown(snapshot);
  const checklist = [
    '',
    `## Weekly Manual Verification Checklist (${weekLabel})`,
    '- [ ] Google Search (`pws=0`): check bare `"Vivek Rathod"` and `"Who is Vivek Rathod?"`',
    '- [ ] Google Images: verify dark-blazer studio portrait remains Top 5 for bare `"Vivek Rathod"`',
    '- [ ] ChatGPT Search (fresh temporary chats): run 6 standard identity queries (check ADYPU Netlify & mirror absence)',
    '- [ ] Google Gemini (fresh temporary chats): confirm recognition & direct citation chips',
    '- [ ] Google AI Mode (`udm=50`): check direct portfolio citations',
    '- [ ] Vercel Speed Insights (Hobby UI): review Desktop & Mobile RES field data',
    '- [ ] Review any open `seo-sentinel-alert` GitHub Issues',
    '',
    '> _Note: Claude is excluded from this monitoring system._',
    '',
  ].join('\n');
  return `${daily}\n${checklist}`;
}
