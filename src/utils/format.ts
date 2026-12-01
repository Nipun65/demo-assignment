export const percent = (v: number | null) => (v === null ? '–' : `${(v * 100).toFixed(2)}%`);
export const ms = (v: number | null) => (v === null ? '–' : `${Math.round(v).toLocaleString('en-US')} ms`);
export const money = (v: number | null) => (v === null ? '–' : `$${v.toLocaleString('en-US', { maximumFractionDigits: 0 })}`);
export const count = (v: number) => v.toLocaleString('en-US');
export const shortDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
