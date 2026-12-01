import express from 'express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cleanRows } from './clean.js';
import { buildDashboard } from './metrics.js';

const path = (p) => fileURLToPath(new URL(p, import.meta.url));

export function createApp() {
  const data = cleanRows(JSON.parse(readFileSync(path('../data/service-usage.json'), 'utf8')));
  const app = express();

  app.get('/api/dashboard', (req, res) => {
    const { service, from, to } = req.query;
    const first = data.dates[0];
    const last = data.dates.at(-1);
    const badDate = (d) => d !== undefined && !(typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= first && d <= last);

    if (service !== undefined && !data.services.includes(service)) return res.status(400).json({ error: 'Unknown service' });
    if (badDate(from) || badDate(to)) return res.status(400).json({ error: `Dates must be between ${first} and ${last}` });
    if (from && (to ?? last) < from) return res.status(400).json({ error: '"From" must not be after "To"' });

    res.json(buildDashboard(data, { service, from, to }));
  });

  app.use(express.static(path('../dist')));
  return app;
}
