'use client';
import Link from 'next/link';
import { VscArrowRight, VscGithub, VscMail, VscCircleFilled, VscFilePdf } from 'react-icons/vsc';
import styles from '@/styles/HomePage.module.css';

export default function HomePage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.header}>
            <div className={styles.profilePhotoFrame}>
              <img
                src="/profile.jpg"
                alt="Pratik Poudel, software developer and Information Technology student"
                className={styles.profilePhoto}
                width={160}
                height={160}
                fetchPriority="high"
              />
            </div>
          </div>
          <div className={styles.intro}>
            <h1 className={styles.name}>Pratik Poudel</h1>
            <p className={styles.role}>Software Engineering • Full-Stack Development • Networking • Mobile Development</p>
            <div className={styles.divider} />
            <p className={styles.description}>
              I’m Pratik Poudel, a BSc (Hons) Information Technology student focused on Computer Systems Engineering, based in Siddharthanagar, Bhairahawa, Nepal. I build practical software—from Flutter mobile apps and desktop tools to web projects and embedded systems—and I’m ready to contribute, learn from a team, and ship useful work.
            </p>
          </div>
          <div className={styles.availability}>
            <VscCircleFilled size={10} />
            <span>Open to internships and entry-level opportunities</span>
          </div>
          <div className={styles.actions}>
            <Link href="/projects" className={styles.primaryAction}><span>Explore Projects</span><VscArrowRight size={18} /></Link>
            <Link href="/ecosystem" className={styles.secondaryAction}><span>Developer Ecosystem</span><VscArrowRight size={16} /></Link>
            <Link href="/contact" className={styles.secondaryAction}><span>Contact Me</span></Link>
          </div>
          <section className={styles.resumeSection} aria-labelledby="resume-heading">
            <div className={styles.resumeCopy}>
              <p className={styles.eyebrow}>Career profile</p>
              <h2 id="resume-heading" className={styles.resumeHeading}>Resume</h2>
              <p className={styles.resumeDescription}>
                Explore my education, technical skills, projects and experience in a concise, recruiter-friendly document.
              </p>
            </div>
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.resumeAction}
              aria-label="View Pratik Poudel's resume in a new tab"
            >
              <VscFilePdf size={18} />
              <span>View Resume</span>
              <VscArrowRight size={16} />
            </a>
          </section>
          <div className={styles.links}>
            <a href="https://github.com/pyatrick666" target="_blank" rel="noopener noreferrer" className={styles.link}><VscGithub size={16} /><span>GitHub</span></a>
            <span className={styles.linkSeparator}>/</span>
            <a href="https://www.linkedin.com/in/pratik-poudel-b3264a263/" target="_blank" rel="noopener noreferrer" className={styles.link}><span>LinkedIn</span></a>
            <span className={styles.linkSeparator}>/</span>
            <a href="mailto:pyatrick666@gmail.com?subject=Portfolio%20Enquiry" className={styles.link}><VscMail size={16} /><span>Email Me</span></a>
          </div>
        </div>
      </div>
    </div>
  );
}
