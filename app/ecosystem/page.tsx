'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function EcosystemRedirect() {
  useEffect(() => {
    window.location.replace('/');
  }, []);

  return (
    <main style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', padding: 24, color: 'var(--text-color)', background: 'var(--main-bg)' }}>
      <p>Developer Ecosystem has moved to the main portfolio. <Link href="/" style={{ color: 'var(--accent-color)' }}>Open the unified homepage</Link>.</p>
    </main>
  );
}
