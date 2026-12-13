'use client';

import { useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import styles from '@/styles/AboutPage.module.css';

type SkillRow = { id: string; name: string; category: string; status: string };

const fallbackSkills = [
  { category: 'Languages', items: ['JavaScript', 'TypeScript', 'Java', 'Dart', 'SQL', 'C#', 'Python', 'PHP', 'Ruby (Learning)'] },
  { category: 'Development & AI', items: ['React', 'Next.js', 'Flutter', 'Web Development', 'Mobile App Development', 'AI & Machine Learning with Python'] },
  { category: 'Networking & Security', items: ['Networking Fundamentals', 'Burp Suite'] },
  { category: 'Design', items: ['Figma', 'Canva', 'UI/UX Design'] },
  { category: 'Tools', items: ['Git', 'GitHub', 'Linux'] },
  { category: 'Databases', items: ['PostgreSQL', 'MongoDB (Learning)'] },
];

export default function AboutPage() {
  const [skills, setSkills] = useState(fallbackSkills);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;
    void supabase.from('skills').select('id,name,category,status').eq('published', true).order('category').order('name')
      .then(({ data, error }) => {
        if (!active || error || !data) return;
        const grouped = data.reduce<Record<string, string[]>>((groups, skill) => {
          (groups[skill.category] ??= []).push(skill.name);
          return groups;
        }, {});
        setSkills(Object.entries(grouped).map(([category, items]) => ({ category, items })));
      });
    return () => { active = false; };
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerText}>
            <h1 className={styles.name}>Skills</h1>
            <p className={styles.role}>Technologies and tools I work with and continue to develop.</p>
          </div>
        </header>
        <main className={styles.content}>
          <section className={styles.section} aria-labelledby="skills-heading">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle} id="skills-heading">Skills</h2>
            </div>
            <div className={styles.sectionBody}>
              <div className={styles.skillsGrid}>
                {skills.map(group => (
                  <div className={styles.skillCategory} key={group.category}>
                    <h3 className={styles.skillTitle}>{group.category}</h3>
                    <div className={styles.skillTags}>
                      {group.items.map(item => <span className={styles.skillTag} key={item}>{item}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
