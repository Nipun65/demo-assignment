import type { Issue } from '../../types';
import { shortDate } from '../../utils/format';

export function DataNotes({ issues }: { issues: Issue[] }) {
  if (!issues.length) return null;
  return (
    <details className="card">
      <summary>{issues.length} data {issues.length === 1 ? 'issue affects' : 'issues affect'} these numbers or their comparison</summary>
      <ul>
        {issues.map((i, n) => (
          <li key={n}><strong>{shortDate(i.date)} · {i.service}</strong> ({i.type}): {i.action}</li>
        ))}
      </ul>
    </details>
  );
}
