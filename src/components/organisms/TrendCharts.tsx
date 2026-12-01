import type { Dashboard } from '../../types';
import { money, ms, percent } from '../../utils/format';
import { Card } from '../atoms/Card';
import { LineChart } from '../molecules/LineChart';

export function TrendCharts({ daily, service }: { daily: Dashboard['daily']; service: string }) {
  // p95 only means something for one service, so the all-services view shows spend instead.
  const second = service
    ? { title: 'Daily p95 latency', format: ms, points: daily.map((d) => ({ date: d.date, value: d.p95 })) }
    : { title: 'Daily spend', format: money, points: daily.map((d) => ({ date: d.date, value: d.cost })) };

  return (
    <div className="grid-2">
      <Card title="Daily error rate">
        <LineChart label="Daily error rate" format={percent} points={daily.map((d) => ({ date: d.date, value: d.errorRate }))} />
      </Card>
      <Card title={second.title}>
        <LineChart label={second.title} format={second.format} points={second.points} />
      </Card>
    </div>
  );
}
