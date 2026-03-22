export type UserRole = 'admin' | 'supervisor' | 'operator';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  department: string | null;
}

export interface Machine {
  id: string;
  machine_code: string;
  machine_name: string;
  department: string;
  status: 'active' | 'inactive' | 'maintenance';
}

export interface ReasonCode {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
}

export interface DowntimeEvent {
  id: string;
  event_date: string;
  time_started: string;
  time_ended: string;
  duration_minutes: number;
  machine_id: string;
  department: string;
  shift: 'A' | 'B' | 'C';
  reason_id: string;
  comment: string | null;
  logged_by: string;
}
