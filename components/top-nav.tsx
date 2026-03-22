import Link from 'next/link';

export function TopNav() {
  return (
    <nav className="nav">
      <Link className="button secondary" href="/dashboard">Dashboard</Link>
      <Link className="button secondary" href="/downtime/new">Log Downtime</Link>
      <Link className="button secondary" href="/reports">Reports</Link>
      <Link className="button secondary" href="/admin/machines">Machines</Link>
      <Link className="button secondary" href="/admin/reasons">Reasons</Link>
      <Link className="button secondary" href="/admin/users">Users</Link>
    </nav>
  );
}
