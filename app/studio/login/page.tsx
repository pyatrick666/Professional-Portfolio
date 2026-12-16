'use client';

import { FormEvent, useState } from 'react';
import { VscCode } from 'react-icons/vsc';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';

export default function StudioLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
      <section className={styles.loginCard} aria-label="Studio sign in">
        <div className={styles.loginEditorHeader}>
          <VscCode aria-hidden="true" />
          <span>PRATIK POUDEL</span>
          <span className={styles.loginEditorDivider}>/</span>
          <span className={styles.loginEditorMuted}>PORTFOLIO STUDIO</span>
        </div>
        <div className={styles.loginEditorPath}>
          <span>EXPLORER</span>
          <span>studio</span>
          <span className={styles.loginEditorPathActive}>login.tsx</span>
        </div>
        <p className={styles.loginKicker}><span className={styles.terminalTyping}>{'// PRIVATE WORKSPACE'}</span><span className={styles.terminalCursor} aria-hidden="true" /></p>
        <h1>Sign in<span className={styles.loginPrompt}>_</span></h1>
        <p className={styles.loginIntro}>Enter your administrator credentials to continue.</p>
        <form onSubmit={submit} className={styles.form}>
          <label>Email address
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required />
          </label>
          <label>Password
            <span className={styles.passwordField}>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required />
              <button className={styles.passwordToggle} type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>
          {error && <p className={styles.error} role="alert">{error}</p>}
          <button disabled={busy}>{busy ? 'Checking access…' : 'Sign in securely'}</button>
        </form>
        <div className={styles.loginEditorStatus}>
          <span>● ADMIN AUTHENTICATION</span>
          <span>UTF-8</span>
          <span>TypeScript JSX</span>
        </div>
      </section>
    </main>
  );
}
