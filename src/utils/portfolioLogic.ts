export interface TiltResult {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

export interface OffsetResult {
  x: number;
  y: number;
}

/**
 * Clamps a numeric value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes 3D perspective tilt angles and glare position from pointer coordinates
 * normalized inside a card rect.
 */
export function computeCardTilt(
  pointerX: number,
  pointerY: number,
  width: number,
  height: number,
  maxTiltDeg = 9
): TiltResult {
  if (width <= 0 || height <= 0) {
    return { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 };
  }
  const nx = clamp(pointerX / width, 0, 1);
  const ny = clamp(pointerY / height, 0, 1);
  const rotateY = Number(((nx - 0.5) * 2 * maxTiltDeg).toFixed(3));
  const rotateX = Number(((0.5 - ny) * 2 * maxTiltDeg).toFixed(3));
  return {
    rotateX,
    rotateY,
    glareX: Number((nx * 100).toFixed(2)),
    glareY: Number((ny * 100).toFixed(2)),
  };
}

/**
 * Computes a clamped magnetic pull offset for interactive CTA buttons.
 */
export function computeMagneticOffset(
  pointerX: number,
  pointerY: number,
  centerX: number,
  centerY: number,
  strength = 0.28,
  maxOffset = 10
): OffsetResult {
  const dx = (pointerX - centerX) * strength;
  const dy = (pointerY - centerY) * strength;
  return {
    x: Number(clamp(dx, -maxOffset, maxOffset).toFixed(2)),
    y: Number(clamp(dy, -maxOffset, maxOffset).toFixed(2)),
  };
}

/**
 * Wraps a carousel index safely across [0, total - 1].
 */
export function wrapIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

/**
 * Shortest signed circular offset from activeIndex to itemIndex for 3D carousel placement.
 */
export function circularOffset(
  itemIndex: number,
  activeIndex: number,
  total: number
): number {
  if (total <= 0) return 0;
  let diff = itemIndex - activeIndex;
  const half = total / 2;
  while (diff > half) diff -= total;
  while (diff < -half) diff += total;
  return diff;
}

/**
 * Updates the rolling key buffer and returns whether the target Easter egg phrase matched.
 */
export function advanceEasterEggBuffer(
  buffer: string,
  nextKey: string,
  phrase: string
): { buffer: string; matched: boolean } {
  if (nextKey.length !== 1) {
    return { buffer, matched: false };
  }
  const target = phrase.toLowerCase();
  const updated = (buffer + nextKey.toLowerCase()).slice(-target.length);
  if (updated === target) {
    return { buffer: '', matched: true };
  }
  return { buffer: updated, matched: false };
}

/**
 * Checks whether the current URL search string requests skipping the intro animation.
 */
export function shouldSkipIntro(search: string): boolean {
  try {
    const params = new URLSearchParams(search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}

/**
 * Resolves the currently active navigation section ID from scroll offsets.
 */
export function resolveActiveSection(
  sections: Array<{ id: string; top: number }>,
  scrollY: number,
  offsetThreshold = 220
): string {
  if (sections.length === 0) return 'home';
  const cursor = scrollY + offsetThreshold;
  let active = sections[0].id;
  for (const section of sections) {
    if (section.top <= cursor) {
      active = section.id;
    }
  }
  return active;
}

/**
 * Smooth ease-out cubic curve for stat count-up animations.
 */
export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}
