import React, { useRef, useState } from 'react';
import { computeCardTilt } from '../utils/portfolioLogic';

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  maxTilt?: number;
  glowColor?: 'blue' | 'orange' | 'violet';
  children: React.ReactNode;
}

const GLOW_COLORS = {
  blue: 'rgba(56, 189, 248, 0.22)',
  orange: 'rgba(249, 115, 22, 0.24)',
  violet: 'rgba(139, 92, 246, 0.22)',
};

export function TiltCard({
  maxTilt = 7,
  glowColor = 'blue',
  className = '',
  children,
  ...rest
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const res = computeCardTilt(
      e.clientX - rect.left,
      e.clientY - rect.top,
      rect.width,
      rect.height,
      maxTilt
    );
    setTilt({ ...res, active: true });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({ ...prev, rotateX: 0, rotateY: 0, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden transition-transform duration-200 ease-out will-change-transform ${className}`}
      style={{
        transform: tilt.active
          ? `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(6px)`
          : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
      }}
      {...rest}
    >
      {/* Dynamic cursor-tracking light sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${tilt.glareX}% ${tilt.glareY}%, ${GLOW_COLORS[glowColor]}, transparent 65%)`,
        }}
      />
      {children}
    </div>
  );
}
