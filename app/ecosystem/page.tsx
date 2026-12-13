'use client';

import { useEffect } from 'react';

export default function EcosystemRedirect() {
  useEffect(() => {
    window.location.replace('/');
  }, []);

  return (
    <main style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', padding: 24, color: 'var(--text-color)', background: 'var(--main-bg)' }}>
      <p>Developer Ecosystem has moved to the main portfolio. <a href="/" style={{ color: 'var(--accent-color)' }}>Open the unified homepage</a>.</p>
    </main>
  );
}
