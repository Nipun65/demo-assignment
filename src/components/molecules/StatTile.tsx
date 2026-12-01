import { Card } from '../atoms/Card';

type Props = { label: string; value: string; now: number | null; before: number | null; hint?: string; comparable?: boolean };

/** For all three numbers shown here, going up is bad. */
export function StatTile({ label, value, now, before, hint, comparable = true }: Props) {
  const change = now !== null && before ? (now - before) / before : null;
  const tone = change === null || Math.abs(change) < 0.05 ? 'flat' : change > 0 ? 'bad' : 'ok';

  return (
    <Card>
      <p className="muted">{label}</p>
      <p className="stat">{value}</p>
      {comparable && (
        <p className={`delta delta-${tone}`}>
          {change === null ? 'No earlier period to compare' : `${change > 0 ? '▲' : '▼'} ${Math.abs(change * 100).toFixed(0)}% vs previous period`}
        </p>
      )}
      {hint && <p className="muted small">{hint}</p>}
    </Card>
  );
}
