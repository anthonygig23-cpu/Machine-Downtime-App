import { createClient } from '@/lib/supabase/server';

export default async function UsersPage() {
  const supabase = await createClient();
  const { data: users } = await supabase.from('profiles').select('id, full_name, role, department').order('full_name');

  return (
    <div className="panel">
      <h2>User Management</h2>
      <p className="muted">Create users in Supabase Auth, then assign roles in profiles table.</p>
      <table>
        <thead><tr><th>Name</th><th>Role</th><th>Department</th><th>User ID</th></tr></thead>
        <tbody>
          {(users ?? []).map((user) => (
            <tr key={user.id}><td>{user.full_name}</td><td>{user.role}</td><td>{user.department}</td><td>{user.id}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
