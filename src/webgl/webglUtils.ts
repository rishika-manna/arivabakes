import * as THREE from 'three';

const SOFTWARE_GL_REGEX = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i;

export interface WebGLCapabilitiesInfo {
  supported: boolean;
  isSoftwareGl: boolean;
  rendererName: string;
}

export function detectWebGLCapabilities(): WebGLCapabilitiesInfo {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false, rendererName: 'ssr' };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      canvas.getContext('webgl', { powerPreference: 'high-performance' });

    if (!gl) {
      return { supported: false, isSoftwareGl: false, rendererName: 'unavailable' };
    }

    let rendererName = String(gl.getParameter(gl.RENDERER) || '');
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const unmasked = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      if (unmasked) {
        rendererName = String(unmasked);
      }
    }

    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) {
      loseExt.loseContext();
    }

    return {
      supported: true,
      isSoftwareGl: SOFTWARE_GL_REGEX.test(rendererName),
      rendererName,
    };
  } catch {
    return { supported: false, isSoftwareGl: false, rendererName: 'error' };
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Software-WebGL-safe frame pacing helper: uses WebGL2 fenceSync + timeout fallback
 * on software renderers so headless Chromium stays responsive without frame stalls.
 */
export function scheduleNextDraw(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  tick: () => void
): () => void {
  let cancelled = false;
  let rafId = 0;
  let timerId = 0;

  if (!isSoftwareGl) {
    rafId = window.requestAnimationFrame(() => {
      if (!cancelled) tick();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }

  const gl = renderer.getContext();
  if ('fenceSync' in gl && typeof gl.fenceSync === 'function') {
    const sync = (gl as WebGL2RenderingContext).fenceSync(
      (gl as WebGL2RenderingContext).SYNC_GPU_COMMANDS_COMPLETE,
      0
    );
    if (sync) {
      const start = performance.now();
      const poll = () => {
        if (cancelled) {
          (gl as WebGL2RenderingContext).deleteSync(sync);
          return;
        }
        const status = (gl as WebGL2RenderingContext).clientWaitSync(sync, 0, 0);
        const done =
          status === (gl as WebGL2RenderingContext).ALREADY_SIGNALED ||
          status === (gl as WebGL2RenderingContext).CONDITION_SATISFIED ||
          performance.now() - start > 85;
        if (done) {
          (gl as WebGL2RenderingContext).deleteSync(sync);
          timerId = window.setTimeout(() => {
            if (!cancelled) tick();
          }, 95);
        } else {
          timerId = window.setTimeout(poll, 20);
        }
      };
      timerId = window.setTimeout(poll, 32);
      return () => {
        cancelled = true;
        window.clearTimeout(timerId);
      };
    }
  }

  timerId = window.setTimeout(() => {
    if (!cancelled) tick();
  }, 110);

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
  };
}

export function createFallbackTexture(hex = '#F4DADB'): THREE.DataTexture {
  const color = new THREE.Color(hex);
  const data = new Uint8Array([
    Math.round(color.r * 255),
    Math.round(color.g * 255),
    Math.round(color.b * 255),
    255,
  ]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
