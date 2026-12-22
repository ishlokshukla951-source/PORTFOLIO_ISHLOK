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

export interface CameraChoreography {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  portalExpand: number;
  heroOpacity: number;
  cityOpacity: number;
  skylineLift: number;
  moodMix: number; // 0 = blue/orange hero, 0.5 = violet/blue workspace & galaxy, 1 = calm objective/contact
}

/**
 * Computes scroll-choreographed camera coordinates, portal transition expansion,
 * and lighting mood across the NEON NEXUS chapters.
 */
export function computeCameraState(
  scrollProgress: number,
  pointerX = 0,
  pointerY = 0
): CameraChoreography {
  const s = clamp(scrollProgress, 0, 1);
  const px = clamp(pointerX, -1, 1);
  const py = clamp(pointerY, -1, 1);

  // Portal expands rapidly through the Hero -> Workspace doorway (0.0 -> 0.11)
  // so it never lingers behind the Professional Summary or Skills Galaxy.
  const portalT = clamp(s / 0.11, 0, 1);
  const portalExpand = easeOutCubic(portalT);
  const heroOpacity = clamp(1 - s * 10.5, 0, 1);

  // Smooth multi-chapter camera path:
  // Hero (s=0) -> Dive through portal (0.15) -> Workspace angle (0.3) ->
  // Galaxy pull-back (0.48) -> Projects gallery (0.65) -> Timeline & calm finale (0.85..1.0)
  const camX =
    px * 0.45 +
    Math.sin(s * Math.PI * 2) * 0.72 -
    Math.sin(s * Math.PI) * 0.25;
  const camY =
    0.35 -
    py * 0.24 -
    s * 1.4 +
    Math.sin(s * Math.PI * 1.5) * 0.42;
  const camZ =
    9.4 -
    Math.sin(clamp(s * 2.2, 0, 1) * Math.PI) * 1.85 -
    Math.sin(clamp((s - 0.35) * 1.6, 0, 1) * Math.PI) * 0.65;

  const lookX = px * 0.22 + Math.sin(s * Math.PI * 2) * 0.28;
  const lookY = -s * 0.9;
  const lookZ = -1.6;

  // Mood transitions smoothly from vibrant nexus into calmer final sections
  const moodMix = clamp((s - 0.25) / 0.75, 0, 1);
  const cityOpacity = clamp(0.36 - s * 0.2, 0.14, 0.36);
  const skylineLift = -1.1 + s * 1.65;

  return {
    camX: Number(camX.toFixed(4)),
    camY: Number(camY.toFixed(4)),
    camZ: Number(camZ.toFixed(4)),
    lookX: Number(lookX.toFixed(4)),
    lookY: Number(lookY.toFixed(4)),
    lookZ: Number(lookZ.toFixed(4)),
    portalExpand: Number(portalExpand.toFixed(4)),
    heroOpacity: Number(heroOpacity.toFixed(4)),
    cityOpacity: Number(cityOpacity.toFixed(4)),
    skylineLift: Number(skylineLift.toFixed(4)),
    moodMix: Number(moodMix.toFixed(4)),
  };
}

