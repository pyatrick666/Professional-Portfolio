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
                <span>
                  {hero.roles[0] || defaultHero.roles[0]}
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
          <div className={styles.homeAccentRing} />
          <div className={styles.homeAccentCore}>PP</div>
          <span className={styles.homeAccentLabel}>BUILD · LEARN · CREATE</span>
        </div>
      </section>
    </main>
  );
}
