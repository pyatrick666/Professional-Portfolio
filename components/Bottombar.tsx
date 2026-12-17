import {
  VscBell,
  VscCheck,
  VscError,
  VscWarning,
  VscSourceControl,
  VscTerminal,
} from 'react-icons/vsc';
import { SiNextdotjs } from 'react-icons/si';
import Link from 'next/link';

import styles from '@/styles/Bottombar.module.css';

interface BottombarProps {
  onTerminalToggle: () => void;
  isTerminalOpen: boolean;
}

const Bottombar = ({ onTerminalToggle, isTerminalOpen }: BottombarProps) => {
  return (
    <footer className={styles.bottomBar}>
      <span className={styles.copyright} aria-label="Copyright Pratik Poudel 2026">
        © Pratik Poudel 2026
      </span>
      <div className={styles.container}>
        <Link href="/studio/login" className={styles.section} aria-label="Open admin portal login">
          <VscSourceControl className={styles.icon} />
          <p>main</p>
        </Link>
        <div className={styles.section}>
          <VscError className={styles.icon} />
          <p className={styles.errorText}>0</p>&nbsp;&nbsp;
          <VscWarning className={styles.icon} />
          <p>0</p>
        </div>
      </div>
      <div className={styles.container}>
        <div
          className={`${styles.section} ${isTerminalOpen ? styles.active : ''}`}
          onClick={onTerminalToggle}
          title="Toggle Terminal (Ctrl+`)"
        >
          <VscTerminal className={styles.icon} />
        </div>
        <div className={styles.section}>
          <SiNextdotjs className={styles.icon} />
          <p>Powered by Next.js</p>
        </div>
        <div className={styles.section}>
          <VscCheck className={styles.icon} />
          <p>Prettier</p>
        </div>
        <div className={styles.section}>
          <VscBell />
        </div>
      </div>
    </footer>
  );
};

export default Bottombar;
