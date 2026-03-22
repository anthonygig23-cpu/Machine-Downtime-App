-- Sample seed data
insert into public.machines (machine_code, machine_name, department, status)
values
  ('MIX-101', 'Mixer 101', 'Blending', 'active'),
  ('FIL-201', 'Filler 201', 'Packaging', 'active'),
  ('LAB-301', 'Labeler 301', 'Packaging', 'maintenance')
on conflict (machine_code) do nothing;

insert into public.reason_codes (code, name, is_active)
values
  ('MECH', 'Mechanical', true),
  ('ELEC', 'Electrical', true),
  ('CIP', 'CIP', true),
  ('CHOV', 'Changeover', true),
  ('NOPR', 'No product', true),
  ('WAIT', 'Waiting for materials', true),
  ('QUAL', 'Quality hold', true),
  ('OPER', 'Operator issue', true),
  ('PLAN', 'Planned stop', true),
  ('OTHR', 'Other', true)
on conflict (code) do nothing;

-- Replace user UUIDs with real auth user IDs after user signup
-- update public.profiles set role = 'admin' where id = '00000000-0000-0000-0000-000000000001';
-- update public.profiles set role = 'supervisor' where id = '00000000-0000-0000-0000-000000000002';
