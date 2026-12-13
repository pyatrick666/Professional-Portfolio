'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { VscArrowRight, VscFilePdf, VscGithub, VscMail } from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/EcosystemPage.module.css';

const fallbackProjects = [
  { name: 'ChessMate', detail: 'Flutter · Mobile app', href: 'https://pyatrick666.itch.io/chessmate' },
  { name: '360° Cyber Awareness', detail: 'Interactive web project', href: 'https://pyatrick666.github.io/360-VR-/' },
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
type PublicSkill = { id: string; name: string; category: string; status: string };

export default function HomePage() {
  const [publishedProjects, setPublishedProjects] = useState<PublicProject[]>([]);
  const [publishedSkills, setPublishedSkills] = useState<PublicSkill[]>([]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void Promise.all([
      supabase.from('projects').select('id,title,summary,repository_url,demo_url').eq('status', 'published').order('featured', { ascending: false }).order('sort_order').limit(12),
      supabase.from('skills').select('id,name,category,status').eq('published', true).order('category').order('sort_order').limit(60),
    ]).then(([projectResult, skillResult]) => {
      if (!active) return;
      if (!projectResult.error && projectResult.data) setPublishedProjects(projectResult.data);
      if (!skillResult.error && skillResult.data) setPublishedSkills(skillResult.data);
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
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <section className={styles.hero} id="top">
        <div className={styles.heroCopy}>
          <div className={styles.identity}>
            <Image src="/profile.jpg" alt="Pratik Poudel" width={112} height={112} priority className={styles.profilePhoto} />
            <div className={styles.identityText}>
              <p className={styles.kicker}>INFORMATION TECHNOLOGY · NEPAL</p>
              <h1>Pratik Poudel</h1>
              <p className={styles.role}>Full-stack development · Networking · DevOps</p>
            </div>
          </div>
          <p className={styles.heroStatement}>Clean work.<br /><em>Useful solutions.</em></p>
          <p className={styles.lede}>
            I’m studying Computer Systems Engineering at ISMT College, Butwal, and building practical web, mobile, desktop and embedded projects.
          </p>
          <div className={styles.heroActions}>
            <Link href="/projects" className={styles.primary}>View projects <VscArrowRight /></Link>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={styles.ghost}><VscFilePdf /> View Resume</a>
          </div>
          <p className={styles.availability}><i /> Open for hire or internship</p>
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
              <span className={styles.projectInfo}>
                <span className={styles.projectText}><strong>{project.name}</strong><small>{project.detail}</small></span>
              </span>
              <VscArrowRight />
            </a>
          ))}
        </div>
      </section>

      {publishedSkills.length > 0 && <section className={styles.section} id="skills">
        <div className={styles.sectionHead}><div><p className={styles.kicker}>SKILLS</p><h2>What I’m learning and using</h2></div></div>
        <div className={styles.skillGroups}>
          {Array.from(new Set(publishedSkills.map(skill => skill.category))).map(category => (
            <div className={styles.skillGroup} key={category}>
              <h3>{category}</h3>
              <div className={styles.skillChips}>
                {publishedSkills.filter(skill => skill.category === category).map(skill => (
                  <span className={styles.skillChip} key={skill.id}>{skill.name}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>}

      <section className={styles.bottomGrid} id="contact">
        <div className={styles.contactCard}>
          <p className={styles.kicker}>CONTACT</p>
          <h2>Let’s work together.</h2>
          <p>Get in touch about opportunities, projects or professional connections.</p>
          <a href="mailto:pyatrick666@gmail.com?subject=Portfolio%20Enquiry" className={styles.primary}>Email me <VscArrowRight /></a>
          <div className={styles.socialLinks}>
            <a href="https://github.com/pyatrick666" target="_blank" rel="noreferrer"><VscGithub /> GitHub</a>
            <a href="https://www.linkedin.com/in/pratik-poudel-dev" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="mailto:pyatrick666@gmail.com"><VscMail /> Email</a>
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
