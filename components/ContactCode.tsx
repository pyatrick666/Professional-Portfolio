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
        // Gmail's mobile website ignores compose query parameters in iOS Safari.
        // Use Gmail's iOS compose URL scheme on iPhones; keep the web compose
        // URL for desktop and other devices.
        const href = isEmail
          ? `https://mail.google.com/mail/u/0/?to=${encodeURIComponent(item.link.trim())}&tf=cm`
          : item.href;

        return (
          <p className={styles.line} key={index}>
            &nbsp;&nbsp;&nbsp;{item.social}:{' '}
            <a
              href={href}
              target={isEmail ? undefined : '_blank'}
              rel={isEmail ? undefined : 'noopener noreferrer'}
              onClick={
                isEmail
                  ? (event) => {
                      if (/iPhone|iPad|iPod/i.test(window.navigator.userAgent)) {
                        event.preventDefault();
                        window.location.href = `googlegmail:///co?to=${encodeURIComponent(item.link.trim())}`;
                      }
                    }
                  : undefined
              }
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
