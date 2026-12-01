import type { ReactNode } from 'react';

export const DashboardLayout = ({ subtitle, filters, children }: { subtitle: string; filters: ReactNode; children: ReactNode }) => (
  <main>
    <header>
      <h1>Service health</h1>
      <p className="muted">{subtitle}</p>
    </header>
    {filters}
    {children}
  </main>
);
