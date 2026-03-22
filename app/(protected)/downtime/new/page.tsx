'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Machine, ReasonCode } from '@/types/db';

export default function NewDowntimePage() {
  const supabase = createClient();
  const missingConfig = !supabase;
  const [machines, setMachines] = useState<Machine[]>([]);
  const [reasons, setReasons] = useState<ReasonCode[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  const [form, setForm] = useState({
    event_date: '',
    time_started: '',
    time_ended: '',
    machine_id: '',
    department: '',
    shift: 'A',
    reason_id: '',
    comment: ''
  });

  useEffect(() => {
    if (!supabase) return;

    async function load() {
      const [{ data: machineData }, { data: reasonData }] = await Promise.all([
        supabase!.from('machines').select('*').eq('status', 'active').order('machine_name'),
        supabase!.from('reason_codes').select('*').eq('is_active', true).order('name')
      ]);
      setMachines((machineData ?? []) as Machine[]);
      setReasons((reasonData ?? []) as ReasonCode[]);
    }
    load();
  }, [supabase]);

  const durationMinutes = useMemo(() => {
    if (!form.time_started || !form.time_ended) return 0;
    const [sh, sm] = form.time_started.split(':').map(Number);
    const [eh, em] = form.time_ended.split(':').map(Number);
    return Math.max((eh * 60 + em) - (sh * 60 + sm), 0);
  }, [form.time_started, form.time_ended]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const {
      data: { user }
    } = await supabase!.auth.getUser();

    const { error } = await supabase!.from('downtime_events').insert({
      ...form,
      duration_minutes: durationMinutes,
      logged_by: user?.id
    });

    setStatus(error ? error.message : 'Downtime record saved.');
  }

  if (missingConfig) {
    return <div className="panel"><p>Supabase env vars are required.</p></div>;
  }

  return (
    <div className="panel">
      <h2>Log Downtime Event</h2>
      <form onSubmit={onSubmit} className="grid grid-2">
        <div><label>Date</label><input type="date" required value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></div>
        <div><label>Machine</label><select required value={form.machine_id} onChange={(e) => setForm({ ...form, machine_id: e.target.value })}>{<option value="">Select machine</option>}{machines.map((m) => <option key={m.id} value={m.id}>{m.machine_name}</option>)}</select></div>
        <div><label>Time Started</label><input type="time" required value={form.time_started} onChange={(e) => setForm({ ...form, time_started: e.target.value })} /></div>
        <div><label>Time Ended</label><input type="time" required value={form.time_ended} onChange={(e) => setForm({ ...form, time_ended: e.target.value })} /></div>
        <div><label>Duration (minutes)</label><input value={durationMinutes} readOnly /></div>
        <div><label>Department</label><input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
        <div><label>Shift</label><select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}><option value="A">A</option><option value="B">B</option><option value="C">C</option></select></div>
        <div><label>Reason</label><select required value={form.reason_id} onChange={(e) => setForm({ ...form, reason_id: e.target.value })}>{<option value="">Select reason</option>}{reasons.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
        <div style={{ gridColumn: '1 / -1' }}><label>Comment</label><textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} /></div>
        <div style={{ gridColumn: '1 / -1' }}><button className="primary" type="submit">Save Downtime</button></div>
      </form>
      {status && <p>{status}</p>}
    </div>
  );
}
