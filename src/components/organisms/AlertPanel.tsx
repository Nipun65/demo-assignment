import type { Alert } from '../../types';
import { shortDate } from '../../utils/format';
import { Card } from '../atoms/Card';
import { AlertItem } from '../molecules/AlertItem';

export function AlertPanel({ alerts, end, onSelect }: { alerts: Alert[]; end: string; onSelect: (s: string) => void }) {
  return (
    <Card title="Needs attention">
      <p className="muted small">7 days to {shortDate(end)} compared with the 7 days before.</p>
      {alerts.length ? (
        <ul>{alerts.map((a) => <AlertItem key={a.service} alert={a} onSelect={onSelect} />)}</ul>
      ) : (
        <p>Nothing crossed the warning thresholds. (At least 14 days of history are needed for a full comparison.)</p>
      )}
    </Card>
  );
}
