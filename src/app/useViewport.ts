import { useEffect, useState } from 'react';

export interface ViewportMetrics {
  vw: number;
  isCompact: boolean;
  canDockSidebars: boolean;
}

export function useViewport(): ViewportMetrics {
  const [vw, setVw] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return {
    vw,
    isCompact: vw < 880,
    canDockSidebars: vw >= 1460,
  };
}
