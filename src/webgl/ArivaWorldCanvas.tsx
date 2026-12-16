import { MutableRefObject, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { computeWorldState, WorldSnapshot } from '../motion/worldTimeline';
import {
  createAtmosphereShaderMaterial,
  createChocolateRibbonMaterial,
  createCreamSwirlMaterial,
  createLiquidDessertMaterial,
} from './shaders';
import {
  createChocolateRibbonGeometry,
  createCreamSwirlTunnelGeometry,
  createGiftingRibbonPair,
  createKeepsakeTinGroup,
} from './proceduralMeshes';
import {
  createFallbackTexture,
  detectWebGLCapabilities,
  prefersReducedMotion,
  scheduleNextDraw,
} from './webglUtils';

export type WorldSceneMode =
  | 'journey'
  | 'our-story'
  | 'menu'
  | 'gifting'
  | 'bulk-orders'
  | 'delivery'
  | 'contact';

interface ArivaWorldCanvasProps {
  mode?: WorldSceneMode;
  worldStateRef?: MutableRefObject<WorldSnapshot>;
  scrollVelocityRef?: MutableRefObject<number>;
  orbitOffsetRef?: MutableRefObject<{ yaw: number; pitch: number }>;
  className?: string;
}

interface SubpageAtmospherePreset {
  primary: string;
  secondary: string;
  accent: string;
  images: [string, string, string];
  liquidIntensity: number;
  showGiftingRibbons?: boolean;
  showChocRibbon?: boolean;
}

const SUBPAGE_PRESETS: Record<Exclude<WorldSceneMode, 'journey'>, SubpageAtmospherePreset> = {
  'our-story': {
    primary: '#F4DADB',
    secondary: '#FFF8F0',
    accent: '#6E2938',
    images: [
      '/assets/products/ariva-branded-tub.webp',
      '/assets/products/kinder-bueno-tin-closeup.webp',
      '/assets/products/gift-note-tin.webp',
    ],
    liquidIntensity: 0.42,
    showChocRibbon: true,
  },
  menu: {
    primary: '#FFF8F0',
    secondary: '#F9EEEE',
    accent: '#6E2938',
    images: [
      '/assets/products/ultra-kinder-bueno-tin.webp',
      '/assets/products/ferrero-rocher-cream-cake.webp',
      '/assets/products/crunchy-nutella-hearts-tub.webp',
    ],
    liquidIntensity: 0.36,
    showChocRibbon: true,
  },
  gifting: {
    primary: '#F4DADB',
    secondary: '#E9D6C8',
    accent: '#6E2938',
    images: [
      '/assets/products/gift-note-tin.webp',
      '/assets/products/ariva-sticker-chunks-tub.webp',
      '/assets/products/ferrero-red-tin.webp',
    ],
    liquidIntensity: 0.48,
    showGiftingRibbons: true,
  },
  'bulk-orders': {
    primary: '#F9EEEE',
    secondary: '#E9D6C8',
    accent: '#6E2938',
    images: [
      '/assets/products/ariva-sticker-chunks-tub.webp',
      '/assets/products/ultra-kinder-bueno-tin.webp',
      '/assets/products/gift-note-tin.webp',
    ],
    liquidIntensity: 0.4,
    showGiftingRibbons: true,
  },
  delivery: {
    primary: '#FFF8F0',
    secondary: '#F4DADB',
    accent: '#6E2938',
    images: [
      '/assets/products/ariva-sticker-chunks-tub.webp',
      '/assets/products/chocolate-heart-spoon.webp',
      '/assets/products/kinder-bueno-brownie-tub.webp',
    ],
    liquidIntensity: 0.34,
    showChocRibbon: true,
  },
  contact: {
    primary: '#F4DADB',
    secondary: '#FFF8F0',
    accent: '#6E2938',
    images: [
      '/assets/products/kinder-bueno-brownie-tub.webp',
      '/assets/products/gift-note-tin.webp',
      '/assets/products/crunchy-nutella-hearts-tub.webp',
    ],
    liquidIntensity: 0.38,
    showGiftingRibbons: true,
  },
};

const JOURNEY_IMAGE_URLS = [
  '/assets/products/ultra-kinder-bueno-tin.webp', // 0
  '/assets/products/kinder-bueno-brownie-tub.webp', // 1
  '/assets/products/kinder-bueno-tin-closeup.webp', // 2
  '/assets/products/ferrero-rocher-cream-cake.webp', // 3
  '/assets/products/crunchy-nutella-hearts-tub.webp', // 4
  '/assets/products/chocolate-heart-spoon.webp', // 5
  '/assets/products/gift-note-tin.webp', // 6
  '/assets/products/ariva-sticker-chunks-tub.webp', // 7
  '/assets/products/ferrero-red-tin.webp', // 8
];

// Reusable module-scoped scratch math objects (zero per-frame allocations)
const _camGoal = new THREE.Vector3();
const _targetGoal = new THREE.Vector3();
const _camCurrent = new THREE.Vector3(0, 0.14, 6.4);
const _targetCurrent = new THREE.Vector3(0.12, 0, 0);
const _dummy = new THREE.Object3D();

export function ArivaWorldCanvas({
  mode = 'journey',
  worldStateRef,
  scrollVelocityRef,
  orbitOffsetRef,
  className = '',
}: ArivaWorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const caps = detectWebGLCapabilities();
    if (!caps.supported) {
      setFallbackActive(true);
      return;
    }

    const reducedMotion = prefersReducedMotion();
    const isJourney = mode === 'journey';

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !caps.isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const maxDpr = caps.isSoftwareGl ? 0.72 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(maxDpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 70);
    camera.position.set(0, 0.14, 6.4);
    _camCurrent.set(0, 0.14, 6.4);
    _targetCurrent.set(0.12, 0, 0);

    // Studio PBR environment reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Warm/cool 3-point dessert studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xfff8f0, 0x684239, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.9);
    keyLight.position.set(4.5, 5.5, 5.2);
    scene.add(keyLight);

    const blushRimLight = new THREE.PointLight(0xf4dadb, 2.4, 20);
    blushRimLight.position.set(-3.8, -1.6, 4.2);
    scene.add(blushRimLight);

    const champagneFillLight = new THREE.PointLight(0xe9d6c8, 1.8, 18);
    champagneFillLight.position.set(3.4, 2.2, 3.0);
    scene.add(champagneFillLight);

    // 1. Fullscreen FBM Fluid Atmosphere Plane (with Experience 10 Scene Collision shader)
    const atmosphereGeo = new THREE.PlaneGeometry(2, 2);
    const atmosphereMat = createAtmosphereShaderMaterial();
    const atmosphereMesh = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    atmosphereMesh.frustumCulled = false;
    atmosphereMesh.renderOrder = -20;
    scene.add(atmosphereMesh);

    // 2. Experience 01 — The 3D Chocolate Ribbon (curls through 3D space & expands during transitions)
    const chocRibbonGeo = createChocolateRibbonGeometry();
    const chocRibbonMat = createChocolateRibbonMaterial('#3A1E1A', '#8D5848');
    const chocRibbonMesh = new THREE.Mesh(chocRibbonGeo, chocRibbonMat);
    chocRibbonMesh.renderOrder = 1;
    scene.add(chocRibbonMesh);

    // 3. Experience 02 — The 3D Cream Swirl Tunnel (camera flies straight through the vortex)
    const swirlTunnelGroup = new THREE.Group();
    const swirlStrandsGeo = createCreamSwirlTunnelGeometry();
    const swirlTunnelMat = createCreamSwirlMaterial();
    swirlStrandsGeo.forEach((geo) => {
      const m = new THREE.Mesh(geo, swirlTunnelMat);
      swirlTunnelGroup.add(m);
    });
    swirlTunnelGroup.position.set(0, 0, -1.2);
    scene.add(swirlTunnelGroup);

    // 4. Experience 07 — The Infinite Gifting Ribbon Pair (champagne silk + blush velvet)
    const giftingRibbonGroup = new THREE.Group();
    const [giftGeoA, giftGeoB] = createGiftingRibbonPair();
    const giftMatA = createChocolateRibbonMaterial('#C7A081', '#F7E7D8');
    giftMatA.uniforms.uSheenColor.value.set('#FFF8F0');
    const giftMatB = createChocolateRibbonMaterial('#D7A3A8', '#F7DFE1');
    giftMatB.uniforms.uSheenColor.value.set('#FFF8F0');
    const giftMeshA = new THREE.Mesh(giftGeoA, giftMatA);
    const giftMeshB = new THREE.Mesh(giftGeoB, giftMatB);
    giftingRibbonGroup.add(giftMeshA, giftMeshB);
    scene.add(giftingRibbonGroup);

    // 5. Composite 7-Part Keepsake Tin (Experience 06 Floating Product Stage accent)
    const keepsakeTin = createKeepsakeTinGroup(caps.isSoftwareGl);
    scene.add(keepsakeTin.group);

    // 6. Experience 04 — The Ingredient Storm (3 choreographed InstancedMesh groups: hazelnuts, brownie chunks, crisp wafers)
    const hazelnutCount = 30;
    const hazelnutGeo = new THREE.SphereGeometry(0.11, 14, 14);
    const hazelnutMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      roughness: 0.34,
      metalness: 0.14,
    });
    const hazelnutInstanced = new THREE.InstancedMesh(hazelnutGeo, hazelnutMat, hazelnutCount);
    hazelnutInstanced.frustumCulled = false;

    const chunkCount = 24;
    const chunkGeo = new THREE.DodecahedronGeometry(0.115, 0);
    const chunkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      roughness: 0.52,
      metalness: 0.08,
    });
    const chunkInstanced = new THREE.InstancedMesh(chunkGeo, chunkMat, chunkCount);
    chunkInstanced.frustumCulled = false;

    const waferCount = 24;
    const waferGeo = new THREE.BoxGeometry(0.2, 0.045, 0.13);
    const waferMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      roughness: 0.42,
      metalness: 0.18,
    });
    const waferInstanced = new THREE.InstancedMesh(waferGeo, waferMat, waferCount);
    waferInstanced.frustumCulled = false;

    const cScratch = new THREE.Color();
    const cocoaTints = ['#4D2A22', '#684239', '#321D1A', '#7E4F3D'];
    const creamTints = ['#E9D6C8', '#F4DADB', '#FFF2E3', '#D4B299'];

    for (let i = 0; i < hazelnutCount; i++) {
      cScratch.set(cocoaTints[i % cocoaTints.length]);
      hazelnutInstanced.setColorAt(i, cScratch);
    }
    if (hazelnutInstanced.instanceColor) hazelnutInstanced.instanceColor.needsUpdate = true;

    for (let i = 0; i < chunkCount; i++) {
      cScratch.set(i % 3 === 0 ? '#321D1A' : '#523027');
      chunkInstanced.setColorAt(i, cScratch);
    }
    if (chunkInstanced.instanceColor) chunkInstanced.instanceColor.needsUpdate = true;

    for (let i = 0; i < waferCount; i++) {
      cScratch.set(creamTints[i % creamTints.length]);
      waferInstanced.setColorAt(i, cScratch);
    }
    if (waferInstanced.instanceColor) waferInstanced.instanceColor.needsUpdate = true;

    scene.add(hazelnutInstanced, chunkInstanced, waferInstanced);

    const particleMeta = Array.from({ length: 34 }, (_, i) => {
      const angle = (i / 34) * Math.PI * 2;
      const radius = 2.0 + (i % 5) * 0.62;
      const yBase = ((i % 7) - 3) * 0.56;
      const zBase = -2.6 + (i % 6) * 0.64;
      const scale = 0.65 + (i % 4) * 0.24;
      const speed = 0.35 + (i % 5) * 0.13;
      return { angle, radius, yBase, zBase, scale, speed };
    });

    // 7. Layered 2.5D Liquid Dessert Texture Planes (Experience 03 Orbit + Experience 05 Close-Up + Hero)
    const fallbackTex = createFallbackTexture('#F4DADB');
    const urlsToLoad = isJourney ? JOURNEY_IMAGE_URLS : SUBPAGE_PRESETS[mode].images;

    const loadedTextures: THREE.Texture[] = urlsToLoad.map(() => fallbackTex);
    const ownedTextures: THREE.Texture[] = [fallbackTex];
    const texLoader = new THREE.TextureLoader();

    urlsToLoad.forEach((url, index) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = caps.isSoftwareGl
            ? 1
            : Math.min(4, renderer.capabilities.getMaxAnisotropy());
          loadedTextures[index] = tex;
          ownedTextures.push(tex);
        },
        undefined,
        () => {
          // Keep fallback texture quietly if an asset fails
        }
      );
    });

    const planeGeoMain = new THREE.PlaneGeometry(2.38, 2.38, 20, 20);
    const planeGeoSide = new THREE.PlaneGeometry(1.74, 1.74, 16, 16);
    const planeGeoOrbit = new THREE.PlaneGeometry(1.45, 1.45, 14, 14);

    const mainDessertMat = createLiquidDessertMaterial(fallbackTex);
    const leftDessertMat = createLiquidDessertMaterial(fallbackTex);
    const rightDessertMat = createLiquidDessertMaterial(fallbackTex);
    const orbitBackMat = createLiquidDessertMaterial(fallbackTex);

    const mainPlane = new THREE.Mesh(planeGeoMain, mainDessertMat);
    const leftPlane = new THREE.Mesh(planeGeoSide, leftDessertMat);
    const rightPlane = new THREE.Mesh(planeGeoSide, rightDessertMat);
    const orbitBackPlane = new THREE.Mesh(planeGeoOrbit, orbitBackMat);

    scene.add(mainPlane, leftPlane, rightPlane, orbitBackPlane);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      atmosphereMat.uniforms.uResolution.value.set(width, height);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Smooth pointer parallax tracking
    const targetPointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      targetPointer.set(nx, ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let disposed = false;
    let cancelScheduled = () => {};
    let isPageHidden = typeof document !== 'undefined' ? document.hidden : false;

    const startTime = performance.now();
    let lastFrameTime = startTime;
    const defaultSnapshot = computeWorldState(0);

    const renderFrame = () => {
      if (disposed || contextLost || isPageHidden) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;
      const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;

      const dampFactor = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
      smoothPointer.lerp(targetPointer, dampFactor);

      const snapshot = isJourney ? worldStateRef?.current ?? defaultSnapshot : defaultSnapshot;
      const scrollVel = scrollVelocityRef?.current ?? 0;
      const dragYaw = orbitOffsetRef?.current.yaw ?? 0;
      const dragPitch = orbitOffsetRef?.current.pitch ?? 0;

      const isPortrait = camera.aspect < 0.85;

      if (isJourney) {
        const p = snapshot.progress;

        // 1. Evolve Liquid Atmosphere + Experience 10 Scene Collision
        atmosphereMat.uniforms.uTime.value = elapsed;
        atmosphereMat.uniforms.uProgress.value = p;
        atmosphereMat.uniforms.uPointer.value.copy(smoothPointer);
        atmosphereMat.uniforms.uColorPrimary.value.setRGB(
          snapshot.colors.bgPrimary[0],
          snapshot.colors.bgPrimary[1],
          snapshot.colors.bgPrimary[2]
        );
        atmosphereMat.uniforms.uColorSecondary.value.setRGB(
          snapshot.colors.bgSecondary[0],
          snapshot.colors.bgSecondary[1],
          snapshot.colors.bgSecondary[2]
        );
        atmosphereMat.uniforms.uColorAccent.value.setRGB(
          snapshot.colors.accent[0],
          snapshot.colors.accent[1],
          snapshot.colors.accent[2]
        );
        atmosphereMat.uniforms.uLiquidIntensity.value = snapshot.liquidIntensity;
        atmosphereMat.uniforms.uCollisionMix.value = snapshot.collisionMix;
        atmosphereMat.uniforms.uVelocity.value = scrollVel;

        // 2. Curved Spline Camera Flight + Exponential Damping + Dynamic FOV
        const idleCamX = Math.sin(elapsed * 0.45) * 0.16;
        const idleCamY = Math.cos(elapsed * 0.36) * 0.11;
        _camGoal.set(
          snapshot.camera.position[0] + idleCamX + smoothPointer.x * 0.28,
          snapshot.camera.position[1] + idleCamY + smoothPointer.y * 0.2,
          snapshot.camera.position[2]
        );
        _targetGoal.set(
          snapshot.camera.target[0] + smoothPointer.x * 0.09,
          snapshot.camera.target[1] + smoothPointer.y * 0.07,
          snapshot.camera.target[2]
        );

        const camDamp = reducedMotion ? 1 : 1 - Math.exp(-6.0 * dt);
        _camCurrent.lerp(_camGoal, camDamp);
        _targetCurrent.lerp(_targetGoal, camDamp);
        camera.position.copy(_camCurrent);
        camera.lookAt(_targetCurrent);

        const nextFov = THREE.MathUtils.lerp(camera.fov, snapshot.camera.fov, camDamp);
        if (Math.abs(nextFov - camera.fov) > 0.04) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }

        // 3. Experience 01 — The Chocolate Ribbon: sweeps behind the hero dessert & expands across transitions
        chocRibbonMat.uniforms.uTime.value = elapsed;
        const ribbonVis =
          (1.0 - snapshot.weights.stage6 * 0.72) * (1.0 - snapshot.weights.stage4 * 0.58);
        chocRibbonMat.uniforms.uOpacity.value = 0.78 * ribbonVis;
        const ribbonThickScale = 0.62 + snapshot.ribbonExpansion * 0.62;
        chocRibbonMesh.scale.set(
          1.05 + snapshot.ribbonExpansion * 0.22,
          ribbonThickScale,
          1.0
        );
        chocRibbonMesh.position.set(
          0.35 + Math.sin(elapsed * 0.32 + p * 3.5) * 0.32,
          -0.42 + Math.cos(elapsed * 0.4 + p * 2.4) * 0.2 - (isPortrait ? 0.35 : 0),
          -1.55 + snapshot.ribbonExpansion * 0.72
        );
        chocRibbonMesh.rotation.set(
          Math.sin(elapsed * 0.25) * 0.1 + p * 0.55,
          Math.cos(elapsed * 0.22) * 0.12 + smoothPointer.x * 0.14,
          -0.08 + Math.sin(p * Math.PI * 2) * 0.14
        );

        // 4. Experience 02 — The Cream Swirl Tunnel (camera dives straight through its center!)
        swirlTunnelMat.uniforms.uTime.value = elapsed;
        swirlTunnelMat.uniforms.uOpacity.value = snapshot.swirlTunnelWeight * 0.92;
        swirlTunnelGroup.visible = snapshot.swirlTunnelWeight > 0.02;
        swirlTunnelGroup.rotation.z = elapsed * 0.48 + p * 5.2;
        swirlTunnelGroup.position.z = -1.4 + snapshot.swirlTunnelWeight * 3.1;

        // 5. Experience 07 — The Infinite Gifting Ribbon (champagne & blush silk)
        giftMatA.uniforms.uTime.value = elapsed;
        giftMatB.uniforms.uTime.value = elapsed * 0.92 + 1.1;
        const giftAlpha = snapshot.giftingRibbonWeight * 0.92;
        giftMatA.uniforms.uOpacity.value = giftAlpha;
        giftMatB.uniforms.uOpacity.value = giftAlpha * 0.88;
        giftingRibbonGroup.visible = giftAlpha > 0.02;
        giftingRibbonGroup.rotation.set(
          Math.sin(elapsed * 0.35) * 0.18 + smoothPointer.y * 0.14,
          elapsed * 0.26 + smoothPointer.x * 0.18,
          Math.cos(elapsed * 0.28) * 0.12
        );
        giftingRibbonGroup.scale.setScalar(0.86 + snapshot.giftingRibbonWeight * 0.22);

        // 6. Composite 7-Part Keepsake Tin (Experience 06 Floating Product Stage)
        const tinScale =
          (isPortrait ? 0.56 : 0.85) *
          (1 - snapshot.weights.stage3 * 0.35) *
          (1 - snapshot.weights.stage6 * 0.3);
        keepsakeTin.group.scale.setScalar(Math.max(0.32, tinScale));
        keepsakeTin.group.position.set(
          (isPortrait ? 0.85 : 2.55) - p * 4.2 + Math.sin(elapsed * 0.58) * 0.1,
          (isPortrait ? 1.15 : -0.95) + Math.sin(elapsed * 0.9) * 0.1 + p * 0.65,
          -0.95 - p * 0.65 + snapshot.orbitWeight * 0.9
        );
        keepsakeTin.group.rotation.set(
          0.66 + Math.sin(elapsed * 0.5) * 0.06 + smoothPointer.y * 0.14 + dragPitch,
          0.25 + elapsed * 0.26 + p * 2.8 + smoothPointer.x * 0.2 + dragYaw,
          -0.14 + Math.cos(elapsed * 0.45) * 0.05
        );

        // 7. Layered Real-Photography Liquid Dessert Planes (Hero -> Tunnel Reveal -> Extreme Close-Up -> Orbit -> Gifting)
        const seg = p * 4.0;
        const segIdx = Math.min(3, Math.floor(seg));
        const segMix = seg - segIdx;

        const mainPairs: [number, number][] = [
          [0, 1], // Ultra Kinder Bueno -> Kinder Bueno Brownie
          [1, 3], // Kinder Bueno Brownie -> Ferrero Cream Cake
          [3, 4], // Ferrero Cream Cake -> Crunchy Nutella Hearts
          [4, 6], // Crunchy Nutella -> Gift Note Tin
        ];
        const [mA, mB] = mainPairs[segIdx];
        mainDessertMat.uniforms.uMapA.value = loadedTextures[mA] || fallbackTex;
        mainDessertMat.uniforms.uMapB.value = loadedTextures[mB] || fallbackTex;
        mainDessertMat.uniforms.uTransition.value = segMix;
        mainDessertMat.uniforms.uTime.value = elapsed;
        mainDessertMat.uniforms.uPointer.value.copy(smoothPointer);
        // Experience 05 — Extreme Dessert Close-Up macro zoom during Stage 3!
        mainDessertMat.uniforms.uZoom.value = snapshot.closeupZoom;

        const stageClearFade =
          (1.0 - snapshot.weights.stage4 * 0.72) * (1.0 - snapshot.weights.stage6 * 0.66);
        mainDessertMat.uniforms.uOpacity.value = Math.min(
          0.98,
          0.95 * stageClearFade + snapshot.closeupZoom * 0.45
        );

        const closeupPushZ = snapshot.closeupZoom * 1.45;
        mainPlane.position.set(
          (isPortrait ? 0.0 : 1.55) -
            p * (isPortrait ? 0.55 : 1.75) +
            snapshot.weights.stage6 * 2.25 +
            Math.sin(elapsed * 0.65) * 0.09,
          (isPortrait ? 1.05 : 0.08) + Math.cos(elapsed * 0.72) * 0.08,
          0.45 - Math.sin(p * Math.PI) * 0.6 + closeupPushZ - snapshot.weights.stage6 * 1.1
        );
        mainPlane.rotation.set(
          Math.sin(elapsed * 0.45) * 0.045 + smoothPointer.y * 0.1 + dragPitch * 0.6,
          (isPortrait ? 0.0 : -0.18) + Math.cos(elapsed * 0.35) * 0.06 + smoothPointer.x * 0.14 + dragYaw * 0.6,
          Math.sin(elapsed * 0.3) * 0.025
        );
        const mainScale =
          (isPortrait ? 0.68 : 1.0) + Math.sin(p * Math.PI) * 0.1 + snapshot.closeupZoom * 0.48;
        mainPlane.scale.setScalar(mainScale);

        // Experience 03 — Dessert Orbit Flanking Planes (orbit around center & transform smoothly)
        const orbitAngle = elapsed * 0.38 + dragYaw * 1.5;
        const leftPairs: [number, number][] = [
          [2, 5],
          [5, 7],
          [7, 8],
          [8, 7],
        ];
        const [lA, lB] = leftPairs[segIdx];
        leftDessertMat.uniforms.uMapA.value = loadedTextures[lA] || fallbackTex;
        leftDessertMat.uniforms.uMapB.value = loadedTextures[lB] || fallbackTex;
        leftDessertMat.uniforms.uTransition.value = segMix;
        leftDessertMat.uniforms.uTime.value = elapsed + 1.4;
        leftDessertMat.uniforms.uPointer.value.copy(smoothPointer);
        leftDessertMat.uniforms.uOpacity.value =
          (0.14 + snapshot.weights.stage2 * 0.72 + snapshot.weights.stage5 * 0.45) *
          (1.0 - snapshot.weights.stage4 * 0.75) *
          (1.0 - snapshot.weights.stage6 * 0.55);

        leftPlane.position.set(
          -2.45 + Math.cos(orbitAngle) * 0.45 - snapshot.weights.stage6 * 1.3,
          -0.5 + p * 0.7 + Math.sin(elapsed * 0.62) * 0.08,
          -0.95 + snapshot.weights.stage2 * 0.95 + Math.sin(orbitAngle) * 0.35
        );
        leftPlane.rotation.set(0.05, 0.24 + smoothPointer.x * 0.1, -0.04);

        rightDessertMat.uniforms.uMapA.value = loadedTextures[4] || fallbackTex;
        rightDessertMat.uniforms.uMapB.value = loadedTextures[6] || fallbackTex;
        rightDessertMat.uniforms.uTransition.value = THREE.MathUtils.clamp((p - 0.35) * 1.8, 0, 1);
        rightDessertMat.uniforms.uTime.value = elapsed + 2.7;
        rightDessertMat.uniforms.uPointer.value.copy(smoothPointer);
        rightDessertMat.uniforms.uOpacity.value =
          (0.24 + snapshot.weights.stage3 * 0.55 + snapshot.weights.stage5 * 0.38) *
          (1.0 - snapshot.weights.stage4 * 0.78) *
          (1.0 - snapshot.weights.stage6 * 0.6);

        rightPlane.position.set(
          2.25 - p * 0.6 + snapshot.weights.stage6 * 1.65 + Math.sin(orbitAngle) * 0.25,
          -0.8 + p * 0.85 + Math.cos(elapsed * 0.58) * 0.07,
          -1.4 + snapshot.weights.stage3 * 0.75
        );
        rightPlane.rotation.set(-0.04, -0.22 + smoothPointer.x * 0.1, 0.05);

        orbitBackMat.uniforms.uMapA.value = loadedTextures[1] || fallbackTex;
        orbitBackMat.uniforms.uMapB.value = loadedTextures[8] || fallbackTex;
        orbitBackMat.uniforms.uTransition.value = segMix;
        orbitBackMat.uniforms.uTime.value = elapsed + 3.9;
        orbitBackMat.uniforms.uOpacity.value =
          (0.16 + snapshot.orbitWeight * 0.26) * (1.0 - snapshot.weights.stage6 * 0.82);
        orbitBackPlane.position.set(
          Math.sin(orbitAngle + 2.1) * 1.6,
          0.42 + Math.cos(elapsed * 0.35) * 0.14,
          -2.45
        );
      } else {
        // Subpage ambient living 3D world — tailored per route!
        const preset = SUBPAGE_PRESETS[mode];
        atmosphereMat.uniforms.uTime.value = elapsed;
        atmosphereMat.uniforms.uProgress.value = 0.16;
        atmosphereMat.uniforms.uPointer.value.copy(smoothPointer);
        atmosphereMat.uniforms.uColorPrimary.value.set(preset.primary);
        atmosphereMat.uniforms.uColorSecondary.value.set(preset.secondary);
        atmosphereMat.uniforms.uColorAccent.value.set(preset.accent);
        atmosphereMat.uniforms.uLiquidIntensity.value = preset.liquidIntensity;
        atmosphereMat.uniforms.uCollisionMix.value = 0;
        atmosphereMat.uniforms.uVelocity.value = scrollVel;

        camera.position.set(
          smoothPointer.x * 0.22 + Math.sin(elapsed * 0.38) * 0.12,
          smoothPointer.y * 0.15 + Math.cos(elapsed * 0.3) * 0.09,
          6.5
        );
        camera.lookAt(0, 0, 0);

        swirlTunnelGroup.visible = false;

        // Show flowing chocolate ribbon on story/menu/delivery, or champagne/blush gifting ribbons on gifting/bulk/contact
        chocRibbonMesh.visible = Boolean(preset.showChocRibbon);
        if (preset.showChocRibbon) {
          chocRibbonMat.uniforms.uTime.value = elapsed;
          chocRibbonMat.uniforms.uOpacity.value = 0.42;
          chocRibbonMesh.position.set(0.2, -0.35, -1.6);
          chocRibbonMesh.rotation.set(0.1, elapsed * 0.1 + smoothPointer.x * 0.12, 0.08);
          chocRibbonMesh.scale.set(0.95, 0.82, 0.95);
        }

        giftingRibbonGroup.visible = Boolean(preset.showGiftingRibbons);
        if (preset.showGiftingRibbons) {
          giftMatA.uniforms.uTime.value = elapsed;
          giftMatB.uniforms.uTime.value = elapsed * 0.9 + 1.4;
          giftMatA.uniforms.uOpacity.value = mode === 'gifting' ? 0.86 : 0.46;
          giftMatB.uniforms.uOpacity.value = mode === 'gifting' ? 0.8 : 0.4;
          giftingRibbonGroup.rotation.set(
            Math.sin(elapsed * 0.32) * 0.16 + smoothPointer.y * 0.12,
            elapsed * 0.22 + smoothPointer.x * 0.16,
            0.12
          );
          giftingRibbonGroup.scale.setScalar(mode === 'gifting' ? 1.05 : 0.92);
        }

        keepsakeTin.group.scale.setScalar(0.76);
        keepsakeTin.group.position.set(2.85, -1.15 + Math.sin(elapsed * 0.72) * 0.1, -1.4);
        keepsakeTin.group.rotation.set(0.7, elapsed * 0.22 + smoothPointer.x * 0.14, -0.15);

        mainDessertMat.uniforms.uMapA.value = loadedTextures[0] || fallbackTex;
        mainDessertMat.uniforms.uMapB.value = loadedTextures[1] || fallbackTex;
        mainDessertMat.uniforms.uTransition.value = Math.sin(elapsed * 0.28) * 0.5 + 0.5;
        mainDessertMat.uniforms.uTime.value = elapsed;
        mainDessertMat.uniforms.uZoom.value = 0;
        mainDessertMat.uniforms.uOpacity.value = 0.24;
        mainPlane.position.set(2.55, 0.75 + Math.sin(elapsed * 0.5) * 0.09, -1.8);
        mainPlane.rotation.set(0.03, -0.24, 0.04);

        leftDessertMat.uniforms.uMapA.value = loadedTextures[2] || fallbackTex;
        leftDessertMat.uniforms.uMapB.value = loadedTextures[0] || fallbackTex;
        leftDessertMat.uniforms.uTransition.value = 0;
        leftDessertMat.uniforms.uTime.value = elapsed + 1.2;
        leftDessertMat.uniforms.uOpacity.value = 0.18;
        leftPlane.position.set(-2.7, -0.85 + Math.cos(elapsed * 0.45) * 0.08, -2.0);
        leftPlane.rotation.set(-0.03, 0.22, -0.05);

        rightDessertMat.uniforms.uOpacity.value = 0;
        orbitBackMat.uniforms.uOpacity.value = 0;
      }

      // 8. Experience 04 — The Ingredient Storm (velocity & pointer reactive choreographed orbits)
      const stormBoost =
        (isJourney ? snapshot.stormIntensity : 0.35) + Math.min(1.1, Math.abs(scrollVel) * 0.18);

      for (let i = 0; i < hazelnutCount; i++) {
        const meta = particleMeta[i];
        const a = meta.angle + elapsed * meta.speed * (0.28 + stormBoost * 0.22);
        const rad = meta.radius + Math.sin(elapsed * 0.6 + i) * 0.16 * stormBoost;
        _dummy.position.set(
          Math.cos(a) * rad + smoothPointer.x * 0.22,
          meta.yBase + Math.sin(elapsed * meta.speed + i) * 0.22,
          meta.zBase + Math.sin(a) * 0.68
        );
        _dummy.rotation.set(elapsed * meta.speed, a, elapsed * 0.24);
        _dummy.scale.setScalar(meta.scale);
        _dummy.updateMatrix();
        hazelnutInstanced.setMatrixAt(i, _dummy.matrix);
      }
      hazelnutInstanced.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < chunkCount; i++) {
        const meta = particleMeta[(i + 9) % particleMeta.length];
        const a = -meta.angle + elapsed * meta.speed * (0.32 + stormBoost * 0.26);
        _dummy.position.set(
          Math.cos(a) * (meta.radius + 0.32) + smoothPointer.x * 0.18,
          meta.yBase * 1.05 + Math.cos(elapsed * meta.speed + i) * 0.26,
          meta.zBase + 0.25 + Math.sin(a * 1.5) * 0.55
        );
        _dummy.rotation.set(elapsed * 0.55 + i, elapsed * 0.42, a);
        _dummy.scale.setScalar(meta.scale * (0.85 + stormBoost * 0.15));
        _dummy.updateMatrix();
        chunkInstanced.setMatrixAt(i, _dummy.matrix);
      }
      chunkInstanced.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < waferCount; i++) {
        const meta = particleMeta[(i + 4) % particleMeta.length];
        const a = meta.angle * 1.2 - elapsed * meta.speed * (0.26 + stormBoost * 0.2);
        _dummy.position.set(
          Math.cos(a) * (meta.radius + 0.55) - smoothPointer.x * 0.16,
          meta.yBase * 0.85 + Math.sin(elapsed * meta.speed * 1.1 + i) * 0.24,
          meta.zBase - 0.3
        );
        _dummy.rotation.set(elapsed * 0.45 + i, elapsed * 0.36, a);
        _dummy.scale.setScalar(meta.scale * 0.9);
        _dummy.updateMatrix();
        waferInstanced.setMatrixAt(i, _dummy.matrix);
      }
      waferInstanced.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (!reducedMotion && !isPageHidden) {
        cancelScheduled = scheduleNextDraw(renderer, caps.isSoftwareGl, renderFrame);
      }
    };

    const onVisibilityChange = () => {
      isPageHidden = document.hidden;
      if (isPageHidden) {
        cancelScheduled();
      } else if (!disposed && !reducedMotion) {
        lastFrameTime = performance.now();
        renderFrame();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    renderFrame();

    return () => {
      disposed = true;
      cancelScheduled();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      atmosphereGeo.dispose();
      atmosphereMat.dispose();
      chocRibbonGeo.dispose();
      chocRibbonMat.dispose();
      swirlStrandsGeo.forEach((g) => g.dispose());
      swirlTunnelMat.dispose();
      giftGeoA.dispose();
      giftGeoB.dispose();
      giftMatA.dispose();
      giftMatB.dispose();
      keepsakeTin.dispose();
      hazelnutGeo.dispose();
      hazelnutMat.dispose();
      chunkGeo.dispose();
      chunkMat.dispose();
      waferGeo.dispose();
      waferMat.dispose();
      planeGeoMain.dispose();
      planeGeoSide.dispose();
      planeGeoOrbit.dispose();
      mainDessertMat.dispose();
      leftDessertMat.dispose();
      rightDessertMat.dispose();
      orbitBackMat.dispose();
      ownedTextures.forEach((tex) => tex.dispose());
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, worldStateRef, scrollVelocityRef, orbitOffsetRef]);

  if (fallbackActive) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none bg-gradient-to-br from-[#F4DADB] via-[#FFF8F0] to-[#E9D6C8] ${className}`}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="ariva-webgl-canvas-host"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    />
  );
}
