const isCount = (n) => Number.isInteger(n) && n >= 0;

/** Turns raw rows into one trustworthy row per (date, service), and records every change. */
export function cleanRows(raw) {
  const issues = [];
  const note = (type, row, action) =>
    issues.push({ type, date: row.date, service: row.service, action });
  const byKey = new Map();

  for (const input of raw) {
    const service = String(input.service ?? '').trim().toLowerCase();
    const { date, requests, errors } = input;

    if (!service || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !isCount(requests) || !isCount(errors) || errors > requests) {
      note('invalid row', input, 'Dropped: bad date, service name or counts.');
      continue;
    }

    let cost = Number.isFinite(input.cost_usd) ? input.cost_usd : null;
    const row = {
      date,
      service,
      region: input.region,
      requests,
      errors,
      p95_ms: Number.isFinite(input.p95_ms) && input.p95_ms >= 0 ? input.p95_ms : null,
      cost_usd: cost !== null ? Math.abs(cost) : null,
    };
    const canonicalName = input.service === service;
    const key = `${date}|${service}`;
    const existing = byKey.get(key);

    if (existing) {
      const same = ['region', 'requests', 'errors', 'p95_ms', 'cost_usd'].every((f) => existing.row[f] === row[f]);
      if (same) {
        note('duplicate row', input, 'Dropped the repeat.');
        continue;
      }
      // Two different measurements for one day. Trust the correctly spelled one, never add them.
      const replace = canonicalName && !existing.canonicalName;
      const rejected = replace ? existing.input : input;
      note(
        'conflicting row',
        rejected,
        `Excluded: a second, different row for ${service} on this day (${rejected.requests.toLocaleString('en-US')} requests).`,
      );
      if (!replace) continue;
    }

    byKey.set(key, { row, input, canonicalName });
  }

  // Notes about values are added only for rows that survived.
  for (const { row, input } of byKey.values()) {
    if (input.service !== row.service) note('service name', input, `Renamed to "${row.service}".`);
    if (input.cost_usd < 0) note('negative cost', input, `Read ${input.cost_usd} as ${row.cost_usd} (assumed sign error).`);
    if (row.p95_ms === null) note('missing p95', input, 'Kept the row; left out of latency figures only.');
    if (row.cost_usd === null) note('missing cost', input, 'Kept the row; left out of spend only.');
  }

  const rows = [...byKey.values()]
    .map((v) => v.row)
    .sort((a, b) => a.date.localeCompare(b.date) || a.service.localeCompare(b.service));

  const dates = [...new Set(rows.map((r) => r.date))];
  const services = [...new Set(rows.map((r) => r.service))].sort();
  const missing = [];
  for (const date of dates) {
    for (const service of services) {
      if (!byKey.has(`${date}|${service}`)) {
        missing.push({ date, service });
        note('missing day', { date, service }, 'No data. Not filled in, so totals for this day are low.');
      }
    }
  }

  return { rows, issues, missing, dates, services };
}
