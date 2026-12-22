import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { PORTFOLIO_ASSETS } from '../data.js';
import { detectSoftwareGl, prefersReducedMotion } from '../utils/isSoftwareGl';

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
    ctx.font = '700 68px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = colorHex;
    ctx.shadowBlur = 24;
    ctx.fillStyle = colorHex;
    ctx.fillText(symbol, canvas.width / 2, canvas.height / 2);
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.65;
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
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl && !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x040712, 1);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('data-testid', 'three-scene-canvas');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040712);
    scene.fog = new THREE.FogExp2(0x040712, 0.032);

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      120
    );
    camera.position.set(0, 0.4, 9.5);

    // Mandatory Studio PMREM Environment Reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Post-processing composer with UnrealBloomPass (GPU only)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl && !isMobile && !reducedMotion) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2),
        0.52,
        0.55,
        0.72
      );
      composer.addPass(bloomPass);
    }

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // 3-point warm/cool atmospheric lighting rig
    const hemiLight = new THREE.HemisphereLight(0x4b74ff, 0x0b0e1e, 0.9);
    scene.add(hemiLight);

    const keyWarmLight = new THREE.DirectionalLight(0xffa45b, 1.35);
    keyWarmLight.position.set(6, 5, 6);
    scene.add(keyWarmLight);

    const rimBlueLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    rimBlueLight.position.set(-7, 3, 2);
    scene.add(rimBlueLight);

    const cursorLightBlue = new THREE.PointLight(0x38bdf8, 8, 18, 2);
    cursorLightBlue.position.set(-2.5, 1.2, 4.5);
    scene.add(cursorLightBlue);

    const cursorLightOrange = new THREE.PointLight(0xf97316, 7, 18, 2);
    cursorLightOrange.position.set(3.2, -0.5, 4.2);
    scene.add(cursorLightOrange);

    // Distant night skyline plane
    const texLoader = new THREE.TextureLoader();
    const cityGeo = new THREE.PlaneGeometry(40, 22.5);
    const cityMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const cityMesh = new THREE.Mesh(cityGeo, cityMat);
    cityMesh.position.set(0, -1.0, -14);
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
        // Keep subtle navy fallback gracefully
      }
    );

    // Ambient glow sprites behind hero ring
    const blueGlowTex = createSoftGlowTexture(
      'rgba(56, 189, 248, 0.36)',
      'rgba(99, 102, 241, 0.12)'
    );
    const orangeGlowTex = createSoftGlowTexture(
      'rgba(249, 115, 22, 0.34)',
      'rgba(168, 85, 247, 0.08)'
    );
    textures.push(blueGlowTex, orangeGlowTex);

    const heroGroup = new THREE.Group();
    heroGroup.position.set(isMobile ? 0 : 2.35, isMobile ? -0.4 : 0.15, 0);
    scene.add(heroGroup);

    const haloMatBlue = new THREE.SpriteMaterial({
      map: blueGlowTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloBlue = new THREE.Sprite(haloMatBlue);
    haloBlue.scale.set(9.8, 9.8, 1);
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
    haloOrange.scale.set(8.2, 8.2, 1);
    haloOrange.position.set(1.1, -0.5, -1.6);
    heroGroup.add(haloOrange);
    materials.push(haloMatOrange);

    // Composite Neon Ring Portal (multi-part 3D torus assembly)
    const ringAssembly = new THREE.Group();
    ringAssembly.position.set(0, 0.1, -0.9);
    heroGroup.add(ringAssembly);

    const outerTorusGeo = new THREE.TorusGeometry(2.65, 0.055, 24, 96);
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

    // Orbiting precision metallic tick beads on ring
    const beadGeo = new THREE.OctahedronGeometry(0.065, 0);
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
    const dummy = new THREE.Object3D();
    for (let i = 0; i < beadCount; i++) {
      const angle = (i / beadCount) * Math.PI * 2;
      const r = i % 2 === 0 ? 2.65 : 2.98;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      dummy.rotation.set(0, 0, angle);
      const s = i % 4 === 0 ? 1.4 : 0.72;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      beadInst.setMatrixAt(i, dummy.matrix);
    }
    beadInst.computeBoundingSphere();
    ringAssembly.add(beadInst);
    geometries.push(beadGeo);
    materials.push(beadMat);

    // Subtle glowing code symbol sprites orbiting the hero character zone
    const codeConfigs = [
      { symbol: '</>', color: '#38bdf8', pos: [-2.7, 2.35, 0.9], scale: 1.05 },
      { symbol: '{ }', color: '#f97316', pos: [2.95, 2.15, 0.6], scale: 0.95 },
      { symbol: '=>', color: '#a78bfa', pos: [-3.1, -1.65, 0.2], scale: 0.85 },
      { symbol: '()', color: '#fbbf24', pos: [3.15, -1.55, 0.8], scale: 0.82 },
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

    // Drifting 3D starfield & atmospheric bokeh particles
    const particleCount = isMobile ? 260 : 520;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const baseVelocities = new Float32Array(particleCount);
    const cBlue = new THREE.Color(0x38bdf8);
    const cOrange = new THREE.Color(0xf97316);
    const cViolet = new THREE.Color(0x8b5cf6);
    const cWhite = new THREE.Color(0xe2e8f0);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 34;
      positions[i3 + 1] = (Math.random() - 0.5) * 28;
      positions[i3 + 2] = (Math.random() - 0.5) * 24 - 3;
      baseVelocities[i] = 0.08 + Math.random() * 0.22;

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

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track pointer & scroll state outside React
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    let scrollProgress = 0;
    let smoothScroll = 0;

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
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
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
        frameId = window.setTimeout(cb, 80);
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
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let lastTimeMs = performance.now();
    let elapsed = 0;

    const renderFrame = (dt: number) => {
      if (contextLost) return;
      elapsed += dt;

      // Exponential smoothing
      const damp = 1 - Math.exp(-5.0 * dt);
      pointer.smoothX += (pointer.x - pointer.smoothX) * damp;
      pointer.smoothY += (pointer.y - pointer.smoothY) * damp;
      smoothScroll = scrollProgress; // Responsive sync so instant scrolls never leave the hero ring behind lower sections

      const mobileNow = window.innerWidth < 768;
      // Smoothly fade the hero ring & symbols out once user scrolls past the Hero
      const heroFade = Math.max(0, 1 - smoothScroll * 6.2);
      const mobileDim = mobileNow ? 0.42 : 1.0;

      // Intro energy flare
      const introFactor = introRef.current ? 0.55 : 1.0;

      // Easter egg particle excitation decay
      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 0.65);
      }
      const burst = burstRef.current;

      // Rotate & pulse the neon ring assembly
      const spinMult = reducedMotion ? 0 : 1 + burst * 4.5;
      ringAssembly.rotation.z = elapsed * 0.14 * spinMult;
      outerRing.rotation.x = Math.sin(elapsed * 0.35) * 0.14;
      innerArc.rotation.z = -elapsed * 0.32 * spinMult;
      violetArc.rotation.z = elapsed * 0.22 * spinMult;

      const pulse = 1 + Math.sin(elapsed * 2.1) * 0.03 + burst * 0.08;
      const baseScale = mobileNow ? 0.62 : 0.94;
      ringAssembly.scale.setScalar(baseScale * pulse * introFactor * (1 + (1 - heroFade) * 0.22));
      ringAssembly.visible = heroFade > 0.02;

      outerTorusMat.opacity = heroFade * mobileDim;
      innerArcMat.opacity = heroFade * mobileDim;
      violetArcMat.opacity = heroFade * mobileDim;
      beadMat.opacity = heroFade * mobileDim;

      outerTorusMat.emissiveIntensity =
        (1.85 + Math.sin(elapsed * 2.4) * 0.35 + burst * 2.4) * introFactor;
      innerArcMat.emissiveIntensity =
        (2.05 + Math.cos(elapsed * 2.8) * 0.4 + burst * 2.6) * introFactor;

      // Subtle atmospheric lighting shift as user scrolls
      const hueShift = smoothScroll;
      cursorLightBlue.position.x = -2.5 + pointer.smoothX * 3.2;
      cursorLightBlue.position.y = 1.4 - pointer.smoothY * 2.2 - hueShift * 1.5;
      cursorLightOrange.position.x = 3.2 - pointer.smoothX * 2.6;
      cursorLightOrange.position.y = -0.5 + pointer.smoothY * 1.8 - hueShift * 0.8;
      haloBlue.material.opacity = (0.4 + heroFade * 0.26 + burst * 0.25) * mobileDim;
      haloOrange.material.opacity =
        (0.28 + heroFade * 0.28 + Math.sin(hueShift * Math.PI) * 0.14 + burst * 0.2) * mobileDim;

      // Anchor hero group smoothly & drift up slightly on scroll
      heroGroup.position.x = mobileNow ? 0 : 2.35;
      heroGroup.position.y = (mobileNow ? -1.45 : 0.25) + smoothScroll * 7.2;
      heroGroup.position.z = -smoothScroll * 5.0;
      heroGroup.rotation.y = pointer.smoothX * 0.12;
      heroGroup.rotation.x = pointer.smoothY * 0.06;

      // Float 3D code sprites strictly in hero zone
      for (let i = 0; i < codeSprites.length; i++) {
        const item = codeSprites[i];
        item.sprite.visible = heroFade > 0.03 && !mobileNow;
        item.sprite.material.opacity = 0.62 * heroFade;
        if (!reducedMotion) {
          item.sprite.position.y =
            item.baseY + Math.sin(elapsed * item.speed + item.phase) * 0.24;
          item.sprite.position.x =
            item.baseX + Math.cos(elapsed * item.speed * 0.6 + item.phase) * 0.12;
        }
      }

      // Gently drift particle starfield
      if (!reducedMotion) {
        starPoints.rotation.y = elapsed * 0.02 + pointer.smoothX * 0.07;
        starPoints.rotation.x = smoothScroll * 0.22 + pointer.smoothY * 0.04;
        starMat.size = (isMobile ? 0.24 : 0.22) + burst * 0.24;
      }

      // Smooth scroll-choreographed camera movement
      _targetCamPos.set(
        pointer.smoothX * 0.4 + Math.sin(smoothScroll * Math.PI) * 0.5,
        0.4 - pointer.smoothY * 0.24 - smoothScroll * 1.4,
        9.5 - Math.sin(smoothScroll * Math.PI) * 0.9
      );
      camera.position.lerp(_targetCamPos, damp);
      _lookTarget.set(pointer.smoothX * 0.18, -smoothScroll * 1.1, -1.2);
      camera.lookAt(_lookTarget);

      // Keep skyline anchored in far distance with gentle parallax
      cityMesh.position.y = -1.0 + smoothScroll * 1.2;
      cityMesh.position.x = -pointer.smoothX * 0.55;
      cityMat.opacity = Math.max(0.14, 0.34 - smoothScroll * 0.16);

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

    // Draw initial frame immediately and start loop (or single static frame if reducedMotion)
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
