import { useState } from 'react';
import { useDashboard } from '../api/useDashboard';
import { AlertPanel } from '../components/organisms/AlertPanel';
import { DataNotes } from '../components/organisms/DataNotes';
import { FilterBar } from '../components/organisms/FilterBar';
import { ServiceTable } from '../components/organisms/ServiceTable';
import { StatRow } from '../components/organisms/StatRow';
import { TrendCharts } from '../components/organisms/TrendCharts';
import { DashboardLayout } from '../components/templates/DashboardLayout';
import type { Filters } from '../types';
import { shortDate } from '../utils/format';

export function DashboardPage() {
  const [filters, setFilters] = useState<Filters>({ service: '', from: '', to: '' });
  const { data, error } = useDashboard(filters);
  const select = (service: string) => setFilters({ ...filters, service });

  if (!data) return <main><p role="status">{error || 'Loading…'}</p></main>;

  return (
    <DashboardLayout
      subtitle={`Showing ${shortDate(data.range.from)} to ${shortDate(data.range.to)}. Latest data: ${shortDate(data.range.last)}.`}
      filters={<FilterBar filters={filters} range={data.range} services={data.services} onChange={setFilters} />}
    >
      {error && <p role="alert" className="delta-bad">{error}</p>}
      <AlertPanel alerts={data.alerts} end={data.range.to} onSelect={select} />
      <StatRow data={data} service={filters.service} />
      <TrendCharts daily={data.daily} service={filters.service} />
      <ServiceTable rows={data.perService} alerts={data.alerts} onSelect={select} />
      <DataNotes issues={data.issues} />
    </DashboardLayout>
  );
}
