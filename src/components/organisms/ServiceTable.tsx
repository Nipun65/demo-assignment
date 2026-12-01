import { useState } from 'react';
import type { Alert, ServiceRow } from '../../types';
import { money, ms, percent } from '../../utils/format';
import { Badge } from '../atoms/Badge';
import { Card } from '../atoms/Card';
import { Input } from '../atoms/Input';

type Props = { rows: ServiceRow[]; alerts: Alert[]; onSelect: (service: string) => void };

export function ServiceTable({ rows, alerts, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const flagged = new Set(alerts.map((a) => a.service));
  const q = query.trim().toLowerCase();
  const visible = rows
    .filter((r) => `${r.service} ${r.region}`.toLowerCase().includes(q))
    .sort((a, b) => Number(flagged.has(b.service)) - Number(flagged.has(a.service)) || (b.errorRate ?? 0) - (a.errorRate ?? 0));

  return (
    <Card title="Services">
      <Input type="search" aria-label="Search by service or region" placeholder="Search service or region" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="scroll">
        <table>
          <thead>
            <tr><th>Service</th><th>Status</th><th>Error rate</th><th>Previous</th><th>Typical p95</th><th>Spend</th></tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.service}>
                <td>
                  <button type="button" className="link" onClick={() => onSelect(r.service)}>{r.service}</button>
                  <div className="muted small">{r.region}</div>
                </td>
                <td>{flagged.has(r.service) ? <Badge tone="bad">Worse</Badge> : <Badge tone="ok">Steady</Badge>}</td>
                <td>{percent(r.errorRate)}</td>
                <td>{percent(r.previousErrorRate)}</td>
                <td>{ms(r.p95)}</td>
                <td>{money(r.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!visible.length && <p className="muted">No service matches “{query}”.</p>}
    </Card>
  );
}
