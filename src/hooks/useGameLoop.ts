import { useEffect, useRef } from 'react';
import { useATCStore } from '../store/useATCStore';

export const useGameLoop = (tickRate: number = 1000) => {
  const tick = useATCStore((state) => state.tick);
  const isGameOver = useATCStore((state) => state.isGameOver);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isGameOver) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      tick();
    }, tickRate);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [tick, tickRate, isGameOver]);
};