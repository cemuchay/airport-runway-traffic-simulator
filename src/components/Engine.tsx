import { useEffect } from 'react';
import { useATCStore } from '../store/useATCStore';

export const Engine = () => {
  const tick = useATCStore((state) => state.tick);

  useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, 1000); // 1 tick per second
    return () => clearInterval(interval);
  }, [tick]);

  return null; // Invisible logic component
};