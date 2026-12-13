import Image from 'next/image';
import { VscArrowRight, VscCode } from 'react-icons/vsc';

import { Project } from '@/types';
import { assetPath } from '@/lib/assets';

import styles from '@/styles/ProjectCard.module.css';

interface ProjectCardProps {
  project: Project;
  index: number;
}

const ProjectCard = ({ project, index }: ProjectCardProps) => {
  return (
    <article className={styles.card}>
      <div className={styles.number}>
        <span>{String(index).padStart(2, '0')}</span>
      </div>

      <div className={styles.content}>
        <div className={styles.main}>
          <div className={styles.header}>
            <div className={styles.logoWrapper}>
              {project.logo ? (
                <Image
                  src={assetPath(project.logo)}
                  alt={`${project.title} logo`}
                  width={18}
                  height={18}
                  className={styles.logo}
                />
              ) : <VscCode className={styles.logo} aria-hidden="true" />}
            </div>
            <h3 className={styles.title}>{project.title}</h3>
          </div>

          <p className={styles.description}>{project.description}</p>
        </div>

        {project.link && (
          <div className={styles.action}>
            <a href={project.link} target="_blank" rel="noopener noreferrer" className={styles.link}>
              View project <VscArrowRight size={13} />
            </a>
          </div>
        )}
      </div>
    </article>
  );
};

export default ProjectCard;
