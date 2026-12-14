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

          <p className={styles.homeTerminalLine} aria-label="Currently building and learning">
            <span aria-hidden="true">&gt;</span> building something useful<span className={styles.homeTerminalCursor} aria-hidden="true" />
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
          <svg className={styles.homeNetwork} viewBox="0 0 320 320" fill="none" focusable="false">
            <path className={styles.homeNetworkPath} d="M48 82 105 48 164 77 238 48 274 111 246 190 278 244 208 273 145 250 76 275 43 210 70 150 48 82Z" />
            <path className={styles.homeNetworkPath} d="m105 48-35 102 94-73 74-29-74 106-48 96 92 23-2-109 70-53-24 79" />
            <path className={styles.homeNetworkPath} d="m43 210 121-57 82 37-82-37-94-3 94 3 38 120" />
            <circle className={styles.homeNetworkPulse} cx="105" cy="48" r="3" />
            <circle className={styles.homeNetworkPulse} cx="238" cy="48" r="3" />
            <circle className={styles.homeNetworkPulse} cx="274" cy="111" r="3" />
            <circle className={styles.homeNetworkPulse} cx="246" cy="190" r="3" />
            <circle className={styles.homeNetworkPulse} cx="208" cy="273" r="3" />
            <circle className={styles.homeNetworkPulse} cx="76" cy="275" r="3" />
            <circle className={styles.homeNetworkPulse} cx="43" cy="210" r="3" />
          </svg>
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
