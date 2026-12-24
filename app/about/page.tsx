'use client';

import { useEffect, useState } from 'react';
import { VscGithub, VscMail } from 'react-icons/vsc';
import Link from 'next/link';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/AboutPage.module.css';

type Education = { period: string; qualification: string; institution: string; note?: string };
type SkillGroup = { category: string; items: string[] };
type AboutContent = { name: string; role: string; location: string; githubUrl: string; contactUrl: string; intro: string[]; education: Education[]; skills: SkillGroup[]; focus: string };

const fallbackAbout: AboutContent = {
  name: 'Pratik Poudel',
  role: 'BSc (Hons) Information Technology — Computer Systems Engineering',
  location: 'Siddharthanagar, Bhairahawa, Nepal',
  githubUrl: 'https://github.com/pyatrick666',
  contactUrl: '/contact',
  intro: [
    'I’m Pratik Poudel, an undergraduate Information Technology student specialising in Computer Systems Engineering at ISMT College, Butwal, Nepal, affiliated with the University of Sunderland. I turn academic learning into practical software and technology projects.',
    'My project work spans web, desktop, mobile, database-backed and embedded applications. I have worked with C#, Python, PHP, JavaScript, TypeScript, React, Flutter, SQL, MySQL, PostgreSQL and related tools. I also bring three years of customer-facing professional experience, strengthening my communication, teamwork and problem-solving skills. I am looking to contribute to a development team in Nepal or remotely while continuing to grow through real-world engineering work.'
  ],
  education: [
    { period: '2025 — Present', qualification: 'BSc (Hons) Information Technology — Computer Systems Engineering', institution: 'ISMT College, Butwal, Nepal · University of Sunderland', note: 'Expected graduation: 2028' },
    { period: '2019 — 2021', qualification: '+2 Computer Science', institution: 'New Horizon College, Butwal, Nepal' }
  ],
  skills: [
    { category: 'Programming', items: ['C#', 'Python', 'PHP', 'JavaScript', 'TypeScript', 'Dart', 'Java', 'SQL', 'C (Familiar)', 'Ruby (Learning)'] },
    { category: 'Web & Application Development', items: ['HTML5', 'CSS3', 'Bootstrap', 'Tailwind CSS', 'React', 'Next.js', 'Vite', 'Node.js', 'Express', 'FastAPI', 'Flutter', 'Windows Forms', 'A-Frame'] },
    { category: 'Databases & Data Access', items: ['MySQL', 'PostgreSQL', 'SQL Server', 'SQLite', 'Supabase', 'SQLAlchemy', 'ADO.NET', 'MongoDB (Learning)'] },
    { category: 'Networking & Security', items: ['Networking Fundamentals', 'Troubleshooting', 'Burp Suite', 'Cybersecurity Awareness'] },
    { category: 'Tools & Platforms', items: ['Git', 'GitHub', 'Linux', 'Visual Studio', 'VS Code', 'XAMPP', 'Render', 'Android'] },
    { category: 'Design & Additional Study', items: ['Figma', 'UI/UX Design', 'Canva', 'Graphic Design', 'AI & Machine Learning with Python', 'DevOps & Agile (Coursework)'] }
  ],
  focus: 'I’m open to teamwork or hire. I’m looking to contribute to real projects, collaborate with a team and keep improving through practical experience.'
};

export default function AboutPage() {
  const [content, setContent] = useState<AboutContent>(fallbackAbout);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void supabase.from('site_settings').select('value').eq('key', 'about_page').eq('is_public', true).maybeSingle()
      .then(({ data, error }) => {
        if (!active || error || !data?.value) return;
        const value = data.value as Partial<AboutContent>;
        setContent({
          name: typeof value.name === 'string' ? value.name : fallbackAbout.name,
          role: typeof value.role === 'string' ? value.role : fallbackAbout.role,
          location: typeof value.location === 'string' ? value.location : fallbackAbout.location,
          githubUrl: typeof value.githubUrl === 'string' ? value.githubUrl : fallbackAbout.githubUrl,
          contactUrl: typeof value.contactUrl === 'string' ? value.contactUrl : fallbackAbout.contactUrl,
          intro: Array.isArray(value.intro) ? value.intro : fallbackAbout.intro,
          education: Array.isArray(value.education) ? value.education : fallbackAbout.education,
          skills: Array.isArray(value.skills) ? value.skills : fallbackAbout.skills,
          focus: typeof value.focus === 'string' ? value.focus : fallbackAbout.focus,
        });
      });
    return () => { active = false; };
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.headerText}>
              <h1 className={styles.name}>{content.name}</h1>
              <p className={styles.role}>{content.role}</p>
              <div className={styles.location}><span className={styles.dot} />{content.location}</div>
            </div>
          </div>
          <div className={styles.headerActions}>
            <a href={content.githubUrl} target="_blank" rel="noopener noreferrer" className={styles.iconButton} aria-label="GitHub profile"><VscGithub size={20} /></a>
            <Link href={content.contactUrl} className={styles.iconButton} aria-label="Contact me"><VscMail size={20} /></Link>
          </div>
        </header>
        <div className={styles.content}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}><span className={styles.sectionNumber}>01</span><h2 className={styles.sectionTitle}>About</h2></div>
            <div className={styles.sectionBody}>
              {content.intro.map((paragraph, index) => <p className={styles.paragraph} key={index}>{paragraph}</p>)}
            </div>
          </section>
          <section className={styles.section}>
            <div className={styles.sectionHeader}><span className={styles.sectionNumber}>02</span><h2 className={styles.sectionTitle}>Education</h2></div>
            <div className={styles.sectionBody}>
              {content.education.map((item, index) => (
                <div className={styles.experienceCard} key={index}>
                  <div className={styles.expMeta}><span className={styles.expPeriod}>{item.period}</span></div>
                  <h3 className={styles.expRole}>{item.qualification}</h3>
                  <p className={styles.expCompany}>{item.institution}</p>
                  {item.note && <ul className={styles.expList}><li>{item.note}</li></ul>}
                </div>
              ))}
            </div>
          </section>
          <section className={styles.section}>
            <div className={styles.sectionHeader}><span className={styles.sectionNumber}>03</span><h2 className={styles.sectionTitle}>Skills</h2></div>
            <div className={styles.sectionBody}>
              <div className={styles.skillsGrid}>
                {content.skills.map(group => (
                  <div className={styles.skillCategory} key={group.category}>
                    <h4 className={styles.skillTitle}>{group.category}</h4>
                    <div className={styles.skillTags}>{group.items.map(item => <span className={styles.skillTag} key={item}>{item}</span>)}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className={styles.section}>
            <div className={styles.sectionHeader}><span className={styles.sectionNumber}>04</span><h2 className={styles.sectionTitle}>Current Focus</h2></div>
            <div className={styles.sectionBody}><p className={styles.paragraph}>{content.focus}</p></div>
          </section>
        </div>
        <footer className={styles.footer}><Link href="/projects" className={styles.footerLink}>View my projects →</Link></footer>
      </div>
    </div>
  );
}
