import fs from 'node:fs';
import path from 'node:path';
import { SITE_URL } from './config.mjs';
import { runTechnicalAudit } from './technical.mjs';
import { runSearchConsoleAudit } from './search-console.mjs';
import { runBingAudit } from './bing.mjs';
import { runPageSpeedAudit } from './pagespeed.mjs';
import { runGithubHealthAudit } from './github-health.mjs';
import { compareSnapshots } from './compare.mjs';
import { buildDailyMarkdown, buildWeeklyMarkdown } from './report.mjs';
import { processAlerts } from './alerts.mjs';
import { getIsoWeek, redactSecrets, todayIsoDate } from './utils.mjs';

function parseArgs(argv) {
  const modeArg = argv.find((a) => a.startsWith('--mode='));
  const mode = modeArg ? modeArg.split('=')[1] : 'daily';
  const dryRun = argv.includes('--dry-run');
  return { mode: mode === 'weekly' ? 'weekly' : 'daily', dryRun };
}

function readJsonIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const { mode, dryRun } = parseArgs(process.argv.slice(2));
  const now = new Date();
  const date = todayIsoDate(now);
  const weekLabel = getIsoWeek(now);
  const outRoot = path.resolve('seo-monitoring');
  const baseline = readJsonIfExists(path.join(outRoot, 'baseline.json'));
  const previousSnapshot = readJsonIfExists(path.join(outRoot, 'previous.json'));
  const comparisonReference = previousSnapshot
    ? {
        recordedAt: previousSnapshot.date,
        gsc: previousSnapshot.searchConsole?.dataAvailable
          ? {
              totalImpressions: previousSnapshot.searchConsole.totals28d?.impressions ?? null,
              totalClicks: previousSnapshot.searchConsole.totals28d?.clicks ?? null,
              exactNamePosition: previousSnapshot.searchConsole.exactName28d?.position ?? null,
            }
          : baseline?.gsc || null,
        technical: {
          sitemapUrlCount: previousSnapshot.technical?.sitemapUrlCount ?? baseline?.technical?.sitemapUrlCount ?? null,
        },
      }
    : baseline;

  const [technical, searchConsole, bing, pagespeed, githubHealth] = await Promise.all([
    runTechnicalAudit(),
    runSearchConsoleAudit({ runInspections: mode === 'weekly' || process.env.SENTINEL_RUN_INSPECTIONS === 'true' }),
    runBingAudit(),
    runPageSpeedAudit({ enabled: mode === 'weekly', includeCertifications: mode === 'weekly' }),
    runGithubHealthAudit(),
  ]);

  const rawFindings = [
    ...(technical.findings || []),
    ...(searchConsole.findings || []),
    ...(bing.findings || []),
    ...(pagespeed.findings || []),
    ...(githubHealth.findings || []),
  ];

  const comparison = compareSnapshots({ technical, searchConsole }, comparisonReference);
  const findings = [...rawFindings, ...comparison.warnings];

  const hasCritical = findings.some((f) => f.severity === 'critical');
  const overallStatus = hasCritical ? 'critical' : findings.length > 0 ? 'warning' : 'healthy';

  const snapshot = {
    date,
    collectedAt: now.toISOString(),
    mode,
    dryRun,
    siteUrl: SITE_URL,
    overallStatus,
    baseline,
    technical,
    searchConsole,
    bing,
    pagespeed,
    githubHealth,
    comparison,
    findings,
  };

  const dailyMd = buildDailyMarkdown(snapshot);
  const weeklyMd = mode === 'weekly' ? buildWeeklyMarkdown(snapshot, weekLabel) : null;

  const alertSummary = await processAlerts({ findings, dryRun });
  snapshot.alerts = alertSummary;

  if (!dryRun) {
    fs.mkdirSync(path.join(outRoot, 'history'), { recursive: true });
    fs.mkdirSync(path.join(outRoot, 'reports'), { recursive: true });
    fs.mkdirSync(path.join(outRoot, 'weekly'), { recursive: true });

    fs.writeFileSync(path.join(outRoot, 'latest.json'), JSON.stringify(snapshot, null, 2));
    fs.writeFileSync(path.join(outRoot, 'history', `${date}.json`), JSON.stringify(snapshot, null, 2));
    fs.writeFileSync(path.join(outRoot, 'reports', `${date}.md`), dailyMd);
    if (weeklyMd) {
      fs.writeFileSync(path.join(outRoot, 'weekly', `${weekLabel}.md`), weeklyMd);
    }
  }

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${weeklyMd || dailyMd}\n`);
  }

  console.log(redactSecrets(weeklyMd || dailyMd));
  console.log(
    JSON.stringify({
      overallStatus,
      dryRun,
      mode,
      routesOk: `${technical.routesOk}/${technical.routesTotal}`,
      findingsCount: findings.length,
      criticalCount: alertSummary.criticalCount,
      gscStatus: searchConsole.status,
      bingStatus: bing.status,
      psiStatus: pagespeed.status,
    })
  );

  // Only fail workflow exit code if a critical WEBSITE regression occurred (never for missing optional API keys)
  if (hasCritical && !dryRun) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[seo-sentinel] fatal:', redactSecrets(err.message));
  process.exit(1);
});
