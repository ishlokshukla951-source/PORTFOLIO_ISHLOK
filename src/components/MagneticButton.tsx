import React, { useRef, useState } from 'react';
import { computeMagneticOffset } from '../utils/portfolioLogic';

type MagneticCommonProps = {
  strength?: number;
  maxOffset?: number;
  className?: string;
  children: React.ReactNode;
};

type MagneticAnchorProps = MagneticCommonProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type MagneticButtonProps = MagneticCommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export function MagneticButton(props: MagneticAnchorProps | MagneticButtonProps) {
  const { strength = 0.24, maxOffset = 8, className = '', children, ...rest } = props;
  const elRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !elRef.current) return;
    const rect = elRef.current.getBoundingClientRect();
    const res = computeMagneticOffset(
      e.clientX,
      e.clientY,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      strength,
      maxOffset
    );
    setOffset(res);
  };

  const onLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const style: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition:
      offset.x === 0 && offset.y === 0
        ? 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)'
        : 'transform 80ms linear',
  };

  if ('href' in props && props.href !== undefined) {
    return (
      <a
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={`active:scale-[0.97] ${className}`}
        style={style}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`active:scale-[0.97] ${className}`}
      style={style}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}
