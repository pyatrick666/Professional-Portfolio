'use client';

import Link from 'next/link';
import Image from 'next/image';
import { VscFilePdf, VscGithub, VscMail } from 'react-icons/vsc';
import { FaLinkedinIn } from 'react-icons/fa';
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
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={styles.primary}>
              <VscFilePdf /> View Resume
            </a>
            <Link href="/projects" className={styles.ghost}>
              View Projects
            </Link>
            <a href="mailto:pyatrick666@gmail.com" className={styles.ghost}>
              Contact Me
            </a>
          </div>

          <div className={styles.socialLinks} aria-label="Contact and social links">
            <a href="https://github.com/pyatrick666" target="_blank" rel="noopener noreferrer">
              <VscGithub /> GitHub
            </a>
            <a href="https://www.linkedin.com/in/pratik-poudel-dev" target="_blank" rel="noopener noreferrer">
              <FaLinkedinIn /> LinkedIn
            </a>
            <a href="mailto:pyatrick666@gmail.com">
              <VscMail /> Email
            </a>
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
