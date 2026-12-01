import type { Dashboard } from '../../types';
import { count, money, ms, percent } from '../../utils/format';
import { StatTile } from '../molecules/StatTile';

export function StatRow({ data, service }: { data: Dashboard; service: string }) {
  const { summary, previous, slowest } = data;
  const gaps = data.issues.some((i) => i.type === 'missing day' || i.type === 'conflicting row');

  return (
    <div className="grid-3">
      <StatTile label="Error rate" value={percent(summary.errorRate)} now={summary.errorRate} before={previous?.errorRate ?? null} hint={`${count(summary.errors)} failed of ${count(summary.requests)} requests`} />
      {service ? (
        <StatTile label="Typical daily p95 latency" value={ms(summary.p95)} now={summary.p95} before={previous?.p95 ?? null} hint="Median of the daily p95 values" />
      ) : (
        <StatTile label="Slowest service (typical p95)" value={ms(slowest?.p95 ?? null)} now={null} before={null} comparable={false} hint={slowest?.service} />
      )}
      <StatTile label="Spend" value={money(summary.cost)} now={summary.cost} before={previous?.cost ?? null} hint={gaps ? 'Careful: a service-day is missing from this range or the one before' : 'Total for the selected range'} />
    </div>
  );
}
