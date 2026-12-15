'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { VscArrowRight, VscFilePdf } from 'react-icons/vsc';
import styles from '@/styles/EcosystemPage.module.css';

type HeroSettings = {
  greeting: string;
  name: string;
  roles: string[];
  description: string;
  terminal_text: string;
  availability_text: string;
};

const defaultHero: HeroSettings = {
  greeting: 'Hello, I’m',
  name: 'Pratik Poudel',
  roles: ['Computer Systems Engineering', 'Web & Mobile Development', 'Networking & Technology'],
  description: 'I’m an Information Technology student focused on Computer Systems Engineering, building practical projects across web, mobile and embedded development. I enjoy turning ideas into useful technology while growing my skills in software development and networking.',
  terminal_text: 'building something useful',
  availability_text: 'Open to hire and teamwork',
};

export default function HomePage() {
  const [hero, setHero] = useState<HeroSettings>(defaultHero);
  const [activeRole, setActiveRole] = useState(0);

  useEffect(() => {
    if (hero.roles.length < 2) {
      setActiveRole(0);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveRole(current => (current + 1) % hero.roles.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [hero.roles]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void supabase.from('site_settings').select('value').eq('key', 'homepage_hero').eq('is_public', true).maybeSingle()
      .then(({ data }) => {
        if (!active || !data?.value) return;
        const value = data.value as Partial<HeroSettings>;
        setHero({
          ...defaultHero,
          ...value,
          roles: Array.isArray(value.roles) && value.roles.length ? value.roles : defaultHero.roles,
        });
      });
    return () => { active = false; };
  }, []);

  return (
    <main className={styles.homePage}>
      <section className={styles.homeHero} id="top" aria-labelledby="home-title">
        <div className={styles.homeIntro}>
          <div className={styles.homeIdentity}>
            <Image
              src="/profile.jpg"
              alt={hero.name}
              width={112}
              height={112}
              priority
              className={styles.homePortrait}
            />
            <div>
              <p className={styles.homeGreeting}>{hero.greeting}</p>
              <h1 id="home-title">{hero.name}<span>.</span></h1>
              <p className={styles.homeRole} aria-live="polite" aria-atomic="true">
                <span key={hero.roles[activeRole] || hero.roles[0]} className={styles.homeRoleActive}>
                  {hero.roles[activeRole] || hero.roles[0]}
                </span>
              </p>
            </div>
          </div>

          <p className={styles.homeDescription}>{hero.description}</p>

          <p className={styles.homeTerminalLine} aria-label="Currently building and learning">
            <span aria-hidden="true">&gt;</span>{hero.terminal_text}<span className={styles.homeTerminalCursor} aria-hidden="true" />
          </p>

          <div className={styles.availabilityBanner} role="status">
            <span aria-hidden="true" />
            {hero.availability_text}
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
