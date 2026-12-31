function delta(curr, prev) {
  if (curr == null || prev == null) return null;
  return Number((curr - prev).toFixed(2));
}

export function compareSnapshots(current, baseline) {
  const prevGsc = baseline?.gsc || null;
  const currGsc = current?.searchConsole?.dataAvailable ? current.searchConsole : null;

  const gscComparison = {
    impressions28d: {
      current: currGsc?.totals28d?.impressions ?? null,
      baseline: prevGsc?.totalImpressions ?? null,
      delta: delta(currGsc?.totals28d?.impressions, prevGsc?.totalImpressions),
    },
    clicks28d: {
      current: currGsc?.totals28d?.clicks ?? null,
      baseline: prevGsc?.totalClicks ?? null,
      delta: delta(currGsc?.totals28d?.clicks, prevGsc?.totalClicks),
    },
    exactNamePosition: {
      current: currGsc?.exactName28d?.position ?? null,
      baseline: prevGsc?.exactNamePosition ?? null,
      delta: delta(currGsc?.exactName28d?.position, prevGsc?.exactNamePosition),
    },
  };

  const prevTech = baseline?.technical || null;
  const currTech = current?.technical || null;
  const technicalComparison = {
    routesOk: currTech?.routesOk ?? null,
    routesTotal: currTech?.routesTotal ?? null,
    sitemapUrlCount: currTech?.sitemapUrlCount ?? null,
    baselineSitemapUrlCount: prevTech?.sitemapUrlCount ?? null,
  };

  const warnings = [];
  if (
    gscComparison.impressions28d.delta != null &&
    gscComparison.impressions28d.delta < -25
  ) {
    warnings.push({
      id: 'gsc-impressions-drop',
      severity: 'warning',
      title: 'GSC impressions declined versus baseline',
      detail: `Current: ${gscComparison.impressions28d.current}, Baseline: ${gscComparison.impressions28d.baseline}.`,
      recommendation: 'Monitor next weekly cycle to confirm whether decline is sustained.',
    });
  }
  if (
    gscComparison.exactNamePosition.delta != null &&
    gscComparison.exactNamePosition.delta >= 3
  ) {
    warnings.push({
      id: 'gsc-exact-name-pos-drop',
      severity: 'warning',
      title: 'Exact-name "vivek rathod" average position deteriorated',
      detail: `Current: ${gscComparison.exactNamePosition.current}, Baseline: ${gscComparison.exactNamePosition.baseline}.`,
      recommendation: 'Review Search Console query breakdown and competing results.',
    });
  }

  return {
    baselineDate: baseline?.recordedAt || null,
    gscComparison,
    technicalComparison,
    warnings,
  };
}
