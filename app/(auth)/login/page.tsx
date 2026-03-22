'use client';

import { FormEvent, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const supabase = createClient();
  const missingConfig = !supabase;
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const { error: authError } = await supabase!.auth.signInWithPassword({ email, password });
    if (authError) {
      setError(authError.message);
      return;
    }
    router.push('/dashboard');
  }

  if (missingConfig) {
    return <div className="container"><div className="panel"><p>Supabase env vars are required.</p></div></div>;
  }

  return (
    <div className="container" style={{ maxWidth: 420, marginTop: '6rem' }}>
      <div className="panel">
        <h2>Login</h2>
        <p className="muted">Factory operators and supervisors can securely log downtime events.</p>
        <form onSubmit={onSubmit} className="grid">
          <div>
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label>Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p style={{ color: 'var(--danger)' }}>{error}</p>}
          <button className="primary" type="submit">Sign in</button>
        </form>
      </div>
    </div>
  );
}
