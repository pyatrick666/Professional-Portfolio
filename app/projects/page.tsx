'use client';

import { useEffect, useState } from 'react';
import { Metadata } from 'next';
import { VscFolderOpened, VscGithub, VscLinkExternal } from 'react-icons/vsc';

import ProjectCard from '@/components/ProjectCard';
import { projects as fallbackProjects } from '@/data/projects';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { Project } from '@/types';

import styles from '@/styles/ProjectsPage.module.css';

type DatabaseProject = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  repository_url: string | null;
  demo_url: string | null;
  featured: boolean;
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  const [loading, setLoading] = useState(true);
  const [usingDatabase, setUsingDatabase] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProjects = async () => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        if (active) setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('projects')
        .select('id,slug,title,summary,description,repository_url,demo_url,featured')
        .eq('status', 'published')
        .order('featured', { ascending: false })
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (!active) return;
      if (error) {
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as DatabaseProject[];
      const mapped: Project[] = rows.map((row) => {
        const localMatch = fallbackProjects.find((item) =>
          item.slug === row.slug || item.title.toLowerCase() === row.title.toLowerCase()
        );
        return {
          title: row.title,
          description: row.summary?.trim() || row.description?.trim() || 'Project details will be added soon.',
          logo: localMatch?.logo ?? '',
          link: row.demo_url || row.repository_url || 'https://github.com/pyatrick666',
          slug: row.slug,
        };
      });

      setProjects(mapped);
      setUsingDatabase(true);
      setLoading(false);
    };

    void loadProjects();
    return () => { active = false; };
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <div className={styles.iconWrapper}><VscFolderOpened className={styles.icon} size={24} /></div>
            <div className={styles.meta}>
              <span className={styles.count}>{loading ? 'Loading projects…' : `${projects.length} Projects`}</span>
            </div>
          </div>
          <div className={styles.headerContent}>
            <h1 className={styles.title}>Featured Work</h1>
            <p className={styles.subtitle}>
              A selection of projects across mobile, desktop, web, embedded systems, and interactive learning.
              Project details are maintained through the private Studio.
            </p>
            {usingDatabase && <p className={styles.databaseNote}>Project list synced with the portfolio database.</p>}
          </div>
        </header>

        {projects.length > 0 ? (
          <div className={styles.timeline}>
            {projects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index + 1} />
            ))}
          </div>
        ) : (
          <p className={styles.subtitle}>No projects have been published yet. Check back soon.</p>
        )}

        <footer className={styles.footer}>
          <div className={styles.footerLine} />
          <a href="https://github.com/pyatrick666?tab=repositories" target="_blank" rel="noopener noreferrer" className={styles.footerLink}>
            <VscGithub size={18} /><span>Explore more on GitHub</span><VscLinkExternal size={14} />
          </a>
        </footer>
      </div>
    </div>
  );
}
