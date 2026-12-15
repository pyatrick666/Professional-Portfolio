'use client';

import { FormEvent, useState } from 'react';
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
      <div className={styles.loginLayout}>
        <aside className={styles.loginBrand} aria-label="Pratik Poudel private workspace">
          <div className={styles.loginBrandTop}>
            <span className={styles.loginMonogram}>PP</span>
            <span className={styles.loginBrandName}>PRATIK POUDEL<br />DIGITAL WORKSPACE</span>
          </div>
          <div className={styles.loginBrandMessage}>
            <span className={styles.loginBrandOverline}>INDEPENDENT WORKSPACE</span>
            <h2>Made with<br />intention<span>.</span></h2>
            <p>A private place to manage the details behind the work.</p>
          </div>
          <div className={styles.loginBrandBottom}>
            <span>PRIVATE AREA</span>
            <span>01 / AUTHENTICATION</span>
          </div>
        </aside>

        <section className={styles.loginCard}>
          <p className={styles.loginKicker}>STUDIO ACCESS <span>— 01</span></p>
          <h1>Sign in</h1>
          <p className={styles.loginIntro}>Use your administrator account to continue.</p>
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
            <button disabled={busy}>{busy ? 'Checking access…' : 'Continue'}</button>
          </form>
          <p className={styles.loginFoot}>AUTHORIZED ACCESS ONLY <span>© PP</span></p>
        </section>
      </div>
    </main>
  );
}
