import { useEffect, useRef } from 'react';
import { useCacheStore } from './cacheStore';

export function useSimulationSync(fps: number = 60) {
  const syncState = useCacheStore((state) => state.syncState);
  const isRunning = useCacheStore((state) => state.isRunning);
  const requestRef = useRef<number>(0);
  const lastUpdateRef = useRef<number>(Date.now());

  useEffect(() => {
    const animate = () => {
      const now = Date.now();
      const delta = now - lastUpdateRef.current;
      
      if (delta >= 1000 / fps) {
        if (isRunning) {
          syncState();
        }
        lastUpdateRef.current = now;
      }
      
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isRunning, fps, syncState]);
}
