export interface StageWeights {
  stage1: number; // Arrival & Chocolate Ribbon
  stage2: number; // Cream Swirl Tunnel Fly-Through
  stage3: number; // Scene Collision & Extreme Chocolate Close-Up
  stage4: number; // Dessert Orbit & Floating Product Stage
  stage5: number; // Infinite Gifting Ribbon
  stage6: number; // Final Arrival / Ordering
}

export interface WorldColors {
  bgPrimary: [number, number, number];
  bgSecondary: [number, number, number];
  accent: [number, number, number];
  isDarkBackground: boolean;
}

export interface CameraKeyframe {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface WorldSnapshot {
  progress: number;
  activeStageIndex: number; // 0..5
  weights: StageWeights;
  colors: WorldColors;
  camera: CameraKeyframe;
  liquidIntensity: number;
  chocolateMeltMix: number;
  ribbonExpansion: number; // Experience 01: 0..1 curl & viewport sweep
  swirlTunnelWeight: number; // Experience 02: 0..1 camera enters swirling cream vortex
  collisionMix: number; // Experience 10: 0..1 blush + chocolate world intersection
  closeupZoom: number; // Experience 05: 0..1 macro chocolate landscape zoom
  orbitWeight: number; // Experience 03 & 06: 0..1 3D product orbit / floating stage
  stormIntensity: number; // Experience 04: 0..1 choreographed ingredient storm
  giftingRibbonWeight: number; // Experience 07: 0..1 champagne-blush gifting ribbons
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Overlapping bell curve so each visual scene begins emerging
 * before the outgoing scene has completely disappeared.
 */
export function bellWeight(
  progress: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number
): number {
  if (progress <= start || progress >= end) return 0;
  if (progress < peakStart) return smoothstep(start, peakStart, progress);
  if (progress <= peakEnd) return 1;
  return 1 - smoothstep(peakEnd, end, progress);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Evaluates a smooth Catmull-Rom 3D spline across control points for organic camera flight.
 */
export function sampleSplineVec3(
  points: [number, number, number][],
  rawT: number
): [number, number, number] {
  const t = clamp01(rawT);
  const segCount = points.length - 1;
  if (segCount <= 0) return points[0] ?? [0, 0, 6];

  const scaled = t * segCount;
  const i = Math.min(segCount - 1, Math.floor(scaled));
  const u = scaled - i;

  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[Math.min(segCount, i + 1)];
  const p3 = points[Math.min(segCount, i + 2)];

  const u2 = u * u;
  const u3 = u2 * u;

  const evalAxis = (axis: 0 | 1 | 2) =>
    0.5 *
    (2 * p1[axis] +
      (-p0[axis] + p2[axis]) * u +
      (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * u2 +
      (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * u3);

  return [evalAxis(0), evalAxis(1), evalAxis(2)];
}

const CAMERA_PATH: [number, number, number][] = [
  [0.0, 0.14, 6.4], // Stage 1: Arrival blush world + floating tin + ribbon
  [0.75, 0.24, 4.2], // Stage 2: Approaching & entering Cream Swirl Tunnel
  [-0.55, -0.06, 2.95], // Stage 3: Emerging from swirl into Chocolate Collision & Close-Up
  [0.25, 0.16, 5.75], // Stage 4: Pulling back into 3D Dessert Orbit & Stage
  [-0.5, 0.24, 5.05], // Stage 5: Sweeping through Infinite Gifting Ribbons
  [0.0, 0.08, 6.5], // Stage 6: Calm luminous cream final arrival
];

const CAMERA_TARGET_PATH: [number, number, number][] = [
  [0.12, 0.0, 0.0],
  [0.0, 0.04, -1.6],
  [-0.1, -0.02, -0.5],
  [0.0, 0.0, 0.0],
  [0.05, 0.05, -0.3],
  [0.0, 0.0, 0.0],
];

// Normalized linear RGB palette stops
const PALETTE = {
  blush: [0.957, 0.855, 0.859] as [number, number, number], // #F4DADB
  rose: [0.976, 0.933, 0.933] as [number, number, number], // #F9EEEE
  cream: [1.0, 0.973, 0.941] as [number, number, number], // #FFF8F0
  champagne: [0.914, 0.839, 0.784] as [number, number, number], // #E9D6C8
  milkChoc: [0.408, 0.259, 0.224] as [number, number, number], // #684239
  darkCocoa: [0.196, 0.114, 0.102] as [number, number, number], // #321D1A
  burgundy: [0.431, 0.161, 0.22] as [number, number, number], // #6E2938
};

export function computeWorldState(rawProgress: number): WorldSnapshot {
  const p = clamp01(rawProgress);

  // Crisp non-clashing DOM stage windows paired with continuous overlapping 3D WebGL transitions
  const weights: StageWeights = {
    stage1: p <= 0.13 ? 1 : 1 - smoothstep(0.13, 0.18, p),
    stage2: bellWeight(p, 0.15, 0.2, 0.31, 0.36),
    stage3: bellWeight(p, 0.33, 0.38, 0.49, 0.54),
    stage4: bellWeight(p, 0.51, 0.56, 0.68, 0.73),
    stage5: bellWeight(p, 0.7, 0.75, 0.85, 0.9),
    stage6: p >= 0.92 ? 1 : smoothstep(0.87, 0.92, p),
  };

  // Continuous environment color evolution:
  // Blush -> Cream -> Milk Chocolate -> Dark Cocoa -> Blush & Champagne -> Luminous Cream
  let bgPrimary = PALETTE.blush;
  let bgSecondary = PALETTE.rose;
  let accent = PALETTE.burgundy;

  if (p < 0.22) {
    const t = smoothstep(0.04, 0.22, p);
    bgPrimary = lerpVec3(PALETTE.blush, PALETTE.cream, t);
    bgSecondary = lerpVec3(PALETTE.rose, PALETTE.champagne, t);
    accent = PALETTE.burgundy;
  } else if (p < 0.41) {
    const t = smoothstep(0.22, 0.41, p);
    bgPrimary = lerpVec3(PALETTE.cream, PALETTE.milkChoc, t);
    bgSecondary = lerpVec3(PALETTE.champagne, PALETTE.darkCocoa, t);
    accent = lerpVec3(PALETTE.burgundy, PALETTE.blush, t);
  } else if (p < 0.57) {
    const t = smoothstep(0.41, 0.57, p);
    bgPrimary = lerpVec3(PALETTE.milkChoc, PALETTE.darkCocoa, t);
    bgSecondary = lerpVec3(PALETTE.darkCocoa, PALETTE.burgundy, t * 0.55);
    accent = PALETTE.blush;
  } else if (p < 0.77) {
    const t = smoothstep(0.57, 0.77, p);
    bgPrimary = lerpVec3(PALETTE.darkCocoa, PALETTE.blush, t);
    bgSecondary = lerpVec3(PALETTE.milkChoc, PALETTE.champagne, t);
    accent = lerpVec3(PALETTE.blush, PALETTE.burgundy, t);
  } else {
    const t = smoothstep(0.77, 0.96, p);
    bgPrimary = lerpVec3(PALETTE.blush, PALETTE.cream, t);
    bgSecondary = lerpVec3(PALETTE.champagne, PALETTE.rose, t);
    accent = PALETTE.burgundy;
  }

  // Curved spline camera flight + dynamic focal length (FOV)
  const position = sampleSplineVec3(CAMERA_PATH, p);
  const target = sampleSplineVec3(CAMERA_TARGET_PATH, p);

  const swirlTunnelWeight = bellWeight(p, 0.12, 0.22, 0.31, 0.42);
  const collisionMix = bellWeight(p, 0.25, 0.35, 0.43, 0.54);
  const closeupZoom = bellWeight(p, 0.33, 0.43, 0.51, 0.6);
  const orbitWeight = bellWeight(p, 0.48, 0.57, 0.69, 0.8);
  const giftingRibbonWeight = bellWeight(p, 0.66, 0.76, 0.86, 0.96);

  // Chocolate Ribbon curls gently at Arrival, expands dramatically during transitions
  const ribbonExpansion = clamp01(
    0.28 +
      bellWeight(p, 0.08, 0.16, 0.21, 0.31) * 0.72 +
      bellWeight(p, 0.48, 0.54, 0.58, 0.66) * 0.55
  );

  // Choreographed ingredient storm surges during scene collisions & orbit transitions
  const stormIntensity = clamp01(
    0.25 + collisionMix * 0.75 + bellWeight(p, 0.5, 0.58, 0.64, 0.74) * 0.55
  );

  // Dynamic FOV widens slightly inside the Cream Swirl Tunnel and tightens on Close-Up
  const fov = clamp01(swirlTunnelWeight) * 10 - clamp01(closeupZoom) * 6 + 42;

  const stageValues = [
    weights.stage1,
    weights.stage2,
    weights.stage3,
    weights.stage4,
    weights.stage5,
    weights.stage6,
  ];
  let activeStageIndex = 0;
  let bestWeight = -1;
  for (let i = 0; i < stageValues.length; i++) {
    if (stageValues[i] > bestWeight) {
      bestWeight = stageValues[i];
      activeStageIndex = i;
    }
  }

  const luminance = 0.2126 * bgPrimary[0] + 0.7152 * bgPrimary[1] + 0.0722 * bgPrimary[2];
  const isDarkBackground = luminance < 0.36;

  const transitionPulse = Math.sin(p * Math.PI * 5) * 0.5 + 0.5;
  const liquidIntensity = 0.38 + 0.45 * transitionPulse + collisionMix * 0.25;

  return {
    progress: p,
    activeStageIndex,
    weights,
    colors: {
      bgPrimary,
      bgSecondary,
      accent,
      isDarkBackground,
    },
    camera: {
      position,
      target,
      fov,
    },
    liquidIntensity,
    chocolateMeltMix: clamp01(p * 4),
    ribbonExpansion,
    swirlTunnelWeight,
    collisionMix,
    closeupZoom,
    orbitWeight,
    stormIntensity,
    giftingRibbonWeight,
  };
}
