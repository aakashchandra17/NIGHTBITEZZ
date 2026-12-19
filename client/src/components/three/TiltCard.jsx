import React, { useRef, useState } from 'react';

export default function TiltCard({ children, className = '', glowColor = '#A855F7' }) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});

  const handleMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setStyle({
      transform: `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(
        2
      )}deg) translateY(-4px)`,
      boxShadow: `0 18px 40px -15px ${glowColor}55, 0 0 0 1px ${glowColor}55`,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      boxShadow: '',
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        ...style,
        transition: 'transform 220ms ease-out, box-shadow 220ms ease-out',
      }}
      className={className}
    >
      {children}
    </div>
  );
}
