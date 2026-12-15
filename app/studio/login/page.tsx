'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VscLock, VscArrowLeft } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/StudioPage.module.css';


function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastDraw = 0;
    let width = 0;
    let height = 0;
    let drops: number[] = [];
    const fontSize = 14;
    const characters = 'アカサタナハマヤラワ012345789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drops = Array.from({ length: Math.ceil(width / fontSize) }, () => Math.random() * (height / fontSize));
      context.fillStyle = '#020906';
      context.fillRect(0, 0, width, height);
    };

    const draw = (time: number) => {
      if (time - lastDraw < 42) {
        frame = window.requestAnimationFrame(draw);
        return;
      }
      lastDraw = time;
      context.fillStyle = 'rgba(2, 9, 6, 0.12)';
      context.fillRect(0, 0, width, height);
      context.font = `${fontSize}px ui-monospace, monospace`;
      drops.forEach((drop, index) => {
        const character = characters[Math.floor(Math.random() * characters.length)];
        const x = index * fontSize;
        const y = drop * fontSize;
        context.fillStyle = Math.random() > 0.975 ? '#d5ffe0' : '#24c95b';
        context.globalAlpha = Math.random() * 0.45 + 0.2;
        context.fillText(character, x, y);
        context.globalAlpha = 1;
        if (y > height && Math.random() > 0.975) drops[index] = 0;
        else drops[index] += 0.45 + Math.random() * 0.35;
      });
      frame = window.requestAnimationFrame(draw);
    };

    resize();
    if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    const onMotionChange = () => {
      window.cancelAnimationFrame(frame);
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
    };
    reducedMotion.addEventListener?.('change', onMotionChange);
    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      reducedMotion.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.matrixCanvas} aria-hidden="true" />;
}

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
      <MatrixRain />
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
