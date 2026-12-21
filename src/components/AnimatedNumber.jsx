import { useEffect, useRef, useState } from "react";

// Smoothly counts up to a real numeric metric while respecting prefers-reduced-motion
export default function AnimatedNumber({ value, suffix = "", duration = 650 }) {
  const num = Number(value) || 0;
  const [display, setDisplay] = useState(num);
  const prev = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplay(num);
      prev.current = num;
      return;
    }
    const start = prev.current;
    const diff = num - start;
    if (diff === 0) {
      setDisplay(num);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(start + diff * eased));
      if (p < 1) raf = requestAnimationFrame(step);
      else prev.current = num;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [num, duration]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}
