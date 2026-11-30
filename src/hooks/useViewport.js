import { useState, useEffect } from 'react';

/**
 * Detects current viewport category:
 * - 'mobile': < 640px
 * - 'tablet': 640px – 1024px
 * - 'desktop': > 1024px
 */
export function useViewport() {
  const getViewport = () => {
    if (typeof window === 'undefined') return 'desktop';
    const w = window.innerWidth;
    if (w < 640) return 'mobile';
    if (w <= 1024) return 'tablet';
    return 'desktop';
  };

  const [viewport, setViewport] = useState(getViewport);

  useEffect(() => {
    const handleResize = () => {
      const next = getViewport();
      setViewport((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return viewport;
}
