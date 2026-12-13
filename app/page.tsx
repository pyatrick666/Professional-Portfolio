'use client';

import Link from 'next/link';
import Image from 'next/image';
import { VscFilePdf } from 'react-icons/vsc';
import styles from '@/styles/EcosystemPage.module.css';

export default function HomePage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} id="top">
        <div className={styles.heroCopy}>
          <div className={styles.identity}>
            <Image
              src="/profile.jpg"
              alt="Pratik Poudel"
              width={112}
              height={112}
              priority
              className={styles.profilePhoto}
            />
            <div className={styles.identityText}>
              <h1>Pratik Poudel</h1>
            </div>
          </div>

          <p className={styles.lede}>
            I build practical software and technology projects across web, mobile and desktop.
          </p>

          <div className={styles.availabilityBanner} role="status"><span aria-hidden="true" /> Open to hire, internships and teamwork</div>

          <div className={styles.heroActions}>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={styles.ghost}>
              <VscFilePdf /> View Resume
            </a>
            <Link href="/projects" className={styles.ghost}>
              View Projects
            </Link>
            <Link href="/contact" className={styles.primary}>
              Contact Me
            </Link>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Pratik Poudel</span>
        <span>pratikpoudel.info.np</span>
        <Link href="/studio/login">Admin portal</Link>
      </footer>
    </main>
  );
}
