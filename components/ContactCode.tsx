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
        const gmailIosHref = `googlegmail:///co?to=${encodeURIComponent(address)}`;
        const gmailAndroidHref = `intent://compose?to=${encodeURIComponent(address)}#Intent;scheme=mailto;package=com.google.android.gm;end`;
        const gmailWebHref = `https://mail.google.com/mail/u/0/?view=cm&fs=1&to=${encodeURIComponent(address)}`;

        return (
          <p className={styles.line} key={index}>
            &nbsp;&nbsp;&nbsp;{item.social}:{' '}
            <a
              href={isEmail ? gmailWebHref : item.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={
                isEmail
                  ? (event) => {
                      const ua = window.navigator.userAgent;
                      const isIOS = /iPhone|iPad|iPod/i.test(ua);
                      const isAndroid = /Android/i.test(ua);

                      // Desktop uses the normal Gmail compose link in a new tab.
                      // Only intercept mobile clicks to hand off to the Gmail app.
                      if (!isIOS && !isAndroid) return;
                      event.preventDefault();

                      if (isIOS || isAndroid) {
                        // Keep the fallback timer immutable so ESLint's prefer-const rule passes.
                        const fallbackTimer = window.setTimeout(() => {
                          if (!handedOff && document.visibilityState === 'visible') {
                            window.location.href = mailtoHref;
                          }
                          cleanup();
                        }, 1600);
                        let handedOff = false;
                        const cleanup = () => {
                          if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
                          document.removeEventListener('visibilitychange', onVisibilityChange);
                          window.removeEventListener('pagehide', onPageHide);
                        };
                        const onVisibilityChange = () => {
                          if (document.visibilityState === 'hidden') {
                            handedOff = true;
                            cleanup();
                          }
                        };
                        const onPageHide = () => {
                          handedOff = true;
                          cleanup();
                        };

                        document.addEventListener('visibilitychange', onVisibilityChange);
                        window.addEventListener('pagehide', onPageHide);
                        window.location.href = isIOS ? gmailIosHref : gmailAndroidHref;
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
