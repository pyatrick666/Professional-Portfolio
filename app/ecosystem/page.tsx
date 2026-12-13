'use client';

import Link from 'next/link';
import Image from 'next/image';
import { VscArrowRight, VscCode, VscGithub, VscGlobe, VscLayers, VscRocket, VscShield, VscTerminal } from 'react-icons/vsc';
import { useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/EcosystemPage.module.css';

const workspaces = [
  { icon: VscCode, title: 'Full-stack studio', tag: 'BUILD', copy: 'Web applications, APIs, databases and practical product experiments.', href: '/projects', tone: 'blue' },
  { icon: VscRocket, title: 'AI & automation lab', tag: 'EXPERIMENT', copy: 'Python, machine learning concepts and useful workflow automation.', href: 'https://github.com/pyatrick666', tone: 'violet' },
  { icon: VscShield, title: 'Networking & security', tag: 'LEARN', copy: 'Networking fundamentals, security concepts and safe lab-based practice.', href: 'https://github.com/pyatrick666', tone: 'green' },
  { icon: VscLayers, title: 'DevOps workspace', tag: 'IN PROGRESS', copy: 'Git workflows, CI/CD, deployment notes and infrastructure learning.', href: 'https://github.com/pyatrick666', tone: 'orange' },
];

const projects = [
  { name: 'ChessMate', detail: 'Flutter · Mobile application', href: 'https://pyatrick666.itch.io/chessmate', state: 'PROJECT' },
  { name: '360° Cyber Awareness', detail: 'Web · Interactive learning', href: 'https://pyatrick666.github.io/360-VR-/', state: 'PROJECT' },
  { name: 'Raspberry Pi Pico', detail: 'RP2040 · Embedded systems', href: 'https://github.com/pyatrick666/RaspberryPi-PICO', state: 'PROJECT' },
  { name: 'CarRentalApp', detail: 'C# · Windows desktop', href: 'https://github.com/pyatrick666/CarRentalApp', state: 'PROJECT' },
];

type PublicProject = { id: string; title: string; summary: string; repository_url: string | null; demo_url: string | null };
type PublicSkill = { id: string; name: string; category: string; status: string };
type PublicMedia = { id: string; project_id: string; storage_path: string; media_type: 'image' | 'video' | 'diagram'; alt_text: string };
type PublicMilestone = { id: string; title: string; description: string; category: string; occurred_at: string; evidence_url: string | null };

export default function EcosystemPage() {
  const [publishedProjects, setPublishedProjects] = useState<PublicProject[]>([]);
  const [publishedSkills, setPublishedSkills] = useState<PublicSkill[]>([]);
  const [publishedMedia, setPublishedMedia] = useState<PublicMedia[]>([]);
  const [publishedMilestones, setPublishedMilestones] = useState<PublicMilestone[]>([]);
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void Promise.all([
      supabase.from('projects').select('id,title,summary,repository_url,demo_url').eq('status','published').order('featured',{ascending:false}).order('sort_order').limit(12),
      supabase.from('skills').select('id,name,category,status').eq('published',true).order('category').order('sort_order').limit(60),
      supabase.from('project_media').select('id,project_id,storage_path,media_type,alt_text,projects!inner(status)').eq('projects.status','published').order('sort_order').limit(40),
      supabase.from('milestones').select('id,title,description,category,occurred_at,evidence_url').eq('published',true).order('occurred_at',{ascending:false}).limit(12),
    ]).then(([projectResult, skillResult, mediaResult, milestoneResult]) => {
      if (!active) return;
      if (!projectResult.error && projectResult.data) setPublishedProjects(projectResult.data);
      if (!skillResult.error && skillResult.data) setPublishedSkills(skillResult.data);
      if (!mediaResult.error && mediaResult.data) setPublishedMedia(mediaResult.data as PublicMedia[]);
      if (!milestoneResult.error && milestoneResult.data) setPublishedMilestones(milestoneResult.data);
    });
    return () => { active = false; };
  }, []);
  return (
    <main className={styles.page}>
      <div className={styles.topline}><span><i /> PERSONAL DEVELOPER WORKSPACE</span><Link href="/">← Back to VS Code portfolio</Link></div>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>PRATIK.POUDEL / DEVELOPER ECOSYSTEM</p>
          <h1>Build. Learn.<br /><em>Ship useful things.</em></h1>
          <p className={styles.lede}>A working map of my software projects, technical explorations and the systems I’m learning to build. One place for the work behind the portfolio.</p>
          <div className={styles.heroActions}><Link href="/projects" className={styles.primary}>Explore projects <VscArrowRight /></Link><a href="https://github.com/pyatrick666" target="_blank" rel="noreferrer" className={styles.ghost}><VscGithub /> GitHub profile</a></div>
        </div>
        <div className={styles.terminal}>
          <div className={styles.terminalHead}><span /><span /><span /><small>pratik@workspace — zsh</small></div>
          <div className={styles.terminalBody}>
            <p><b>➜</b> whoami</p><strong>Pratik Poudel</strong>
            <p><b>➜</b> focus --current</p><span>Full-stack · AI · Networking · DevOps</span>
            <p><b>➜</b> status</p><span className={styles.terminalOk}>● Open to internships & collaboration</span>
            <p><b>➜</b> echo $LOCATION</p><span>Siddharthanagar, Nepal</span>
            <p className={styles.cursorLine}><b>➜</b> <i /></p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}><div><p className={styles.kicker}>01 / WORKSPACES</p><h2>Four areas of exploration</h2></div><span className={styles.muted}>A balanced technical focus</span></div>
        <div className={styles.workspaceGrid}>
          {workspaces.map((item) => { const Icon = item.icon; return <a className={styles.workspace} href={item.href} key={item.title}><div className={styles.workspaceTop}><span className={styles[item.tone]}><Icon /></span><small>{item.tag}</small></div><h3>{item.title}</h3><p>{item.copy}</p><span className={styles.cardArrow}>Open workspace <VscArrowRight /></span></a>; })}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHead}><div><p className={styles.kicker}>02 / SELECTED BUILDS</p><h2>Projects with something to show</h2></div><Link href="/projects" className={styles.textLink}>All projects <VscArrowRight /></Link></div>
        <div className={styles.projectList}>{(publishedProjects.length ? publishedProjects.map(project => ({name:project.title,detail:project.summary,href:project.demo_url || project.repository_url || 'https://github.com/pyatrick666',state:'PUBLISHED',key:project.id,image:publishedMedia.find(item=>item.project_id===project.id && item.media_type==='image')})) : projects.map(project => ({name:project.name,detail:project.detail,href:project.href,state:project.state,key:project.name,image:undefined}))).map((project, index) => <a href={project.href} target="_blank" rel="noreferrer" className={styles.projectRow} key={project.key}><span className={styles.projectIndex}>0{index + 1}</span><span className={styles.projectInfo}>{project.image && <Image className={styles.projectThumb} src={getSupabaseBrowserClient()?.storage.from('portfolio-media').getPublicUrl(project.image.storage_path).data.publicUrl ?? ''} alt={project.image.alt_text} width={152} height={108} unoptimized />}<span className={styles.projectText}><strong>{project.name}</strong><small>{project.detail}</small></span></span><span className={styles.projectState}>{project.state}</span><VscArrowRight /></a>)}</div>
      </section>


      {publishedMedia.length > 0 && <section className={styles.section}>
        <div className={styles.sectionHead}><div><p className={styles.kicker}>03 / BUILD GALLERY</p><h2>Work in progress, shown clearly</h2></div><span className={styles.muted}>Published project media</span></div>
        <div className={styles.mediaGrid}>{publishedMedia.map(item=>{
          const project=publishedProjects.find(entry=>entry.id===item.project_id);
          const src=getSupabaseBrowserClient()?.storage.from('portfolio-media').getPublicUrl(item.storage_path).data.publicUrl ?? '';
          return <article className={styles.mediaCard} key={item.id}>
            <div className={styles.mediaFrame}>
              {item.media_type==='video' ? <video src={src} controls preload="metadata" aria-label={item.alt_text} /> : <Image src={src} alt={item.alt_text} width={640} height={400} unoptimized />}
            </div>
            <div className={styles.mediaCaption}><strong>{project?.title ?? 'Project media'}</strong><p>{item.alt_text}</p></div>
          </article>;
        })}</div>
      </section>}
      {publishedSkills.length > 0 && <section className={styles.section}>
        <div className={styles.sectionHead}><div><p className={styles.kicker}>03 / SKILL MAP</p><h2>Skills with a clear status</h2></div><span className={styles.muted}>Published from the private Studio</span></div>
        <div className={styles.skillGroups}>{Array.from(new Set(publishedSkills.map(skill=>skill.category))).map(category=><div className={styles.skillGroup} key={category}><h3>{category}</h3><div className={styles.skillChips}>{publishedSkills.filter(skill=>skill.category===category).map(skill=><span className={styles.skillChip} key={skill.id}>{skill.name}<small>{skill.status}</small></span>)}</div></div>)}</div>
      </section>}

      {publishedMilestones.length > 0 && <section className={styles.section}>
        <div className={styles.sectionHead}><div><p className={styles.kicker}>04 / MILESTONES</p><h2>Progress over time</h2></div><span className={styles.muted}>Published updates and achievements</span></div>
        <div className={styles.milestoneList}>{publishedMilestones.map(item=><article className={styles.milestone} key={item.id}><div className={styles.milestoneDate}>{new Date(`${item.occurred_at}T00:00:00`).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})}</div><div><span className={styles.milestoneCategory}>{item.category}</span><h3>{item.title}</h3><p>{item.description}</p>{item.evidence_url && <a href={item.evidence_url} target="_blank" rel="noreferrer">View evidence <VscArrowRight /></a>}</div></article>)}</div>
      </section>}
      <section className={styles.bottomGrid}>
        <div className={styles.noteCard}><p className={styles.kicker}>05 / CURRENT DIRECTION</p><h2>Learning by building, not collecting badges.</h2><p>My current coursework includes Database Development and DevOps & Agile Development. I’m using projects to turn concepts into practical experience and keeping the difference between demonstrated skills and active learning clear.</p><Link href="/about" className={styles.textLink}>More about my background <VscArrowRight /></Link></div>
        <div className={styles.contactCard}><VscTerminal className={styles.contactIcon} /><p className={styles.kicker}>06 / LET’S CONNECT</p><h2>Have a useful problem to solve?</h2><p>I’m open to internship opportunities, team projects and professional connections.</p><a href="mailto:pyatrick666@gmail.com?subject=Developer%20Ecosystem%20Enquiry" className={styles.primary}>Start a conversation <VscArrowRight /></a></div>
      </section>
      <footer className={styles.footer}><span>© {new Date().getFullYear()} Pratik Poudel</span><span><VscGlobe /> pratikpoudel.info.np</span><a href="https://github.com/pyatrick666" target="_blank" rel="noreferrer">Open source work <VscArrowRight /></a></footer>
    </main>
  );
}
