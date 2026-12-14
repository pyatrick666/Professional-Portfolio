'use client';

import Link from 'next/link';
import Image from 'next/image';
import { VscArrowRight, VscFilePdf } from 'react-icons/vsc';
import styles from '@/styles/EcosystemPage.module.css';

export default function HomePage() {
  return (
    <main className={styles.homePage}>
      <section className={styles.homeHero} id="top" aria-labelledby="home-title">
        <div className={styles.homeIntro}>
          <div className={styles.homeIdentity}>
            <Image
              src="/profile.jpg"
              alt="Pratik Poudel"
              width={112}
              height={112}
              priority
              className={styles.homePortrait}
            />
            <div>
              <p className={styles.homeGreeting}>Hello, I&apos;m</p>
              <h1 id="home-title">Pratik Poudel<span>.</span></h1>
              <p className={styles.homeRole} aria-label="Computer Systems Engineering student exploring web and mobile development, networking and technology">
                <span aria-hidden="true">Computer Systems Engineering</span>
                <span aria-hidden="true">Web &amp; Mobile Development</span>
                <span aria-hidden="true">Networking &amp; Technology</span>
              </p>
            </div>
          </div>

          <p className={styles.homeDescription}>
            I’m an Information Technology student focused on Computer Systems Engineering, building practical projects across web, mobile and embedded development. I enjoy turning ideas into useful technology while growing my skills in software development and networking.
          </p>

          <div className={styles.availabilityBanner} role="status">
            <span aria-hidden="true" />
            Open to hire and teamwork
          </div>

          <nav className={styles.homeActions} aria-label="Main links">
            <Link href="/projects" className={styles.homePrimary}>
              Explore my projects <VscArrowRight aria-hidden="true" />
            </Link>
            <Link href="/contact" className={styles.homeSecondary}>
              Contact me
            </Link>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={styles.homeResume}>
              <VscFilePdf aria-hidden="true" /> View resume
            </a>
          </nav>
        </div>

        <div className={styles.homeAccent} aria-hidden="true">
          <div className={styles.homeAccentRing} />
          <div className={styles.homeAccentCore}>PP</div>
          <span className={styles.homeOrbitNode + ' ' + styles.homeOrbitNodeOne} />
          <span className={styles.homeOrbitNode + ' ' + styles.homeOrbitNodeTwo} />
          <span className={styles.homeOrbitNode + ' ' + styles.homeOrbitNodeThree} />
          <span className={styles.homeOrbitNode + ' ' + styles.homeOrbitNodeFour} />
          <span className={styles.homeAccentLabel}>BUILD · LEARN · CREATE</span>
        </div>
      </section>
    </main>
  );
}
