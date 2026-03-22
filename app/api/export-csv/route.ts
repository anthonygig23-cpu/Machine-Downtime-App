import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import Papa from 'papaparse';

export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const params = req.nextUrl.searchParams;

  let query = supabase
    .from('downtime_events')
    .select('event_date,time_started,time_ended,duration_minutes,department,shift,comment,machines(machine_code,machine_name),reason_codes(code,name)')
    .order('event_date', { ascending: false });

  const from = params.get('from');
  const to = params.get('to');
  const machine = params.get('machine');
  const department = params.get('department');
  const shift = params.get('shift');

  if (from) query = query.gte('event_date', from);
  if (to) query = query.lte('event_date', to);
  if (machine) query = query.eq('machine_id', machine);
  if (department) query = query.eq('department', department);
  if (shift) query = query.eq('shift', shift);

  const { data } = await query;

  type ExportRow = {
    event_date: string;
    time_started: string;
    time_ended: string;
    duration_minutes: number;
    department: string;
    shift: string;
    comment: string | null;
    machines: { machine_code: string; machine_name: string }[];
    reason_codes: { code: string; name: string }[];
  };

  const csv = Papa.unparse(
    ((data ?? []) as unknown as ExportRow[]).map((row) => ({
      date: row.event_date,
      time_started: row.time_started,
      time_ended: row.time_ended,
      duration_minutes: row.duration_minutes,
      machine_code: row.machines?.[0]?.machine_code,
      machine_name: row.machines?.[0]?.machine_name,
      department: row.department,
      shift: row.shift,
      reason_code: row.reason_codes?.[0]?.code,
      reason_name: row.reason_codes?.[0]?.name,
      comment: row.comment
    }))
  );

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="downtime-report.csv"'
    }
  });
}
