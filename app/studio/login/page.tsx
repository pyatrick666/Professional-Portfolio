'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VscLock, VscArrowLeft } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';

export default function StudioLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setError('Studio authentication is not configured.'); return; }
    setBusy(true); setError('');
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError || !data.user) {
      setError('Sign-in failed. Check your email and password.');
      setBusy(false);
      return;
    }
    const { data: membership, error: membershipError } = await supabase
      .from('admin_members').select('user_id').eq('user_id', data.user.id).maybeSingle();
    if (membershipError || !membership) {
      await supabase.auth.signOut();
      setError('This account is not on the portfolio administrator allowlist.');
      setBusy(false);
      return;
    }
    router.replace('/studio');
  };

  return (
    <main className={styles.loginPage}>
      <section className={styles.loginCard}>
        <Link href="/" className={styles.back}><VscArrowLeft /> Public portfolio</Link>
        <div className={styles.lockIcon}><VscLock /></div>
        <p className={styles.eyebrow}>PRIVATE WORKSPACE</p>
        <h1>Studio sign in</h1>
        <p className={styles.subtle}>Sign in with the administrator account explicitly allowlisted for this portfolio.</p>
        <form onSubmit={submit} className={styles.form}>
          <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" required /></label>
          <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required /></label>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button disabled={busy}>{busy ? 'Checking access…' : 'Sign in securely'}</button>
        </form>
        <p className={styles.footnote}>Administrator access is granted separately in Supabase. Creating an account alone does not grant Studio access.</p>
      </section>
    </main>
  );
}
