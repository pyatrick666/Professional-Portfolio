'use client';

import { FormEvent, useState } from 'react';
import { VscArrowRight, VscMail, VscCheck } from 'react-icons/vsc';
import styles from '@/styles/OpportunityForm.module.css';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export default function OpportunityForm({ email = 'pyatrick666@gmail.com', title = 'Have an opportunity?', description = 'Hiring, offering an internship, building a team, or planning a project? Send a short introduction and I’ll get back to you.' }: { email?: string; title?: string; description?: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      setStatus('error');
      setFeedback(`The contact service is not configured yet. Please email ${email} directly.`);
      return;
    }

    const values = new FormData(form);
    const payload = {
      name: String(values.get('name') || '').trim(),
      email: String(values.get('email') || '').trim(),
      phone: String(values.get('phone') || '').trim(),
      organization: String(values.get('organization') || '').trim(),
      opportunity: String(values.get('opportunity') || '').trim(),
      message: String(values.get('details') || '').trim(),
      website: String(values.get('website') || '').trim(),
    };

    setStatus('sending');
    setFeedback('');
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/contact-submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'Unable to send your message.');
      form.reset();
      setStatus('success');
      setFeedback('Message received. Thank you for reaching out — I’ll get back to you.');
    } catch (error) {
      setStatus('error');
      setFeedback(error instanceof Error ? error.message : `Something went wrong. Please email ${email}.`);
    }
  };

  return (
    <section className={styles.section} aria-labelledby="opportunity-title">
      <div className={styles.heading}>
        <span className={styles.eyebrow}>Work together</span>
        <h2 id="opportunity-title">{title}</h2>
        <p>{description}</p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div aria-hidden="true" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
          <label>Leave this field empty<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <div className={styles.grid}>
          <label className={styles.field}>
            <span>Your name <b>*</b></span>
            <input name="name" type="text" autoComplete="name" placeholder="Recruiter or contact name" maxLength={100} required />
          </label>
          <label className={styles.field}>
            <span>Email address <b>*</b></span>
            <input name="email" type="email" autoComplete="email" placeholder="you@company.com" maxLength={254} required />
          </label>
          <label className={styles.field}>
            <span>Phone / WhatsApp number <small>Optional</small></span>
            <input name="phone" type="tel" autoComplete="tel" placeholder="+977 98XXXXXXXX" maxLength={40} />
          </label>
          <label className={styles.field}>
            <span>Company / team <small>Optional</small></span>
            <input name="organization" type="text" autoComplete="organization" placeholder="Company or project team" maxLength={120} />
          </label>
        </div>

        <label className={styles.field}>
          <span>What is this about? <b>*</b></span>
          <select name="opportunity" defaultValue="" required>
            <option value="" disabled>Select an opportunity</option>
            <option value="Full-time / entry-level role">Full-time / entry-level role</option>
            <option value="Internship">Internship</option>
            <option value="Freelance / paid project">Freelance / paid project</option>
            <option value="Team project / collaboration">Team project / collaboration</option>
            <option value="Other professional opportunity">Other professional opportunity</option>
          </select>
        </label>

        <label className={styles.field}>
          <span>Short message <b>*</b></span>
          <textarea name="details" rows={5} minLength={10} maxLength={5000} placeholder="Tell me a little about the role, project, skills needed, or how we could work together..." required />
        </label>

        <button className={styles.submit} type="submit" disabled={status === 'sending'}>
          {status === 'success' ? <VscCheck size={18} /> : <VscMail size={18} />}
          <span>{status === 'sending' ? 'Sending securely…' : status === 'success' ? 'Message received' : 'Send message securely'}</span>
          {status === 'idle' && <VscArrowRight size={18} />}
        </button>
        {feedback && <p role="status" aria-live="polite" style={{ color: status === 'error' ? '#e58a8a' : '#5fc99c', fontSize: 13, lineHeight: 1.6 }}>{feedback}</p>}
        <p className={styles.note}>Your message is stored privately and can only be reviewed by the portfolio administrator.</p>
      </form>
    </section>
  );
}
