const DAY = 86_400_000;
export const addDays = (date, n) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY) + 1;
const within = (from, to) => (r) => r.date >= from && r.date <= to;
const sum = (rows, field) => rows.reduce((total, r) => total + (r[field] ?? 0), 0);

export function median(values) {
  const v = values.filter((x) => x !== null).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

export function summarise(rows) {
  const requests = sum(rows, 'requests');
  const errors = sum(rows, 'errors');
  return {
    requests,
    errors,
    errorRate: requests ? errors / requests : null,
    // p95s cannot be combined exactly, so this is the median of the daily values.
    p95: median(rows.map((r) => r.p95_ms)),
    cost: rows.length ? Math.round(sum(rows, 'cost_usd') * 100) / 100 : null,
  };
}

const groupBy = (rows, field) =>
  rows.reduce((m, r) => m.set(r[field], [...(m.get(r[field]) ?? []), r]), new Map());

export const THRESHOLDS = { errorRatio: 1.5, errorMinRise: 0.002, p95Ratio: 1.25, p95MinRise: 50 };

/** Compares the 7 days ending on `end` with the 7 days before, so weekdays line up with weekdays. */
export function findAlerts(rows, end) {
  const recentFrom = addDays(end, -6);
  const alerts = [];

  for (const [service, all] of groupBy(rows, 'service')) {
    const recent = all.filter(within(recentFrom, end));
    const before = all.filter(within(addDays(recentFrom, -7), addDays(recentFrom, -1)));
    if (recent.length < 4 || before.length < 4) continue;

    const now = summarise(recent);
    const then = summarise(before);
    const reasons = [];
    if (now.errorRate - then.errorRate >= THRESHOLDS.errorMinRise && now.errorRate >= then.errorRate * THRESHOLDS.errorRatio) {
      reasons.push({ metric: 'errorRate', before: then.errorRate, now: now.errorRate });
    }
    if (now.p95 !== null && then.p95 !== null && now.p95 - then.p95 >= THRESHOLDS.p95MinRise && now.p95 >= then.p95 * THRESHOLDS.p95Ratio) {
      reasons.push({ metric: 'p95', before: then.p95, now: now.p95 });
    }
    if (reasons.length) alerts.push({ service, reasons, extraErrors: Math.round(now.errors - then.errorRate * now.requests) });
  }

  return alerts.sort((a, b) => b.extraErrors - a.extraErrors);
}

export function buildDashboard(data, { service, from, to } = {}) {
  const { rows, dates, services, issues } = data;
  const first = dates[0];
  const last = dates.at(-1);
  const end = to ?? last;
  const start = from ?? (addDays(end, -6) < first ? first : addDays(end, -6));

  const scoped = service ? rows.filter((r) => r.service === service) : rows;
  const current = scoped.filter(within(start, end));

  const length = daysBetween(start, end);
  const prevFrom = addDays(start, -length);
  const prevTo = addDays(start, -1);
  // Only compare when the whole previous period exists.
  const hasPrevious = prevFrom >= first;
  const previous = hasPrevious ? scoped.filter(within(prevFrom, prevTo)) : [];

  const perService = [...groupBy(current, 'service')].map(([name, list]) => ({
    service: name,
    region: list[0].region,
    days: list.length,
    ...summarise(list),
    previousErrorRate: summarise(previous.filter((r) => r.service === name)).errorRate,
  }));

  const slowest = perService.filter((s) => s.p95 !== null).sort((a, b) => b.p95 - a.p95)[0];
  const alerts = findAlerts(scoped, end);

  return {
    range: { from: start, to: end, first, last, previous: hasPrevious ? { from: prevFrom, to: prevTo } : null },
    services,
    summary: summarise(current),
    previous: hasPrevious ? summarise(previous) : null,
    slowest: slowest ? { service: slowest.service, p95: slowest.p95 } : null,
    daily: [...groupBy(current, 'date')].map(([date, list]) => ({ date, ...summarise(list) })),
    perService,
    alerts,
    // Gaps and exclusions that affect what is on screen (either period).
    issues: issues.filter((i) => (!service || i.service?.trim().toLowerCase() === service) && i.date >= (hasPrevious ? prevFrom : start) && i.date <= end),
  };
}
