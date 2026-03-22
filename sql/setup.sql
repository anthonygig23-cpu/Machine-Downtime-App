-- Downtime Tracker Supabase SQL setup
create extension if not exists "uuid-ossp";

create type public.user_role as enum ('admin', 'supervisor', 'operator');
create type public.machine_status as enum ('active', 'inactive', 'maintenance');
create type public.shift_code as enum ('A', 'B', 'C');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'operator',
  department text,
  created_at timestamptz not null default now()
);

create table if not exists public.machines (
  id uuid primary key default uuid_generate_v4(),
  machine_code text unique not null,
  machine_name text not null,
  department text not null,
  status public.machine_status not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.reason_codes (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.downtime_events (
  id uuid primary key default uuid_generate_v4(),
  event_date date not null,
  time_started time not null,
  time_ended time not null,
  duration_minutes integer not null check (duration_minutes >= 0),
  machine_id uuid not null references public.machines(id),
  department text not null,
  shift public.shift_code not null,
  reason_id uuid not null references public.reason_codes(id),
  comment text,
  logged_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email), 'operator');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.machines enable row level security;
alter table public.reason_codes enable row level security;
alter table public.downtime_events enable row level security;

create or replace function public.current_role()
returns public.user_role
language sql
stable
as $$
  select role from public.profiles where id = auth.uid();
$$;

create policy "all authenticated can read profiles" on public.profiles
for select to authenticated using (true);

create policy "admins manage profiles" on public.profiles
for all to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

create policy "all authenticated can read machines" on public.machines
for select to authenticated using (true);

create policy "admins and supervisors manage machines" on public.machines
for all to authenticated
using (public.current_role() in ('admin','supervisor'))
with check (public.current_role() in ('admin','supervisor'));

create policy "all authenticated can read reasons" on public.reason_codes
for select to authenticated using (true);

create policy "admins and supervisors manage reasons" on public.reason_codes
for all to authenticated
using (public.current_role() in ('admin','supervisor'))
with check (public.current_role() in ('admin','supervisor'));

create policy "all authenticated can read events" on public.downtime_events
for select to authenticated using (true);

create policy "all authenticated can create events" on public.downtime_events
for insert to authenticated
with check (logged_by = auth.uid());

create policy "admins and supervisors manage all events" on public.downtime_events
for all to authenticated
using (public.current_role() in ('admin','supervisor'))
with check (public.current_role() in ('admin','supervisor'));
