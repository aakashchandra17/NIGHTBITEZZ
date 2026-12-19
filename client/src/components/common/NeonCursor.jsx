import React, { useEffect, useRef, useState } from 'react';

export default function NeonCursor() {
  const glowRef = useRef(null);
  const dotRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);
    let rafId;
    let mouseX = -200;
    let mouseY = -200;
    let curX = -200;
    let curY = -200;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
      }
    };

    const tick = () => {
      curX += (mouseX - curX) * 0.18;
      curY += (mouseY - curY) * 0.18;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${curX - 18}px, ${curY - 18}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={glowRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full pointer-events-none z-[90] border border-[#00D9FF]/50 shadow-[0_0_20px_rgba(168,85,247,0.45)] transition-opacity duration-200 hidden lg:block"
        style={{ willChange: 'transform' }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#00D9FF] pointer-events-none z-[91] shadow-[0_0_10px_#00D9FF] hidden lg:block"
        style={{ willChange: 'transform' }}
      />
    </>
  );
}
