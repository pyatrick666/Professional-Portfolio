"use client";

import styles from '@/styles/ContactCode.module.css';

export type ContactSocial = { social: string; link: string; href: string };

const contactItems: ContactSocial[] = [
  { social: 'website', link: 'pratikpoudel.info.np', href: 'https://pratikpoudel.info.np' },
  { social: 'email', link: 'pyatrick666@gmail.com', href: 'mailto:pyatrick666@gmail.com' },
  { social: 'github', link: 'pyatrick666', href: 'https://github.com/pyatrick666' },
  { social: 'linkedin', link: 'pratik-poudel-dev', href: 'https://www.linkedin.com/in/pratik-poudel-dev' },
  { social: 'instagram', link: 'em_ev0l', href: 'https://www.instagram.com/em_ev0l/' },
  { social: 'facebook', link: 'emev0l', href: 'https://www.facebook.com/emev0l' },
  { social: 'youtube', link: '@emevol666', href: 'https://www.youtube.com/@emevol666' },
  { social: 'whatsapp', link: '@pyatrick666', href: 'https://wa.me/pyatrick666' },
];

const ContactCode = ({ items = contactItems }: { items?: ContactSocial[] }) => {
  return (
    <div className={styles.code}>
      <p className={styles.line}>
        <span className={styles.className}>.socials</span> &#123;
      </p>
      {items.map((item, index) => {
        const isEmail = item.social.toLowerCase() === 'email';
        const address = item.link.trim();
        // Use Gmail's web compose endpoint on every platform. The tf=1
        // parameter requests compose mode and the to parameter pre-fills
        // the recipient. Avoid mailto/app schemes so the destination stays Gmail.
        const emailHref = `https://mail.google.com/mail/u/0/?ui=2&view=cm&fs=1&tf=1&to=${encodeURIComponent(address)}`;

        return (
          <p className={styles.line} key={index}>
            &nbsp;&nbsp;&nbsp;{item.social}:{' '}
            <a
              href={isEmail ? emailHref : item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.link}
            </a>
            ;
          </p>
        );
      })}
      <p className={styles.line}>&#125;</p>
    </div>
  );
};

export default ContactCode;
