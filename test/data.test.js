import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanRows } from '../server/clean.js';
import { buildDashboard, summarise } from '../server/metrics.js';

const row = (over = {}) => ({ date: '2026-10-01', service: 'a', region: 'r', requests: 100, errors: 1, p95_ms: 10, cost_usd: 5, ...over });
const real = () => cleanRows(JSON.parse(readFileSync(new URL('../data/service-usage.json', import.meta.url))));

test('drops exact duplicates', () => {
  assert.equal(cleanRows([row(), row()]).rows.length, 1);
});

test('a conflicting misspelt row never overwrites or adds to the correct one', () => {
  for (const input of [[row(), row({ service: 'A', requests: 900 })], [row({ service: 'A', requests: 900 }), row()]]) {
    const { rows, issues } = cleanRows(input);
    assert.deepEqual(rows.map((r) => r.requests), [100]);
    assert.deepEqual(issues.map((i) => i.type), ['conflicting row']);
  }
});

test('fixes negative cost and keeps a missing p95 as unknown, not zero', () => {
  const { rows } = cleanRows([row({ cost_usd: -5, p95_ms: null }), row({ date: '2026-10-02', p95_ms: 30 })]);
  assert.equal(rows[0].cost_usd, 5);
  assert.equal(summarise(rows).p95, 30);
});

test('error rate is weighted by requests', () => {
  assert.equal(summarise([row({ requests: 900, errors: 0 }), row({ requests: 100, errors: 10 })]).errorRate, 0.01);
});

test('real file: 239 clean rows, one gap, and search is the only service flagged', () => {
  const data = real();
  assert.equal(data.rows.length, 239);
  assert.deepEqual(data.missing, [{ date: '2026-10-19', service: 'web-gateway' }]);
  assert.deepEqual(buildDashboard(data).alerts.map((a) => a.service), ['search']);
});

test('no comparison when the previous period is incomplete', () => {
  assert.equal(buildDashboard(real(), { from: '2026-10-01', to: '2026-10-30' }).previous, null);
});
