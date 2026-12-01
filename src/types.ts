export type Summary = { requests: number; errors: number; errorRate: number | null; p95: number | null; cost: number | null };
export type ServiceRow = Summary & { service: string; region: string; days: number; previousErrorRate: number | null };
export type DailyRow = Summary & { date: string };
export type Alert = { service: string; extraErrors: number; reasons: { metric: 'errorRate' | 'p95'; before: number; now: number }[] };
export type Issue = { type: string; date: string; service: string; action: string };
export type Filters = { service: string; from: string; to: string };
export type Dashboard = {
  range: { from: string; to: string; first: string; last: string; previous: { from: string; to: string } | null };
  services: string[];
  summary: Summary;
  previous: Summary | null;
  slowest: { service: string; p95: number } | null;
  daily: DailyRow[];
  perService: ServiceRow[];
  alerts: Alert[];
  issues: Issue[];
};
