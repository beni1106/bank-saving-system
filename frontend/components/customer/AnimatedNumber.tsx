'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  className?: string;
}

export default function AnimatedNumber({ value, duration = 500, className = '' }: AnimatedNumberProps) {
  const [current, setCurrent] = useState(value);
  const previous = useRef(value);

  useEffect(() => {
    const initial = previous.current;
    previous.current = value;
    const difference = value - initial;
    const start = performance.now();

    const tick = (time: number) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      setCurrent(Math.round(initial + difference * progress));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
    return () => {
      setCurrent(value);
      previous.current = value;
    };
  }, [value, duration]);

  return <span className={className}>{current.toLocaleString('id-ID')}</span>;
}
