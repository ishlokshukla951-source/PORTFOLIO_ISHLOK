import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceEasterEggBuffer,
  circularOffset,
  computeCardTilt,
  computeMagneticOffset,
  easeOutCubic,
  resolveActiveSection,
  shouldSkipIntro,
  wrapIndex,
} from './portfolioLogic';

test('computeCardTilt centers at zero and clamps cleanly', () => {
  const center = computeCardTilt(100, 100, 200, 200, 10);
  assert.deepEqual(center, { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });

  const topRight = computeCardTilt(200, 0, 200, 200, 10);
  assert.equal(topRight.rotateY, 10);
  assert.equal(topRight.rotateX, 10);
  assert.equal(topRight.glareX, 100);
  assert.equal(topRight.glareY, 0);

  const clamped = computeCardTilt(-50, 500, 200, 200, 8);
  assert.equal(clamped.rotateY, -8);
  assert.equal(clamped.rotateX, -8);
});

test('computeMagneticOffset respects max offset bounds', () => {
  const pulled = computeMagneticOffset(200, 100, 100, 100, 0.25, 10);
  assert.equal(pulled.x, 10);
  assert.equal(pulled.y, 0);

  const gentle = computeMagneticOffset(120, 90, 100, 100, 0.25, 10);
  assert.equal(gentle.x, 5);
  assert.equal(gentle.y, -2.5);
});

test('wrapIndex and circularOffset handle negative and wrapping indices', () => {
  assert.equal(wrapIndex(-1, 5), 4);
  assert.equal(wrapIndex(5, 5), 0);
  assert.equal(wrapIndex(7, 2), 1);

  assert.equal(circularOffset(4, 0, 5), -1);
  assert.equal(circularOffset(0, 4, 5), 1);
  assert.equal(circularOffset(2, 0, 5), 2);
});

test('advanceEasterEggBuffer triggers on exact phrase regardless of case', () => {
  const phrase = 'sudo hire ishlok';
  let buffer = '';
  let matched = false;
  for (const ch of 'prefix SuDo Hire Ishlok') {
    const res = advanceEasterEggBuffer(buffer, ch, phrase);
    buffer = res.buffer;
    matched = res.matched;
  }
  assert.equal(matched, true);
  assert.equal(buffer, '');

  const ignored = advanceEasterEggBuffer('sudo ', 'Shift', phrase);
  assert.equal(ignored.matched, false);
  assert.equal(ignored.buffer, 'sudo ');
});

test('shouldSkipIntro recognizes autostart query flag', () => {
  assert.equal(shouldSkipIntro('?autostart=1'), true);
  assert.equal(shouldSkipIntro('?foo=bar&autostart=1'), true);
  assert.equal(shouldSkipIntro('?autostart=0'), false);
  assert.equal(shouldSkipIntro(''), false);
});

test('resolveActiveSection picks latest section above scroll threshold', () => {
  const sections = [
    { id: 'home', top: 0 },
    { id: 'about', top: 800 },
    { id: 'skills', top: 1500 },
    { id: 'projects', top: 2300 },
  ];
  assert.equal(resolveActiveSection(sections, 0), 'home');
  assert.equal(resolveActiveSection(sections, 650), 'about');
  assert.equal(resolveActiveSection(sections, 2150), 'projects');
});

test('easeOutCubic stays bounded between 0 and 1', () => {
  assert.equal(easeOutCubic(-1), 0);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(2), 1);
  assert.equal(easeOutCubic(0.5) > 0.8, true);
});

test('computeCameraState choreographs portal expansion and mood smoothly', async () => {
  const { computeCameraState } = await import('./portfolioLogic');
  const start = computeCameraState(0, 0, 0);
  assert.equal(start.heroOpacity, 1);
  assert.equal(start.portalExpand, 0);
  assert.equal(start.moodMix, 0);

  const midPortal = computeCameraState(0.055, 0.5, -0.5);
  assert.equal(midPortal.portalExpand > 0.5, true);
  assert.equal(midPortal.camZ < start.camZ, true);
  assert.equal(midPortal.heroOpacity < 1, true);

  const pastHero = computeCameraState(0.12, 0, 0);
  assert.equal(pastHero.heroOpacity, 0);
  assert.equal(pastHero.portalExpand, 1);

  const finale = computeCameraState(1, 0, 0);
  assert.equal(finale.heroOpacity, 0);
  assert.equal(finale.portalExpand, 1);
  assert.equal(finale.moodMix, 1);
  assert.equal(finale.cityOpacity <= 0.2, true);
});

