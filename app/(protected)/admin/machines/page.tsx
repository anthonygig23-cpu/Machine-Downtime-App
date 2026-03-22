'use client';

import { FormEvent, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Machine } from '@/types/db';

export default function MachinesPage() {
  const supabase = createClient();
  const missingConfig = !supabase;
  const [machines, setMachines] = useState<Machine[]>([]);
  const [form, setForm] = useState({ machine_code: '', machine_name: '', department: '', status: 'active' });

  async function load() {
    const { data } = await supabase!.from('machines').select('*').order('machine_name');
    setMachines((data ?? []) as Machine[]);
  }

  useEffect(() => {
    if (!supabase) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addMachine(e: FormEvent) {
    e.preventDefault();
    await supabase!.from('machines').insert(form);
    setForm({ machine_code: '', machine_name: '', department: '', status: 'active' });
    load();
  }

  async function updateStatus(id: string, status: Machine['status']) {
    await supabase!.from('machines').update({ status }).eq('id', id);
    load();
  }

  if (missingConfig) {
    return <div className="panel"><p>Supabase env vars are required.</p></div>;
  }

  return (
    <div className="grid">
      <div className="panel">
        <h2>Machine Master Data</h2>
        <form className="grid grid-2" onSubmit={addMachine}>
          <div><label>Machine ID</label><input required value={form.machine_code} onChange={(e) => setForm({ ...form, machine_code: e.target.value })} /></div>
          <div><label>Name</label><input required value={form.machine_name} onChange={(e) => setForm({ ...form, machine_name: e.target.value })} /></div>
          <div><label>Department</label><input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
          <div><label>Status</label><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option><option value="maintenance">Maintenance</option></select></div>
          <div style={{ gridColumn: '1 / -1' }}><button className="primary" type="submit">Add Machine</button></div>
        </form>
      </div>
      <div className="panel">
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {machines.map((machine) => (
              <tr key={machine.id}>
                <td>{machine.machine_code}</td><td>{machine.machine_name}</td><td>{machine.department}</td><td>{machine.status}</td>
                <td>
                  <select value={machine.status} onChange={(e) => updateStatus(machine.id, e.target.value as Machine['status'])}>
                    <option value="active">Active</option><option value="inactive">Inactive</option><option value="maintenance">Maintenance</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
