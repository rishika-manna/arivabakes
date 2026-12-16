import test from 'node:test';
import assert from 'node:assert/strict';
import { bellWeight, clamp01, computeWorldState, sampleSplineVec3 } from './worldTimeline';

test('clamp01 bounds values cleanly', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('stage weights crossfade smoothly at boundaries and isolate cleanly on plateaus', () => {
  const s12 = computeWorldState(0.165);
  assert.ok(s12.weights.stage1 > 0 && s12.weights.stage2 > 0, 'Stage 1 & 2 should crossfade cleanly');

  const s23 = computeWorldState(0.345);
  assert.ok(s23.weights.stage2 > 0 && s23.weights.stage3 > 0, 'Stage 2 & 3 should crossfade cleanly');

  const s34 = computeWorldState(0.525);
  assert.ok(s34.weights.stage3 > 0 && s34.weights.stage4 > 0, 'Stage 3 & 4 should crossfade cleanly');

  const s45 = computeWorldState(0.715);
  assert.ok(s45.weights.stage4 > 0 && s45.weights.stage5 > 0, 'Stage 4 & 5 should crossfade cleanly');

  const s56 = computeWorldState(0.885);
  assert.ok(s56.weights.stage5 > 0 && s56.weights.stage6 > 0, 'Stage 5 & 6 should crossfade cleanly');

  // On each stage plateau, only that chapter is active so typography never collides
  const stage3Plateau = computeWorldState(0.43);
  assert.equal(stage3Plateau.weights.stage3, 1);
  assert.equal(stage3Plateau.weights.stage4, 0);

  const stage4Plateau = computeWorldState(0.62);
  assert.equal(stage4Plateau.weights.stage4, 1);
  assert.equal(stage4Plateau.weights.stage3, 0);
});

test('environment luminance transitions from light blush to dark cocoa and back to light cream', () => {
  const start = computeWorldState(0);
  const cocoa = computeWorldState(0.5);
  const end = computeWorldState(1);

  assert.equal(start.colors.isDarkBackground, false);
  assert.equal(cocoa.colors.isDarkBackground, true);
  assert.equal(end.colors.isDarkBackground, false);
});

test('cinematic overdrive experiences activate at expected scroll windows with smooth camera spline', () => {
  const tunnel = computeWorldState(0.25);
  const closeup = computeWorldState(0.46);
  const orbit = computeWorldState(0.63);
  const gifting = computeWorldState(0.81);

  assert.ok(tunnel.swirlTunnelWeight > 0.85, 'Cream swirl tunnel should peak in Stage 2');
  assert.ok(tunnel.camera.fov > 48, 'FOV should widen when flying through Cream Swirl Tunnel');
  assert.ok(closeup.closeupZoom > 0.85, 'Close-up dessert landscape should peak in Stage 3');
  assert.ok(closeup.collisionMix > 0.5, 'Scene collision should engage during chocolate immersion');
  assert.ok(orbit.orbitWeight > 0.85, 'Dessert orbit should peak in Stage 4');
  assert.ok(gifting.giftingRibbonWeight > 0.85, 'Infinite gifting ribbons should peak in Stage 5');

  const mid = sampleSplineVec3(
    [
      [0, 0, 6],
      [1, 1, 3],
      [0, 0, 6],
    ],
    0.5
  );
  assert.ok(Math.abs(mid[0] - 1) < 0.001 && Math.abs(mid[2] - 3) < 0.001);
});

test('bellWeight returns 0 outside range and 1 on plateau', () => {
  assert.equal(bellWeight(0.05, 0.1, 0.2, 0.4, 0.5), 0);
  assert.equal(bellWeight(0.3, 0.1, 0.2, 0.4, 0.5), 1);
  assert.equal(bellWeight(0.6, 0.1, 0.2, 0.4, 0.5), 0);
});
