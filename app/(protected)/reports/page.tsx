'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface ReportRow {
  id: string;
  event_date: string;
  duration_minutes: number;
  department: string;
  shift: string;
  machines: { machine_name: string } | null;
  reason_codes: { name: string } | null;
}

export default function ReportsPage() {
  const supabase = createClient();
  const missingConfig = !supabase;
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [filters, setFilters] = useState({ from: '', to: '', machine: '', department: '', shift: '' });

  async function load() {
    let query = supabase!
      .from('downtime_events')
      .select('id,event_date,duration_minutes,department,shift,machines(machine_name),reason_codes(name)')
      .order('event_date', { ascending: false });

    if (filters.from) query = query.gte('event_date', filters.from);
    if (filters.to) query = query.lte('event_date', filters.to);
    if (filters.machine) query = query.eq('machine_id', filters.machine);
    if (filters.department) query = query.eq('department', filters.department);
    if (filters.shift) query = query.eq('shift', filters.shift);

    const { data } = await query;
    setRows((data ?? []) as unknown as ReportRow[]);
  }

  useEffect(() => {
    if (!supabase) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportUrl = `/api/export-csv?from=${filters.from}&to=${filters.to}&machine=${filters.machine}&department=${filters.department}&shift=${filters.shift}`;

  if (missingConfig) {
    return <div className="panel"><p>Supabase env vars are required.</p></div>;
  }

  return (
    <div className="grid">
      <div className="panel grid grid-2">
        <div><label>From</label><input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} /></div>
        <div><label>To</label><input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} /></div>
        <div><label>Machine ID</label><input value={filters.machine} onChange={(e) => setFilters({ ...filters, machine: e.target.value })} /></div>
        <div><label>Department</label><input value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })} /></div>
        <div><label>Shift</label><select value={filters.shift} onChange={(e) => setFilters({ ...filters, shift: e.target.value })}><option value="">All</option><option value="A">A</option><option value="B">B</option><option value="C">C</option></select></div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'end' }}>
          <button className="primary" onClick={load}>Apply filters</button>
          <a className="button secondary" href={exportUrl}>Export CSV</a>
        </div>
      </div>
      <div className="panel">
        <table>
          <thead><tr><th>Date</th><th>Machine</th><th>Reason</th><th>Dept</th><th>Shift</th><th>Duration</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}><td>{row.event_date}</td><td>{row.machines?.machine_name}</td><td>{row.reason_codes?.name}</td><td>{row.department}</td><td>{row.shift}</td><td>{row.duration_minutes}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
