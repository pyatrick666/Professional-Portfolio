'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';

const WORKSPACE_LABEL = '// PRIVATE WORKSPACE';
const ADMIN_USERNAME = 'admin';
const ADMIN_EMAIL = 'pratikpoudel660@gmail.com';

export default function StudioLoginPage() {
  const router = useRouter();
  const [typedWorkspaceLabel, setTypedWorkspaceLabel] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const allowedSpecialCharacters = "!@#$%^&*()_+-=[]{};':\"|<>?,./\`~";
  const passwordRequirements = [
    { label: 'At least 8 characters', met: [...newPassword].length >= 8 },
    { label: 'One lowercase letter', met: /[a-z]/.test(newPassword) },
    { label: 'One uppercase letter', met: /[A-Z]/.test(newPassword) },
    { label: 'One number', met: /[0-9]/.test(newPassword) },
    { label: 'One allowed symbol', met: [...allowedSpecialCharacters].some((character) => newPassword.includes(character)) },
  ];
  const isNewPasswordValid = passwordRequirements.every((requirement) => requirement.met);

  useEffect(() => {
    let characterIndex = 0;
    const typingInterval = window.setInterval(() => {
      characterIndex += 1;
      setTypedWorkspaceLabel(WORKSPACE_LABEL.slice(0, characterIndex));
      if (characterIndex >= WORKSPACE_LABEL.length) window.clearInterval(typingInterval);
    }, 75);
    return () => window.clearInterval(typingInterval);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setError('');
        setNotice('Verify your recovery link, then choose a new password.');
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setError('Studio authentication is not configured.'); return; }
    if (username.trim() !== ADMIN_USERNAME) {
      setError('Sign-in failed. Check your username and password.');
      return;
    }
    setBusy(true); setError(''); setNotice('');
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
    if (signInError || !data.user) {
      setError('Sign-in failed. Check your username and password.');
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

  const requestPasswordReset = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setError('Studio authentication is not configured.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(ADMIN_EMAIL, {
      redirectTo: 'https://pratikpoudel.info.np/studio/login',
    });
    const resetMessage = resetError?.message.toLowerCase() ?? '';
    setNotice(resetError
      ? (resetError.status === 429 || resetMessage.includes('email rate limit')
        ? 'Supabase has temporarily blocked recovery emails because its built-in sending limit has been reached. Wait for the limit to reset, or configure custom SMTP in Supabase to restore reliable delivery.'
        : 'We could not send the recovery email. Check the Supabase Auth email settings and try again later.')
      : 'If the registered administrator mailbox is reachable, a password recovery link has been sent.');
    setBusy(false);
  };

  const saveNewPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setError('Studio authentication is not configured.'); return; }
    if (!isNewPasswordValid) {
      setError('Your password must meet all five requirements shown below. Use an allowed symbol such as !, @, # or $.');
      return;
    }
    setBusy(true); setError(''); setNotice('');
    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
    if (updateError) {
      const message = updateError.message.toLowerCase();
      setError(message.includes('password')
        ? 'Supabase rejected this password. Check that it meets every requirement below.'
        : 'Your recovery session may have expired or become invalid. Request a fresh recovery link and open the newest email.');
      setBusy(false);
      return;
    }
    setPassword('');
    setNewPassword('');
    setRecoveryMode(false);
    await supabase.auth.signOut();
    setNotice('Password updated. Sign in with username admin and your new password.');
    setBusy(false);
  };

  return (
    <main className={styles.loginPage}>
      <section className={styles.loginCard} aria-label="Studio sign in">
        <p className={styles.loginKicker} aria-label={WORKSPACE_LABEL}>
          <span className={styles.terminalTyping} aria-hidden="true">{typedWorkspaceLabel}</span>
        </p>
        <h1>{recoveryMode ? 'Reset password' : 'Sign in'}<span className={styles.loginPrompt}>_</span></h1>
        <p className={styles.loginIntro}>{recoveryMode ? 'Choose a new password for your administrator account.' : 'Enter your administrator credentials to continue.'}</p>

        {recoveryMode ? (
          <form onSubmit={saveNewPassword} className={styles.form}>
            <label>New password
              <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} autoComplete="new-password" minLength={8} required aria-describedby="password-requirements" />
            </label>
            <ul id="password-requirements" className={styles.passwordRequirements} aria-live="polite">
              {passwordRequirements.map((requirement) => (
                <li key={requirement.label} className={requirement.met ? styles.passwordRequirementMet : ''}>
                  <span aria-hidden="true">{requirement.met ? '✓' : '○'}</span> {requirement.label}
                </li>
              ))}
            </ul>
            {error && <p className={styles.error} role="alert">{error}</p>}
            {notice && <p className={styles.notice} role="status">{notice}</p>}
            <button disabled={busy}>{busy ? 'Updating password…' : 'Update password'}</button>
          </form>
        ) : (
          <form onSubmit={submit} className={styles.form}>
            <label>Username
              <input type="text" value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required />
            </label>
            <label>Password
              <span className={styles.passwordField}>
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required />
                <button className={styles.passwordToggle} type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </span>
            </label>
            <button className={styles.forgotPassword} type="button" onClick={requestPasswordReset} disabled={busy}>
              {busy ? 'Please wait…' : 'Forgot password?'}
            </button>
            {error && <p className={styles.error} role="alert">{error}</p>}
            {notice && <p className={styles.notice} role="status">{notice}</p>}
            <button disabled={busy}>{busy ? 'Checking access…' : 'Sign in securely'}</button>
          </form>
        )}
      </section>
    </main>
  );
}
