'use client';

import Link from 'next/link';
import { assetPath } from '@/lib/assets';
import styles from '@/styles/Titlebar.module.css';

interface TitlebarProps {
  onOpenCommandPalette?: () => void;
}

const Titlebar = ({ onOpenCommandPalette }: TitlebarProps) => {
  const handleViewClick = () => {
    if (onOpenCommandPalette) onOpenCommandPalette();
  };

  return (
    <section className={styles.titlebar}>
      <Link href="/" aria-label="Go to homepage" title="Go to homepage">
        <img src={assetPath('/logo.svg')} alt="Pratik Poudel PP logo" width="15" height="15" className={styles.icon} />
      </Link>
      <div className={styles.items}>
        <p>File</p><p>Edit</p>
        <p onClick={handleViewClick} className={styles.menuItem} title="Open Command Palette (Ctrl+Shift+P)">View</p>
        <p>Go</p><p>Run</p><p>Terminal</p><p>Help</p>
      </div>
      <p className={styles.title}>Pratik Poudel - Visual Studio Code</p>
      <div className={styles.windowButtons}>
        <span className={styles.minimize}></span><span className={styles.maximize}></span><span className={styles.close}></span>
      </div>
    </section>
  );
};

export default Titlebar;
