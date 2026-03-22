'use client';

import { FormEvent, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ReasonCode } from '@/types/db';

export default function ReasonsPage() {
  const supabase = createClient();
  const missingConfig = !supabase;
  const [reasons, setReasons] = useState<ReasonCode[]>([]);
  const [form, setForm] = useState({ code: '', name: '' });

  async function load() {
    const { data } = await supabase!.from('reason_codes').select('*').order('name');
    setReasons((data ?? []) as ReasonCode[]);
  }

  useEffect(() => {
    if (!supabase) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addReason(e: FormEvent) {
    e.preventDefault();
    await supabase!.from('reason_codes').insert({ ...form, is_active: true });
    setForm({ code: '', name: '' });
    load();
  }

  async function toggle(id: string, isActive: boolean) {
    await supabase!.from('reason_codes').update({ is_active: !isActive }).eq('id', id);
    load();
  }

  if (missingConfig) {
    return <div className="panel"><p>Supabase env vars are required.</p></div>;
  }

  return (
    <div className="grid">
      <div className="panel">
        <h2>Downtime Reason Codes</h2>
        <form className="grid grid-2" onSubmit={addReason}>
          <div><label>Code</label><input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
          <div><label>Name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div style={{ gridColumn: '1 / -1' }}><button className="primary" type="submit">Add Reason</button></div>
        </form>
      </div>
      <div className="panel">
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Active</th><th>Action</th></tr></thead>
          <tbody>
            {reasons.map((reason) => (
              <tr key={reason.id}>
                <td>{reason.code}</td><td>{reason.name}</td><td>{reason.is_active ? 'Yes' : 'No'}</td>
                <td><button className="secondary" onClick={() => toggle(reason.id, reason.is_active)}>{reason.is_active ? 'Disable' : 'Enable'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
