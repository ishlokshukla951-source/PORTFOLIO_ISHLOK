import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { PORTFOLIO_ASSETS } from '../data.js';
import { detectSoftwareGl, prefersReducedMotion } from '../utils/isSoftwareGl';
import { clamp, computeCameraState } from '../utils/portfolioLogic';

interface SceneCanvasProps {
  introActive: boolean;
  easterEggSignal: number;
}

// Reusable scratch vectors (zero allocations inside render loop)
const _targetCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function createGlyphTexture(symbol: string, colorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '700 66px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = 24;
    ctx.fillStyle = colorHex;
    ctx.fillText(symbol, canvas.width / 2, canvas.height / 2);
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.7;
    ctx.fillText(symbol, canvas.width / 2, canvas.height / 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSoftGlowTexture(inner: string, outer: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.45, outer);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createWindowStripTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070d1f';
    ctx.fillRect(0, 0, 128, 256);
    for (let y = 12; y < 248; y += 14) {
      for (let x = 10; x < 118; x += 18) {
        const lit = ((x * 31 + y * 17) % 100) < 38;
        if (!lit) continue;
        const warm = ((x + y) % 5) === 0;
        ctx.fillStyle = warm ? 'rgba(251, 146, 60, 0.72)' : 'rgba(56, 189, 248, 0.62)';
        ctx.fillRect(x, y, 8, 5);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function SceneCanvas({ introActive, easterEggSignal }: SceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const introRef = useRef(introActive);
  const burstRef = useRef(0);
  const lastSignalRef = useRef(easterEggSignal);

  useEffect(() => {
    introRef.current = introActive;
  }, [introActive]);

  useEffect(() => {
    if (easterEggSignal !== lastSignalRef.current) {
      lastSignalRef.current = easterEggSignal;
      burstRef.current = 1.0;
    }
  }, [easterEggSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = prefersReducedMotion();
    const isMobile = window.innerWidth < 768;

    let frameId = 0;
    let disposed = false;
    let contextLost = false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x040712, 1);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('data-testid', 'three-scene-canvas');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040712);
    scene.fog = new THREE.FogExp2(0x040712, 0.036);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      140
    );
    camera.position.set(0, 0.35, 9.4);

    // Studio PMREM reflection map for metallic neon arcs and towers
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Post-processing UnrealBloomPass on capable GPU desktops only
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl && !isMobile && !reducedMotion) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2),
        0.5,
        0.58,
        0.74
      );
      composer.addPass(bloomPass);
    }

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // Architectural 3-point warm/cool atmospheric lighting
    const hemiLight = new THREE.HemisphereLight(0x4f7cff, 0x0b0f22, 0.95);
    scene.add(hemiLight);

    const keyWarmLight = new THREE.DirectionalLight(0xffa45b, 1.35);
    keyWarmLight.position.set(6, 5, 6);
    scene.add(keyWarmLight);

    const rimBlueLight = new THREE.DirectionalLight(0x38bdf8, 1.55);
    rimBlueLight.position.set(-7, 3, 2);
    scene.add(rimBlueLight);

    const cursorLightBlue = new THREE.PointLight(0x38bdf8, 8.5, 20, 2);
    cursorLightBlue.position.set(-2.5, 1.2, 4.5);
    scene.add(cursorLightBlue);

    const cursorLightOrange = new THREE.PointLight(0xf97316, 7.2, 20, 2);
    cursorLightOrange.position.set(3.2, -0.5, 4.2);
    scene.add(cursorLightOrange);

    // Distant night skyline painted backdrop plane (deep parallax layer)
    const texLoader = new THREE.TextureLoader();
    const cityGeo = new THREE.PlaneGeometry(44, 24.75);
    const cityMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const cityMesh = new THREE.Mesh(cityGeo, cityMat);
    cityMesh.position.set(0, -1.1, -18);
    scene.add(cityMesh);
    geometries.push(cityGeo);
    materials.push(cityMat);

    texLoader.load(
      PORTFOLIO_ASSETS.heroCity,
      (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        cityMat.map = tex;
        cityMat.needsUpdate = true;
        textures.push(tex);
      },
      undefined,
      () => {
        // Retain clean midnight-navy fallback
      }
    );

    // Midground 3D futuristic skyscraper silhouettes flanking left/right for true 3D depth parallax
    const windowTex = createWindowStripTexture();
    textures.push(windowTex);
    const towerGeo = new THREE.BoxGeometry(1, 1, 1);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x0a1328,
      emissive: 0x16264a,
      emissiveMap: windowTex,
      emissiveIntensity: 0.65,
      metalness: 0.72,
      roughness: 0.34,
      transparent: true,
      opacity: 0.72,
    });
    const towerSpecs = [
      // Left cluster
      { x: -11.5, z: -10.5, w: 1.8, h: 9.2, d: 1.6 },
      { x: -9.4, z: -12.0, w: 1.5, h: 7.4, d: 1.4 },
      { x: -13.2, z: -8.6, w: 2.1, h: 11.4, d: 1.8 },
      { x: -7.8, z: -14.2, w: 1.7, h: 6.2, d: 1.5 },
      // Right cluster
      { x: 11.2, z: -11.2, w: 2.0, h: 10.6, d: 1.8 },
      { x: 9.0, z: -13.4, w: 1.4, h: 7.6, d: 1.4 },
      { x: 13.4, z: -9.2, w: 1.9, h: 12.0, d: 1.7 },
      { x: 7.5, z: -14.8, w: 1.6, h: 6.8, d: 1.5 },
      // Deeper skyline anchors
      { x: -4.8, z: -15.5, w: 1.4, h: 5.5, d: 1.2 },
      { x: 4.5, z: -15.6, w: 1.5, h: 5.8, d: 1.2 },
    ];
    const towerCount = isMobile ? 6 : towerSpecs.length;
    const towerInst = new THREE.InstancedMesh(towerGeo, towerMat, towerCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < towerCount; i++) {
      const t = towerSpecs[i];
      dummy.position.set(t.x, -5.6 + t.h / 2, t.z);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.rotation.set(0, (i % 3 - 1) * 0.08, 0);
      dummy.updateMatrix();
      towerInst.setMatrixAt(i, dummy.matrix);
    }
    towerInst.computeBoundingSphere();
    const cityGroup = new THREE.Group();
    cityGroup.add(towerInst);
    scene.add(cityGroup);
    geometries.push(towerGeo);
    materials.push(towerMat);

    // Soft additive atmospheric glow textures
    const blueGlowTex = createSoftGlowTexture(
      'rgba(56, 189, 248, 0.36)',
      'rgba(99, 102, 241, 0.12)'
    );
    const orangeGlowTex = createSoftGlowTexture(
      'rgba(249, 115, 22, 0.34)',
      'rgba(168, 85, 247, 0.08)'
    );
    const violetGlowTex = createSoftGlowTexture(
      'rgba(139, 92, 246, 0.28)',
      'rgba(56, 189, 248, 0.08)'
    );
    textures.push(blueGlowTex, orangeGlowTex, violetGlowTex);

    // Hero Portal Assembly (expands and transitions as visitor scrolls into workspace)
    const heroGroup = new THREE.Group();
    heroGroup.position.set(isMobile ? 0 : 2.35, isMobile ? -0.45 : 0.15, 0);
    scene.add(heroGroup);

    const haloMatBlue = new THREE.SpriteMaterial({
      map: blueGlowTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloBlue = new THREE.Sprite(haloMatBlue);
    haloBlue.scale.set(10.0, 10.0, 1);
    haloBlue.position.set(-0.6, 0.3, -1.8);
    heroGroup.add(haloBlue);
    materials.push(haloMatBlue);

    const haloMatOrange = new THREE.SpriteMaterial({
      map: orangeGlowTex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloOrange = new THREE.Sprite(haloMatOrange);
    haloOrange.scale.set(8.4, 8.4, 1);
    haloOrange.position.set(1.1, -0.5, -1.6);
    heroGroup.add(haloOrange);
    materials.push(haloMatOrange);

    // Volumetric diagonal architectural light cones
    const beamGeo = new THREE.PlaneGeometry(5.6, 12.2);
    const beamBlueMat = new THREE.MeshBasicMaterial({
      map: blueGlowTex,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamBlue = new THREE.Mesh(beamGeo, beamBlueMat);
    beamBlue.position.set(-2.5, 2.2, -2.8);
    beamBlue.rotation.z = -0.52;
    heroGroup.add(beamBlue);

    const beamOrangeMat = new THREE.MeshBasicMaterial({
      map: orangeGlowTex,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamOrange = new THREE.Mesh(beamGeo, beamOrangeMat);
    beamOrange.position.set(2.5, 1.8, -2.7);
    beamOrange.rotation.z = 0.48;
    heroGroup.add(beamOrange);
    geometries.push(beamGeo);
    materials.push(beamBlueMat, beamOrangeMat);

    // Dual Rotating Neon Energy Portal
    const ringAssembly = new THREE.Group();
    ringAssembly.position.set(0, 0.1, -0.9);
    heroGroup.add(ringAssembly);

    const outerTorusGeo = new THREE.TorusGeometry(2.65, 0.056, 24, 96);
    const outerTorusMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 2.0,
      metalness: 0.65,
      roughness: 0.22,
      transparent: true,
      opacity: 1,
    });
    const outerRing = new THREE.Mesh(outerTorusGeo, outerTorusMat);
    ringAssembly.add(outerRing);
    geometries.push(outerTorusGeo);
    materials.push(outerTorusMat);

    const innerArcGeo = new THREE.TorusGeometry(2.42, 0.036, 18, 84, Math.PI * 1.45);
    const innerArcMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 2.2,
      metalness: 0.72,
      roughness: 0.2,
      transparent: true,
      opacity: 1,
    });
    const innerArc = new THREE.Mesh(innerArcGeo, innerArcMat);
    innerArc.rotation.z = Math.PI * 0.15;
    ringAssembly.add(innerArc);
    geometries.push(innerArcGeo);
    materials.push(innerArcMat);

    const violetArcGeo = new THREE.TorusGeometry(2.88, 0.022, 16, 84, Math.PI * 1.1);
    const violetArcMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x8b5cf6,
      emissiveIntensity: 1.5,
      metalness: 0.85,
      roughness: 0.15,
      transparent: true,
      opacity: 1,
    });
    const violetArc = new THREE.Mesh(violetArcGeo, violetArcMat);
    violetArc.rotation.z = Math.PI * 1.15;
    violetArc.rotation.x = 0.22;
    ringAssembly.add(violetArc);
    geometries.push(violetArcGeo);
    materials.push(violetArcMat);

    // Metallic precision tick beads orbiting the portal ring
    const beadGeo = new THREE.OctahedronGeometry(0.068, 0);
    const beadMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      metalness: 0.9,
      roughness: 0.18,
      transparent: true,
      opacity: 1,
    });
    const beadCount = 24;
    const beadInst = new THREE.InstancedMesh(beadGeo, beadMat, beadCount);
    for (let i = 0; i < beadCount; i++) {
      const angle = (i / beadCount) * Math.PI * 2;
      const r = i % 2 === 0 ? 2.65 : 2.98;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      dummy.rotation.set(0, 0, angle);
      dummy.scale.setScalar(i % 4 === 0 ? 1.45 : 0.72);
      dummy.updateMatrix();
      beadInst.setMatrixAt(i, dummy.matrix);
    }
    beadInst.computeBoundingSphere();
    ringAssembly.add(beadInst);
    geometries.push(beadGeo);
    materials.push(beadMat);

    // Subtle Secondary Deep-Nexus Orbital Ring for mid-page chapters (Skills Galaxy / Projects Gateway)
    const nexusGateGroup = new THREE.Group();
    nexusGateGroup.position.set(0, -0.3, -6.5);
    scene.add(nexusGateGroup);

    const gateOuterGeo = new THREE.TorusGeometry(4.6, 0.025, 12, 96);
    const gateOuterMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x6366f1,
      emissiveIntensity: 1.25,
      metalness: 0.8,
      roughness: 0.25,
      transparent: true,
      opacity: 0,
    });
    const gateOuter = new THREE.Mesh(gateOuterGeo, gateOuterMat);
    nexusGateGroup.add(gateOuter);

    const gateInnerGeo = new THREE.TorusGeometry(3.45, 0.018, 12, 84, Math.PI * 1.3);
    const gateInnerMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xf97316,
      emissiveIntensity: 1.4,
      metalness: 0.8,
      roughness: 0.22,
      transparent: true,
      opacity: 0,
    });
    const gateInner = new THREE.Mesh(gateInnerGeo, gateInnerMat);
    nexusGateGroup.add(gateInner);

    const gateGlowMat = new THREE.SpriteMaterial({
      map: violetGlowTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const gateGlow = new THREE.Sprite(gateGlowMat);
    gateGlow.scale.set(11.5, 11.5, 1);
    nexusGateGroup.add(gateGlow);

    geometries.push(gateOuterGeo, gateInnerGeo);
    materials.push(gateOuterMat, gateInnerMat, gateGlowMat);

    // Floating holographic code symbols orbiting the hero zone
    const codeConfigs = [
      { symbol: '</>', color: '#38bdf8', pos: [-2.75, 2.38, 0.9], scale: 1.05 },
      { symbol: '{ }', color: '#f97316', pos: [2.98, 2.15, 0.6], scale: 0.95 },
      { symbol: '=>', color: '#a78bfa', pos: [-3.15, -1.65, 0.2], scale: 0.85 },
      { symbol: '()', color: '#fbbf24', pos: [3.18, -1.55, 0.8], scale: 0.82 },
    ];
    const codeSprites: Array<{
      sprite: THREE.Sprite;
      baseY: number;
      baseX: number;
      phase: number;
      speed: number;
    }> = [];
    for (let i = 0; i < codeConfigs.length; i++) {
      const cfg = codeConfigs[i];
      const tex = createGlyphTexture(cfg.symbol, cfg.color);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      sprite.scale.set(cfg.scale * 1.8, cfg.scale * 0.9, 1);
      heroGroup.add(sprite);
      textures.push(tex);
      materials.push(mat);
      codeSprites.push({
        sprite,
        baseX: cfg.pos[0],
        baseY: cfg.pos[1],
        phase: i * 1.37,
        speed: 0.75 + i * 0.14,
      });
    }

    // Soft circular starfield particles (deep layer)
    const particleCount = isMobile ? 240 : 520;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cBlue = new THREE.Color(0x38bdf8);
    const cOrange = new THREE.Color(0xf97316);
    const cViolet = new THREE.Color(0x8b5cf6);
    const cWhite = new THREE.Color(0xe2e8f0);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 34;
      positions[i3 + 1] = (Math.random() - 0.5) * 28;
      positions[i3 + 2] = (Math.random() - 0.5) * 26 - 4;
      const pick = Math.random();
      const chosen =
        pick < 0.36 ? cBlue : pick < 0.6 ? cOrange : pick < 0.78 ? cViolet : cWhite;
      colors[i3] = chosen.r;
      colors[i3 + 1] = chosen.g;
      colors[i3 + 2] = chosen.b;
    }

    const starDotTex = createSoftGlowTexture(
      'rgba(255, 255, 255, 1)',
      'rgba(200, 225, 255, 0.35)'
    );
    textures.push(starDotTex);

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: isMobile ? 0.24 : 0.22,
      map: starDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);
    geometries.push(starGeo);
    materials.push(starMat);

    // Interactive foreground dust mote plane that tracks pointer parallax subtly
    const fgCount = isMobile ? 40 : 95;
    const fgPositions = new Float32Array(fgCount * 3);
    const fgColors = new Float32Array(fgCount * 3);
    for (let i = 0; i < fgCount; i++) {
      const i3 = i * 3;
      fgPositions[i3] = (Math.random() - 0.5) * 18;
      fgPositions[i3 + 1] = (Math.random() - 0.5) * 12;
      fgPositions[i3 + 2] = Math.random() * 4 + 1.5;
      const chosen = i % 3 === 0 ? cOrange : cBlue;
      fgColors[i3] = chosen.r;
      fgColors[i3 + 1] = chosen.g;
      fgColors[i3 + 2] = chosen.b;
    }
    const fgGeo = new THREE.BufferGeometry();
    fgGeo.setAttribute('position', new THREE.BufferAttribute(fgPositions, 3));
    fgGeo.setAttribute('color', new THREE.BufferAttribute(fgColors, 3));
    const fgMat = new THREE.PointsMaterial({
      size: 0.14,
      map: starDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const fgPoints = new THREE.Points(fgGeo, fgMat);
    scene.add(fgPoints);
    geometries.push(fgGeo);
    materials.push(fgMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    let scrollProgress = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      pointer.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointer.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollProgress = clamp(window.scrollY / maxScroll, 0, 1);
    };

    const handleResize = () => {
      if (disposed) return;
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      const mobileNow = w < 768;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, mobileNow ? 1.5 : 2)
      );
      if (composer && bloomPass) {
        composer.setSize(w, h);
        bloomPass.resolution.set(w / 2, h / 2);
      }
      heroGroup.position.x = mobileNow ? 0 : 2.35;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    handleScroll();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let lastTimeMs = performance.now();
    let elapsed = 0;

    const renderFrame = (dt: number) => {
      if (contextLost) return;
      elapsed += dt;

      const damp = 1 - Math.exp(-5.0 * dt);
      pointer.smoothX += (pointer.x - pointer.smoothX) * damp;
      pointer.smoothY += (pointer.y - pointer.smoothY) * damp;

      const camState = computeCameraState(
        scrollProgress,
        pointer.smoothX,
        pointer.smoothY
      );
      const mobileNow = window.innerWidth < 768;
      const heroFade = camState.heroOpacity;
      const mobileDim = mobileNow ? 0.28 : 1.0;
      const introFactor = introRef.current ? 0.52 : 1.0;

      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 0.65);
      }
      const burst = burstRef.current;

      // Primary Hero Energy Portal with scroll-linked expansion transition
      const spinMult = reducedMotion ? 0 : 1 + burst * 4.5;
      ringAssembly.rotation.z = elapsed * 0.14 * spinMult;
      outerRing.rotation.x = Math.sin(elapsed * 0.35) * 0.14;
      innerArc.rotation.z = -elapsed * 0.32 * spinMult;
      violetArc.rotation.z = elapsed * 0.22 * spinMult;

      const pulse = 1 + Math.sin(elapsed * 2.1) * 0.03 + burst * 0.08;
      const baseScale = mobileNow ? 0.5 : 0.94;
      const expandFactor = 1 + camState.portalExpand * 1.45;
      ringAssembly.scale.setScalar(baseScale * pulse * introFactor * expandFactor);
      ringAssembly.visible = heroFade > 0.02;

      outerTorusMat.opacity = heroFade * mobileDim;
      innerArcMat.opacity = heroFade * mobileDim;
      violetArcMat.opacity = heroFade * mobileDim;
      beadMat.opacity = heroFade * mobileDim;

      outerTorusMat.emissiveIntensity =
        (1.85 + Math.sin(elapsed * 2.4) * 0.35 + burst * 2.4) * introFactor;
      innerArcMat.emissiveIntensity =
        (2.05 + Math.cos(elapsed * 2.8) * 0.4 + burst * 2.6) * introFactor;

      // Deep-Nexus secondary orbital gateway (subtle ambient depth around Skills & Projects)
      const midChapterWeight = Math.sin(clamp((scrollProgress - 0.18) / 0.58, 0, 1) * Math.PI);
      const gateOpacity = midChapterWeight * (mobileNow ? 0.14 : 0.32);
      nexusGateGroup.visible = gateOpacity > 0.015;
      nexusGateGroup.rotation.x = 0.28 + Math.sin(elapsed * 0.25) * 0.06;
      nexusGateGroup.rotation.y = elapsed * 0.07 + pointer.smoothX * 0.14;
      gateInner.rotation.z = -elapsed * 0.18;
      gateOuterMat.opacity = gateOpacity;
      gateInnerMat.opacity = gateOpacity * 0.88;
      gateGlowMat.opacity = gateOpacity * 0.42;

      // Cursor-responsive dynamic lighting across chapters
      cursorLightBlue.position.x = -2.5 + pointer.smoothX * 3.4;
      cursorLightBlue.position.y = 1.4 - pointer.smoothY * 2.3 - scrollProgress * 1.4;
      cursorLightOrange.position.x = 3.2 - pointer.smoothX * 2.8;
      cursorLightOrange.position.y = -0.5 + pointer.smoothY * 1.8 - scrollProgress * 0.8;

      haloBlue.material.opacity = (0.34 + heroFade * 0.28 + burst * 0.25) * mobileDim;
      haloOrange.material.opacity =
        (0.22 + heroFade * 0.3 + Math.sin(camState.moodMix * Math.PI) * 0.12 + burst * 0.2) *
        mobileDim;
      beamBlueMat.opacity = 0.24 * heroFade * mobileDim;
      beamOrangeMat.opacity = 0.18 * heroFade * mobileDim;

      // Hero group recedes upward & toward camera as user enters the portal
      heroGroup.position.x = mobileNow ? 0 : 2.35;
      heroGroup.position.y = (mobileNow ? -2.35 : 0.22) + camState.portalExpand * 4.8;
      heroGroup.position.z = camState.portalExpand * 2.2;
      heroGroup.rotation.y = pointer.smoothX * 0.12;
      heroGroup.rotation.x = pointer.smoothY * 0.06;

      // Float code symbol sprites strictly in Hero chapter
      for (let i = 0; i < codeSprites.length; i++) {
        const item = codeSprites[i];
        item.sprite.visible = heroFade > 0.04 && !mobileNow;
        item.sprite.material.opacity = 0.65 * heroFade;
        if (!reducedMotion) {
          item.sprite.position.y =
            item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.24;
          item.sprite.position.x =
            item.baseX + Math.cos(elapsed * item.speed * 0.6 + item.phase) * 0.12;
        }
      }

      // 3D skyscraper silhouettes move smoothly in midground parallax
      cityGroup.position.x = -pointer.smoothX * 0.9;
      cityGroup.position.y = -0.2 + scrollProgress * 2.2;
      towerMat.opacity = clamp(0.76 - scrollProgress * 0.42, 0.2, 0.76);

      // Deep starfield & interactive foreground motes
      if (!reducedMotion) {
        starPoints.rotation.y = elapsed * 0.018 + pointer.smoothX * 0.07;
        starPoints.rotation.x = scrollProgress * 0.22 + pointer.smoothY * 0.04;
        starMat.size = (isMobile ? 0.24 : 0.22) + burst * 0.24;

        fgPoints.position.x = -pointer.smoothX * 1.15;
        fgPoints.position.y = pointer.smoothY * 0.75 + Math.sin(elapsed * 0.5) * 0.15;
        fgPoints.rotation.z = elapsed * 0.012;
      }

      // Multi-chapter choreographed camera
      _targetCamPos.set(camState.camX, camState.camY, camState.camZ);
      camera.position.lerp(_targetCamPos, damp);
      _lookTarget.set(camState.lookX, camState.lookY, camState.lookZ);
      camera.lookAt(_lookTarget);

      // Distant city backdrop parallax
      cityMesh.position.y = camState.skylineLift;
      cityMesh.position.x = -pointer.smoothX * 0.55;
      cityMat.opacity = camState.cityOpacity;

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTimeMs) / 1000, 0.05);
      lastTimeMs = now;
      renderFrame(dt);
      if (reducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    renderFrame(0.016);
    if (!reducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTex.dispose();
      if (composer) composer.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#040712]"
    />
  );
}
