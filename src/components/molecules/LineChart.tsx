import { shortDate } from '../../utils/format';

type Props = { points: { date: string; value: number | null }[]; format: (v: number) => string; label: string };
const W = 480, H = 170, L = 62, R = 12, TOP = 10, BOTTOM = 24;

export function LineChart({ points, format, label }: Props) {
  const known = points.flatMap((p) => (p.value === null ? [] : [p.value]));
  if (!known.length) return <p className="muted">No data for this range.</p>;

  const max = Math.max(...known) * 1.1 || 1;
  const x = (i: number) => (points.length === 1 ? (L + W - R) / 2 : L + (i / (points.length - 1)) * (W - L - R));
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - BOTTOM);
  // A missing value breaks the line instead of being drawn as zero.
  const path = points
    .map((p, i) => (p.value === null ? '' : `${i === 0 || points[i - 1].value === null ? 'M' : 'L'}${x(i)},${y(p.value)}`))
    .join('');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="chart">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={L} x2={W - R} y1={y(max * f)} y2={y(max * f)} className="grid" />
          <text x={L - 6} y={y(max * f) + 4} textAnchor="end">{format(max * f)}</text>
        </g>
      ))}
      <path d={path} className="line" />
      {points.map((p, i) =>
        p.value === null ? null : (
          <circle key={p.date} cx={x(i)} cy={y(p.value)} r={3.5} className="dot">
            <title>{`${shortDate(p.date)}: ${format(p.value)}`}</title>
          </circle>
        ),
      )}
      <text x={L} y={H - 6}>{shortDate(points[0].date)}</text>
      {points.length > 1 && <text x={W - R} y={H - 6} textAnchor="end">{shortDate(points[points.length - 1].date)}</text>}
    </svg>
  );
}
