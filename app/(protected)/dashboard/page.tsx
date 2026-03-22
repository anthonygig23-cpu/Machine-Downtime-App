import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = await createClient();

  const [{ data: events }, { data: machines }, { data: reasons }] = await Promise.all([
    supabase.from('downtime_events').select('duration_minutes, shift, reason_id, machine_id'),
    supabase.from('machines').select('id, machine_name'),
    supabase.from('reason_codes').select('id, name')
  ]);

  const total = (events ?? []).reduce((acc, item) => acc + item.duration_minutes, 0);
  const byShift = (events ?? []).reduce<Record<string, number>>((acc, item) => {
    acc[item.shift] = (acc[item.shift] ?? 0) + item.duration_minutes;
    return acc;
  }, {});

  const byMachine = (events ?? []).reduce<Record<string, number>>((acc, item) => {
    acc[item.machine_id] = (acc[item.machine_id] ?? 0) + item.duration_minutes;
    return acc;
  }, {});

  const byReason = (events ?? []).reduce<Record<string, number>>((acc, item) => {
    acc[item.reason_id] = (acc[item.reason_id] ?? 0) + item.duration_minutes;
    return acc;
  }, {});

  const topCauses = Object.entries(byReason)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([reasonId, minutes]) => ({
      reason: reasons?.find((reason) => reason.id === reasonId)?.name ?? reasonId,
      minutes
    }));

  return (
    <div className="grid">
      <div className="grid grid-2">
        <div className="panel">
          <h3>Total Downtime</h3>
          <p className="stat">{total} min</p>
        </div>
        <div className="panel">
          <h3>By Shift</h3>
          {Object.entries(byShift).map(([shift, minutes]) => (
            <p key={shift}>{shift}: {minutes} min</p>
          ))}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="panel">
          <h3>Downtime by Machine</h3>
          {Object.entries(byMachine).map(([machineId, minutes]) => (
            <p key={machineId}>{machines?.find((m) => m.id === machineId)?.machine_name ?? machineId}: {minutes} min</p>
          ))}
        </div>
        <div className="panel">
          <h3>Top 5 Downtime Causes</h3>
          {topCauses.map((cause) => (
            <p key={cause.reason}>{cause.reason}: {cause.minutes} min</p>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>Downtime by Reason</h3>
        {Object.entries(byReason).map(([reasonId, minutes]) => (
          <p key={reasonId}>{reasons?.find((reason) => reason.id === reasonId)?.name ?? reasonId}: {minutes} min</p>
        ))}
      </div>
    </div>
  );
}
