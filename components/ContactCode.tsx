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
        const mailtoHref = `mailto:${address}`;
        // Gmail's web compose query parameters are ignored by Mobile Safari.
        // Use Gmail's app compose URL on iOS, the system mail handler on
        // Android, and Gmail's compose page on desktop.
        const gmailWebHref = `https://mail.google.com/mail/u/0/?view=cm&tf=cm&to=${encodeURIComponent(address)}`;
        const gmailIosHref = `googlegmail:///co?to=${encodeURIComponent(address)}`;

        return (
          <p className={styles.line} key={index}>
            &nbsp;&nbsp;&nbsp;{item.social}:{' '}
            <a
              href={isEmail ? mailtoHref : item.href}
              target={isEmail ? undefined : '_blank'}
              rel={isEmail ? undefined : 'noopener noreferrer'}
              onClick={
                isEmail
                  ? (event) => {
                      event.preventDefault();
                      const userAgent = window.navigator.userAgent;
                      const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
                      const isAndroid = /Android/i.test(userAgent);

                      if (isIOS) {
                        let fallbackTimer: number | undefined;
                        const cleanup = () => {
                          if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
                          document.removeEventListener('visibilitychange', onVisibilityChange);
                          window.removeEventListener('pagehide', cleanup);
                        };
                        const onVisibilityChange = () => {
                          if (document.visibilityState === 'hidden') cleanup();
                        };

                        document.addEventListener('visibilitychange', onVisibilityChange);
                        window.addEventListener('pagehide', cleanup);
                        window.location.href = gmailIosHref;
                        fallbackTimer = window.setTimeout(() => {
                          if (document.visibilityState === 'visible') {
                            window.location.href = mailtoHref;
                          }
                          cleanup();
                        }, 1400);
                      } else if (isAndroid) {
                        // mailto is the cross-app handoff Android browsers support.
                        window.location.href = mailtoHref;
                      } else {
                        // Desktop: open Gmail's full compose view in a separate tab.
                        window.open(gmailWebHref, '_blank', 'noopener,noreferrer');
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
