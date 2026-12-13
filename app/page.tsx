'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { VscArrowRight, VscFilePdf } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/EcosystemPage.module.css';

const fallbackProjects = [
  { name: 'ChessMate', detail: 'Flutter · Mobile app', href: 'https://pyatrick666.itch.io/chessmate' },
  { name: 'Raspberry Pi Pico', detail: 'Temperature and humidity monitoring', href: 'https://github.com/pyatrick666/RaspberryPi-PICO' },
  { name: 'CarRentalApp', detail: 'C# · Windows application', href: 'https://github.com/pyatrick666/CarRentalApp' },
];

type PublicProject = {
  id: string;
  title: string;
  summary: string;
  repository_url: string | null;
  demo_url: string | null;
};

export default function HomePage() {
  const [publishedProjects, setPublishedProjects] = useState<PublicProject[]>([]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void supabase.from('projects')
      .select('id,title,summary,repository_url,demo_url')
      .eq('status', 'published')
      .order('featured', { ascending: false })
      .order('sort_order')
      .limit(3)
      .then(({ data, error }) => {
        if (active && !error && data) setPublishedProjects(data);
      });
    return () => { active = false; };
  }, []);

  const projects = publishedProjects.length
    ? publishedProjects.map(project => ({
        name: project.title,
        detail: project.summary,
        href: project.demo_url || project.repository_url || 'https://github.com/pyatrick666',
        key: project.id,
      }))
    : fallbackProjects.map(project => ({ ...project, key: project.name }));

  return (
    <main className={styles.page}>
      <header className={styles.topline}>
        <span><i /> PRATIK POUDEL</span>
        <nav className={styles.topNav} aria-label="Main navigation">
          <a href="#projects">Projects</a>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </header>

      <section className={styles.hero} id="top">
        <div className={styles.heroCopy}>
          <div className={styles.identity}>
            <Image src="/profile.jpg" alt="Pratik Poudel" width={112} height={112} priority className={styles.profilePhoto} />
            <div className={styles.identityText}>
              <p className={styles.kicker}>INFORMATION TECHNOLOGY · NEPAL</p>
              <h1>Pratik Poudel</h1>
              <p className={styles.role}>Computer Systems Engineering</p>
            </div>
          </div>
          <p className={styles.heroStatement}>Clean work.<br /><em>Useful solutions.</em></p>
          <p className={styles.lede}>I build practical software and technology projects across web, mobile and desktop.</p>
          <div className={styles.heroActions}>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={styles.primary}><VscFilePdf /> View Resume</a>
            <Link href="/projects" className={styles.ghost}>Explore projects <VscArrowRight /></Link>
          </div>
          <p className={styles.availability}><i /> Open to internships and job opportunities</p>
        </div>
      </section>

      <section className={styles.section} id="projects">
        <div className={styles.sectionHead}>
          <div><p className={styles.kicker}>SELECTED WORK</p><h2>Projects</h2></div>
          <Link href="/projects" className={styles.textLink}>All projects <VscArrowRight /></Link>
        </div>
        <div className={styles.projectList}>
          {projects.map((project, index) => (
            <a href={project.href} target="_blank" rel="noreferrer" className={styles.projectRow} key={project.key}>
              <span className={styles.projectIndex}>{String(index + 1).padStart(2, '0')}</span>
              <span className={styles.projectInfo}><span className={styles.projectText}><strong>{project.name}</strong><small>{project.detail}</small></span></span>
              <VscArrowRight />
            </a>
          ))}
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
