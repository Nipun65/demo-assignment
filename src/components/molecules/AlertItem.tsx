import type { Alert } from '../../types';
import { count, ms, percent } from '../../utils/format';
import { Button } from '../atoms/Button';

export function AlertItem({ alert, onSelect }: { alert: Alert; onSelect: (service: string) => void }) {
  return (
    <li className="alert">
      <div>
        <strong>{alert.service}</strong> is getting worse
        {alert.reasons.map((r) => {
          const format = r.metric === 'errorRate' ? percent : ms;
          return (
            <div key={r.metric}>
              {r.metric === 'errorRate' ? 'Error rate' : 'Typical p95'}: {format(r.before)} → <strong>{format(r.now)}</strong>
            </div>
          );
        })}
        {alert.extraErrors > 0 && <div className="muted">About {count(alert.extraErrors)} more failed requests than at the earlier rate.</div>}
      </div>
      <Button onClick={() => onSelect(alert.service)}>Look at {alert.service}</Button>
    </li>
  );
}
