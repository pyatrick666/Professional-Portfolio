'use client';

import { FormEvent, useRef, useState } from 'react';
import { VscArrowRight, VscMail, VscCheck } from 'react-icons/vsc';
import styles from '@/styles/OpportunityForm.module.css';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const PHONE_COUNTRY_CODE = '+977';

const defaultLabels: Record<string,string> = {
  name: 'Your name', email: 'Email address', phone: 'Phone / WhatsApp number', organization: 'Company / team',
  opportunity: 'What is this about?', message: 'Short message',
  namePlaceholder: 'Recruiter or contact name', emailPlaceholder: 'you@company.com',
  phonePlaceholder: '98XXXXXXXX', organizationPlaceholder: 'Company or project team',
  messagePlaceholder: 'Tell me a little about the role, project, skills needed, or how we could work together...',
};
const defaultOptions = [
  { value: 'Full-time / entry-level role', label: 'Full-time / entry-level role' },
  { value: 'Internship', label: 'Internship' },
  { value: 'Freelance / paid project', label: 'Freelance / paid project' },
  { value: 'Team project / collaboration', label: 'Team project / collaboration' },
  { value: 'Other professional opportunity', label: 'Other professional opportunity' },
];

export default function OpportunityForm({ email = 'pyatrick666@gmail.com', title = 'Have an opportunity?', description = 'Hiring, offering an internship, building a team, or planning a project? Send a short introduction and I’ll get back to you.', labels = defaultLabels, opportunityOptions = defaultOptions, submitLabel = 'Send message securely', privacyNote = 'Your message is stored privately and can only be reviewed by the portfolio administrator.', successMessage = 'Message received. Thank you for reaching out — I’ll get back to you.' }: { email?: string; title?: string; description?: string; labels?: Record<string,string>; opportunityOptions?: {value:string;label:string}[]; submitLabel?: string; privacyNote?: string; successMessage?: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const [phone, setPhone] = useState('');
  const submitting = useRef(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    if (phone && !/^\d{10}$/.test(phone)) {
      setStatus('error');
      setFeedback('Enter exactly 10 digits after the +977 country code.');
      return;
    }
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      setStatus('error');
      setFeedback(`The contact service is not configured yet. Please email ${email} directly.`);
      return;
    }

    const values = new FormData(form);
    const payload = {
      name: String(values.get('name') || '').trim(),
      email: String(values.get('email') || '').trim(),
      phone: phone ? `${PHONE_COUNTRY_CODE}${phone}` : '',
      organization: String(values.get('organization') || '').trim(),
      opportunity: String(values.get('opportunity') || '').trim(),
      message: String(values.get('details') || '').trim(),
      website: String(values.get('website') || '').trim(),
    };

    submitting.current = true;
    setStatus('sending');
    setFeedback('');
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/contact-submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok !== true) {
        throw new Error(typeof result.error === 'string' ? result.error : 'Unable to send your message. Please try again.');
      }
      form.reset();
      setPhone('');
      setStatus('success');
      setFeedback(successMessage);
    } catch (error) {
      setStatus('error');
      setFeedback(error instanceof Error ? error.message : `Something went wrong. Please email ${email}.`);
    } finally {
      submitting.current = false;
    }
  };

  return (
    <section className={styles.section} aria-labelledby="opportunity-title">
      <div className={styles.heading}>
        <span className={styles.eyebrow}>Work together</span>
        <h2 id="opportunity-title">{title}</h2>
        <p>{description}</p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div aria-hidden="true" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
          <label>Leave this field empty<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <div className={styles.grid}>
          <label className={styles.field}>
            <span>{labels.name} <b>*</b></span>
            <input name="name" type="text" autoComplete="name" placeholder={labels.namePlaceholder} minLength={2} maxLength={100} required />
          </label>
          <label className={styles.field}>
            <span>{labels.email} <b>*</b></span>
            <input name="email" type="email" autoComplete="email" placeholder={labels.emailPlaceholder} maxLength={254} pattern="[A-Za-z0-9.!#$%&amp;'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+" title="Enter a valid email address, such as name@example.com." required />
          </label>
          <label className={styles.field}>
            <span>{labels.phone} <small>Optional</small></span>
            <span className={styles.phoneInput}>
              <span className={styles.countryCode} aria-label="Nepal country code">+977</span>
              <input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder={labels.phonePlaceholder} value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 11))} maxLength={11} pattern="[0-9]{10}" title="Enter exactly 10 digits after +977." aria-label="10-digit mobile number" />
            </span>
            <small>Enter 10 digits after +977.</small>
          </label>
          <label className={styles.field}>
            <span>{labels.organization} <small>Optional</small></span>
            <input name="organization" type="text" autoComplete="organization" placeholder={labels.organizationPlaceholder} maxLength={120} />
          </label>
        </div>

        <label className={styles.field}>
          <span>{labels.opportunity} <b>*</b></span>
          <select name="opportunity" defaultValue="" required>
            <option value="" disabled>Select an opportunity</option>
            {opportunityOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>

        <label className={styles.field}>
          <span>{labels.message} <b>*</b></span>
          <textarea name="details" rows={5} minLength={10} maxLength={5000} placeholder={labels.messagePlaceholder} required />
        </label>

        <button className={styles.submit} type="submit" disabled={status === 'sending'}>
          {status === 'success' ? <VscCheck size={18} /> : <VscMail size={18} />}
          <span>{status === 'sending' ? 'Sending securely…' : status === 'success' ? 'Message received' : submitLabel}</span>
          {status === 'idle' && <VscArrowRight size={18} />}
        </button>
        {feedback && <p role="status" aria-live="polite" style={{ color: status === 'error' ? '#e58a8a' : '#5fc99c', fontSize: 13, lineHeight: 1.6 }}>{feedback}</p>}
        <p className={styles.note}>{privacyNote}</p>
      </form>
    </section>
  );
}
