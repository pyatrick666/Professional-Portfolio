'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { VscArrowRight, VscFilePdf } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/EcosystemPage.module.css';

type PublicProject = {
  id: string;
  title: string;
  summary: string;
  repository_url: string | null;
  demo_url: string | null;
};

const fallbackProjects: PublicProject[] = [
  { id: 'chessmate', title: 'ChessMate', summary: 'Flutter chess game for mobile.', repository_url: 'https://github.com/pyatrick666/ChessMate', demo_url: 'https://pyatrick666.itch.io/chessmate' },
  { id: 'raspberrypi-pico', title: 'Raspberry Pi Pico Projects', summary: 'RP2040 experiments, including temperature and humidity monitoring.', repository_url: 'https://github.com/pyatrick666/RaspberryPi-PICO', demo_url: null },
  { id: 'carrentalapp', title: 'CarRentalApp', summary: 'C# Windows application for managing car rentals.', repository_url: 'https://github.com/pyatrick666/CarRentalApp', demo_url: null },
];

export default function HomePage() {
  const [projects, setProjects] = useState<PublicProject[]>(fallbackProjects);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void supabase.from('projects')
      .select('id,title,summary,repository_url,demo_url')
      .eq('status', 'published')
      .in('title', ['ChessMate', 'Raspberry Pi Pico Projects', 'CarRentalApp'])
      .order('featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        if (active && !error && data?.length) setProjects(data);
      });
    return () => { active = false; };
  }, []);

  return (
    <main className={styles.page}>
      <header className={styles.topline}>
        <span><i /> PRATIK POUDEL</span>
        <nav className={styles.topNav} aria-label="Main navigation">
          <Link href="/about">About</Link>
          <a href="#projects">Projects</a>
        </nav>
      </header>

      <section className={styles.hero} id="top">
        <div className={styles.heroCopy}>
          <div className={styles.identity}>
            <Image src="/profile.jpg" alt="Pratik Poudel" width={112} height={112} priority className={styles.profilePhoto} />
            <div className={styles.identityText}>
              <p className={styles.kicker}>PRATIK POUDEL</p>
              <h1>Pratik Poudel</h1>
            </div>
          </div>
          <div className={styles.heroActions}>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={styles.primary}><VscFilePdf /> View Resume</a>
          </div>
          <p className={styles.availability}><i /> Open to internships and hiring opportunities</p>
        </div>
      </section>

      <section className={styles.section} id="projects">
        <div className={styles.sectionHead}>
          <div><p className={styles.kicker}>MY WORK</p><h2>Projects</h2></div>
        </div>
        <div className={styles.projectList}>
          {projects.map((project, index) => {
            const href = project.demo_url || project.repository_url || 'https://github.com/pyatrick666';
            return (
              <a href={href} target="_blank" rel="noreferrer" className={styles.projectRow} key={project.id}>
                <span className={styles.projectIndex}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.projectInfo}>
                  <span className={styles.projectText}><strong>{project.title}</strong><small>{project.summary}</small></span>
                </span>
                <VscArrowRight />
              </a>
            );
          })}
        </div>
      </section>

      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} Pratik Poudel</span>
        <Link href="/studio/login">Admin portal</Link>
      </footer>
    </main>
  );
}
