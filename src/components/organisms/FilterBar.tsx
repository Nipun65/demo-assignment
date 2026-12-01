import type { Dashboard, Filters } from '../../types';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { Select } from '../atoms/Select';
import { Field } from '../molecules/Field';

type Props = { filters: Filters; range: Dashboard['range']; services: string[]; onChange: (f: Filters) => void };

export function FilterBar({ filters, range, services, onChange }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <div className="filters">
      <Field label="Service">
        <Select value={filters.service} onChange={(e) => set({ service: e.target.value })}>
          <option value="">All services</option>
          {services.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </Field>
      <Field label="From">
        <Input type="date" min={range.first} max={filters.to || range.last} value={filters.from || range.from} onChange={(e) => set({ from: e.target.value })} />
      </Field>
      <Field label="To">
        <Input type="date" min={filters.from || range.first} max={range.last} value={filters.to || range.to} onChange={(e) => set({ to: e.target.value })} />
      </Field>
      <Button onClick={() => onChange({ service: '', from: '', to: '' })}>Reset</Button>
    </div>
  );
}
