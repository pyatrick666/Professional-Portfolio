'use client';

import { useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

import ContactCode from '@/components/ContactCode';
import OpportunityForm from '@/components/OpportunityForm';
import type { ContactSocial } from '@/components/ContactCode';

import styles from '@/styles/ContactPage.module.css';

type ContactContent = { title: string; subtitle: string; email: string; opportunityTitle: string; opportunityDescription: string; socials: ContactSocial[]; formLabels: Record<string,string>; opportunityOptions: { value: string; label: string }[]; submitLabel: string; privacyNote: string; successMessage: string };
const fallbackContact: ContactContent = {
  title: 'Contact Me',
  subtitle: "Feel free to reach out to me through any of the social platforms below. I’m always open to new opportunities, team projects and professional connections.",
  email: 'pyatrick666@gmail.com',
  opportunityTitle: 'Have an opportunity?',
  opportunityDescription: 'Hiring, offering an internship, building a team, or planning a project? Send a short introduction and I’ll get back to you.',
  formLabels: {
    name: 'Your name', email: 'Email address', phone: 'Phone / WhatsApp number', organization: 'Company / team',
    opportunity: 'What is this about?', message: 'Short message',
    namePlaceholder: 'Recruiter or contact name', emailPlaceholder: 'you@company.com',
    phonePlaceholder: '+977 98XXXXXXXX', organizationPlaceholder: 'Company or project team',
    messagePlaceholder: 'Tell me a little about the role, project, skills needed, or how we could work together...',
  },
  opportunityOptions: [
    { value: 'Full-time / entry-level role', label: 'Full-time / entry-level role' },
    { value: 'Internship', label: 'Internship' },
    { value: 'Freelance / paid project', label: 'Freelance / paid project' },
    { value: 'Team project / collaboration', label: 'Team project / collaboration' },
    { value: 'Other professional opportunity', label: 'Other professional opportunity' },
  ],
  submitLabel: 'Send message securely',
  privacyNote: 'Your message is stored privately and can only be reviewed by the portfolio administrator.',
  successMessage: 'Message received. Thank you for reaching out — I’ll get back to you.',
  socials: [
    { social: 'website', link: 'pratikpoudel.info.np', href: 'https://pratikpoudel.info.np' },
    { social: 'email', link: 'pyatrick666@gmail.com', href: 'mailto:pyatrick666@gmail.com' },
    { social: 'github', link: 'pyatrick666', href: 'https://github.com/pyatrick666' },
    { social: 'linkedin', link: 'pratik-poudel-dev', href: 'https://www.linkedin.com/in/pratik-poudel-dev' },
    { social: 'instagram', link: 'em_ev0l', href: 'https://www.instagram.com/em_ev0l/' },
    { social: 'facebook', link: 'emev0l', href: 'https://www.facebook.com/emev0l' },
    { social: 'youtube', link: '@emevol666', href: 'https://www.youtube.com/@emevol666' },
    { social: 'whatsapp', link: '@pyatrick666', href: 'https://wa.me/pyatrick666' },
  ],
};

const ContactPage = () => {
  const [content, setContent] = useState<ContactContent>(fallbackContact);
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void supabase.from('site_settings').select('value').eq('key', 'contact_page').eq('is_public', true).maybeSingle()
      .then(({ data, error }) => {
        if (!active || error || !data?.value) return;
        const value = data.value as Partial<ContactContent>;
        setContent({
          title: typeof value.title === 'string' ? value.title : fallbackContact.title,
          subtitle: typeof value.subtitle === 'string' ? value.subtitle : fallbackContact.subtitle,
          email: typeof value.email === 'string' ? value.email : fallbackContact.email,
          opportunityTitle: typeof value.opportunityTitle === 'string' ? value.opportunityTitle : fallbackContact.opportunityTitle,
          opportunityDescription: typeof value.opportunityDescription === 'string' ? value.opportunityDescription : fallbackContact.opportunityDescription,
          socials: Array.isArray(value.socials)
            ? (value.socials.some((item) => item?.social === 'whatsapp')
                ? value.socials
                : [...value.socials, { social: 'whatsapp', link: '@pyatrick666', href: 'https://wa.me/pyatrick666' }])
            : fallbackContact.socials,
          formLabels: value.formLabels && typeof value.formLabels === 'object' ? value.formLabels : fallbackContact.formLabels,
          opportunityOptions: Array.isArray(value.opportunityOptions) ? value.opportunityOptions : fallbackContact.opportunityOptions,
          submitLabel: typeof value.submitLabel === 'string' ? value.submitLabel : fallbackContact.submitLabel,
          privacyNote: typeof value.privacyNote === 'string' ? value.privacyNote : fallbackContact.privacyNote,
          successMessage: typeof value.successMessage === 'string' ? value.successMessage : fallbackContact.successMessage,
        });
      });
    return () => { active = false; };
  }, []);
  return (
    <div className={styles.layout}>
      <h1 className={styles.pageTitle}>{content.title}</h1>
      <p className={styles.pageSubtitle}>{content.subtitle}</p>
      <div className={styles.container}>
        <div className={styles.contactContainer}>
          <ContactCode items={content.socials} />
        </div>
      </div>
      <OpportunityForm email={content.email} title={content.opportunityTitle} description={content.opportunityDescription} labels={content.formLabels} opportunityOptions={content.opportunityOptions} submitLabel={content.submitLabel} privacyNote={content.privacyNote} successMessage={content.successMessage} />
    </div>
  );
};

export default ContactPage;
