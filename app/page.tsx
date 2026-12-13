'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import {
  VscArrowRight, VscCode, VscFilePdf, VscGithub, VscGlobe,
  VscLayers, VscMail, VscRocket, VscShield, VscTerminal,
} from 'react-icons/vsc';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/EcosystemPage.module.css';
import PortfolioAssistant from '@/components/PortfolioAssistant';

const workspaces = [
  { icon: VscCode, title: 'Web & application development', tag: 'BUILDING', copy: 'Websites, booking flows and database-backed tools. Recent work includes React, Next.js and Supabase projects.', href: '/projects', tone: 'blue' },
  { icon: VscRocket, title: 'Python, AI & automation', tag: 'EXPLORING', copy: 'Python projects, machine-learning concepts and small automation experiments. This is an area I’m continuing to develop.', href: 'https://github.com/pyatrick666', tone: 'violet' },
  { icon: VscShield, title: 'Networking & security', tag: 'LEARNING', copy: 'Networking fundamentals, cyber-awareness work and security concepts practised in controlled learning environments.', href: 'https://github.com/pyatrick666', tone: 'green' },
  { icon: VscLayers, title: 'DevOps & databases', tag: 'COURSEWORK', copy: 'Working through database development, Git workflows, CI/CD and deployment as part of my current studies and projects.', href: 'https://github.com/pyatrick666', tone: 'orange' },
];

const fallbackProjects = [
  { name: 'ChessMate', detail: 'Flutter · Mobile application', href: 'https://pyatrick666.itch.io/chessmate', state: 'PROJECT' },
  { name: '360° Cyber Awareness', detail: 'Web · Interactive learning', href: 'https://pyatrick666.github.io/360-VR-/', state: 'PROJECT' },
  { name: 'Raspberry Pi Pico', detail: 'RP2040 · Embedded systems', href: 'https://github.com/pyatrick666/RaspberryPi-PICO', state: 'PROJECT' },
  { name: 'CarRentalApp', detail: 'C# · Windows desktop', href: 'https://github.com/pyatrick666/CarRentalApp', state: 'PROJECT' },
];

type PublicProject = { id: string; title: string; summary: string; repository_url: string | null; demo_url: string | null };
type PublicSkill = { id: string; name: string; category: string; status: string };
type PublicMedia = { id: string; project_id: string; storage_path: string; media_type: 'image' | 'video' | 'diagram'; alt_text: string };

export default function HomePage() {
  const [publishedProjects, setPublishedProjects] = useState<PublicProject[]>([]);
  const [publishedSkills, setPublishedSkills] = useState<PublicSkill[]>([]);
  const [publishedMedia, setPublishedMedia] = useState<PublicMedia[]>([]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void Promise.all([
      supabase.from('projects').select('id,title,summary,repository_url,demo_url').eq('status', 'published').order('featured', { ascending: false }).order('sort_order').limit(12),
      supabase.from('skills').select('id,name,category,status').eq('published', true).order('category').order('sort_order').limit(60),
      supabase.from('project_media').select('id,project_id,storage_path,media_type,alt_text,projects!inner(status)').eq('projects.status', 'published').order('sort_order').limit(40),
    ]).then(([projectResult, skillResult, mediaResult]) => {
      if (!active) return;
      if (!projectResult.error && projectResult.data) setPublishedProjects(projectResult.data);
      if (!skillResult.error && skillResult.data) setPublishedSkills(skillResult.data);
      if (!mediaResult.error && mediaResult.data) setPublishedMedia(mediaResult.data as PublicMedia[]);
    });
    return () => { active = false; };
  }, []);

  const supabase = getSupabaseBrowserClient();
  const getMediaUrl = (path: string) => supabase?.storage.from('portfolio-media').getPublicUrl(path).data.publicUrl ?? '';

  const projects = publishedProjects.length
    ? publishedProjects.map(project => ({
        name: project.title,
        detail: project.summary,
        href: project.demo_url || project.repository_url || 'https://github.com/pyatrick666',
        state: 'PUBLISHED',
        key: project.id,
        image: publishedMedia.find(item => item.project_id === project.id && item.media_type === 'image'),
      }))
    : fallbackProjects.map(project => ({ ...project, key: project.name, image: undefined }));

  return (
    <main className={styles.page}>
      <header className={styles.topline}>
        <span><i /> PRATIK POUDEL <b className={styles.toplineDivider}>/</b> PROFESSIONAL PORTFOLIO</span>
        <nav className={styles.topNav} aria-label="Main navigation">
          <a href="#workspaces">Focus</a>
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#assistant">AI assistant</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <section className={styles.hero} id="top">
        <div className={styles.heroCopy}>
          <div className={styles.identity}>
            <Image src="/profile.jpg" alt="Pratik Poudel" width={112} height={112} priority className={styles.profilePhoto} />
            <div className={styles.identityText}>
              <p className={styles.kicker}>INFORMATION TECHNOLOGY · COMPUTER SYSTEMS ENGINEERING</p>
              <h1>Pratik Poudel</h1>
              <p className={styles.role}>Full-stack development · AI · Networking · DevOps</p>
            </div>
          </div>
          <p className={styles.heroStatement}>I like making<br /><em>technology useful.</em></p>
          <p className={styles.lede}>
            I’m studying BSc (Hons) Information Technology at ISMT College in Butwal, Nepal, affiliated with the University of Sunderland. I’m based in Siddharthanagar, Bhairahawa. This site brings together the apps, websites and technical experiments I’ve worked on, along with the areas I’m currently learning. I’m looking for an internship where I can contribute, learn from a team and keep building.
          </p>
          <div className={styles.heroActions}>
            <Link href="/projects" className={styles.primary}>Explore projects <VscArrowRight /></Link>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={styles.ghost}><VscFilePdf /> View Resume</a>
            <Link href="/contact" className={styles.ghost}>Contact me <VscArrowRight /></Link>
          </div>
          <p className={styles.availability}><i /> Open to internships and entry-level opportunities</p>
        </div>
        <div className={styles.terminal}>
          <div className={styles.terminalHead}><span /><span /><span /><small>pratik@workspace — zsh</small></div>
          <div className={styles.terminalBody}>
            <p><b>➜</b> whoami</p><strong>Pratik Poudel</strong>
            <p><b>➜</b> education</p><span>ISMT College · University of Sunderland</span>
            <p><b>➜</b> focus --current</p><span>Full-stack · AI · Networking · DevOps</span>
            <p><b>➜</b> status</p><span className={styles.terminalOk}>● Open to internships & collaboration</span>
            <p><b>➜</b> echo $LOCATION</p><span>Siddharthanagar, Nepal</span>
            <p className={styles.cursorLine}><b>➜</b> <i /></p>
          </div>
        </div>
      </section>

      <section className={styles.section} id="assistant"><PortfolioAssistant /></section>

      <section className={styles.section} id="workspaces">
        <div className={styles.sectionHead}><div><p className={styles.kicker}>01 / WHAT I WORK ON</p><h2>Areas I spend time building and learning</h2></div><span className={styles.muted}>A balanced technical focus</span></div>
        <div className={styles.workspaceGrid}>
          {workspaces.map(item => { const Icon = item.icon; return <a className={styles.workspace} href={item.href} key={item.title}><div className={styles.workspaceTop}><span className={styles[item.tone]}><Icon /></span><small>{item.tag}</small></div><h3>{item.title}</h3><p>{item.copy}</p><span className={styles.cardArrow}>See related work <VscArrowRight /></span></a>; })}
        </div>
      </section>

      <section className={styles.section} id="projects">
        <div className={styles.sectionHead}><div><p className={styles.kicker}>02 / PROJECTS</p><h2>A selection of things I’ve built</h2></div><Link href="/projects" className={styles.textLink}>Project details <VscArrowRight /></Link></div>
        <div className={styles.projectList}>
          {projects.map((project, index) => <a href={project.href} target="_blank" rel="noreferrer" className={styles.projectRow} key={project.key}>
            <span className={styles.projectIndex}>{String(index + 1).padStart(2, '0')}</span>
            <span className={styles.projectInfo}>{project.image && <Image className={styles.projectThumb} src={getMediaUrl(project.image.storage_path)} alt={project.image.alt_text} width={152} height={108} unoptimized />}<span className={styles.projectText}><strong>{project.name}</strong><small>{project.detail}</small></span></span>
            <span className={styles.projectState}>{project.state}</span><VscArrowRight />
          </a>)}
        </div>
      </section>

      {publishedMedia.length > 0 && <section className={styles.section} id="gallery">
        <div className={styles.sectionHead}><div><p className={styles.kicker}>03 / BUILD GALLERY</p><h2>Work in progress, shown clearly</h2></div><span className={styles.muted}>Published project media</span></div>
        <div className={styles.mediaGrid}>{publishedMedia.map(item => {
          const project = publishedProjects.find(entry => entry.id === item.project_id);
          const src = getMediaUrl(item.storage_path);
          return <article className={styles.mediaCard} key={item.id}>
            <div className={styles.mediaFrame}>{item.media_type === 'video' ? <video src={src} controls preload="metadata" aria-label={item.alt_text} /> : <Image src={src} alt={item.alt_text} width={640} height={400} unoptimized />}</div>
            <div className={styles.mediaCaption}><strong>{project?.title ?? 'Project media'}</strong><p>{item.alt_text}</p></div>
          </article>;
        })}</div>
      </section>}

      {publishedSkills.length > 0 && <section className={styles.section} id="skills">
        <div className={styles.sectionHead}><div><p className={styles.kicker}>04 / SKILL MAP</p><h2>Skills with a clear status</h2></div><span className={styles.muted}>Skills and topics, with current status</span></div>
        <div className={styles.skillGroups}>{Array.from(new Set(publishedSkills.map(skill => skill.category))).map(category => <div className={styles.skillGroup} key={category}><h3>{category}</h3><div className={styles.skillChips}>{publishedSkills.filter(skill => skill.category === category).map(skill => <span className={styles.skillChip} key={skill.id}>{skill.name}<small>{skill.status}</small></span>)}</div></div>)}</div>
      </section>}

      <section className={styles.bottomGrid} id="contact">
        <div className={styles.noteCard}><p className={styles.kicker}>05 / CURRENT STUDIES</p><h2>What I’m working through now</h2><p>My current Stage 2 modules are CET253 Database Development and CET252 DevOps and Agile Development. I’m using coursework and personal projects to practise what I’m learning. The skills section above shows the status of each topic, rather than presenting everything as professional experience.</p><Link href="/about" className={styles.textLink}>Education and background <VscArrowRight /></Link></div>
        <div className={styles.contactCard}><VscTerminal className={styles.contactIcon} /><p className={styles.kicker}>06 / CONTACT</p><h2>Let’s talk about an opportunity or project.</h2><p>If you’re hiring interns, building a team or have a project to discuss, feel free to get in touch.</p><a href="mailto:pyatrick666@gmail.com?subject=Portfolio%20Enquiry" className={styles.primary}>Start a conversation <VscArrowRight /></a><div className={styles.socialLinks}><a href="https://github.com/pyatrick666" target="_blank" rel="noreferrer"><VscGithub /> GitHub</a><a href="https://www.linkedin.com/in/pratik-poudel-b3264a263/" target="_blank" rel="noreferrer">LinkedIn</a><a href="mailto:pyatrick666@gmail.com"><VscMail /> Email</a></div></div>
      </section>

      <footer className={styles.footer}><span>© {new Date().getFullYear()} Pratik Poudel</span><span><VscGlobe /> pratikpoudel.info.np</span><a href="https://github.com/pyatrick666" target="_blank" rel="noreferrer">GitHub <VscArrowRight /></a><Link href="/studio/login" className={styles.footerAdmin}><VscShield /> Admin portal <VscArrowRight /></Link></footer>
    </main>
  );
}
