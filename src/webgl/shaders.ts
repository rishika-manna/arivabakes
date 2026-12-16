import * as THREE from 'three';

const NOISE_GLSL = /* glsl */ `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * vnoise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}
`;

export function createAtmosphereShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorPrimary: { value: new THREE.Color('#F4DADB') },
      uColorSecondary: { value: new THREE.Color('#F9EEEE') },
      uColorAccent: { value: new THREE.Color('#6E2938') },
      uLiquidIntensity: { value: 0.45 },
      uCollisionMix: { value: 0 },
      uVelocity: { value: 0 },
      uResolution: { value: new THREE.Vector2(1440, 900) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;

      uniform float uTime;
      uniform float uProgress;
      uniform vec2 uPointer;
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      uniform vec3 uColorAccent;
      uniform float uLiquidIntensity;
      uniform float uCollisionMix;
      uniform float uVelocity;
      uniform vec2 uResolution;

      ${NOISE_GLSL}

      void main() {
        vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        vec2 uv = (vUv - 0.5) * aspect + 0.5;

        // Pointer-reactive + scroll-velocity fluid coordinate warp
        vec2 pointerPull = uPointer * 0.16;
        float velBoost = clamp(abs(uVelocity) * 0.25, 0.0, 0.8);
        float t = uTime * 0.22 + uProgress * 2.8;

        vec2 q = vec2(
          fbm(uv * 2.3 + vec2(t * 0.48, -t * 0.34) + pointerPull),
          fbm(uv * 2.3 + vec2(-t * 0.36, t * 0.44) + vec2(5.2, 1.3))
        );

        float swirl = fbm(uv * 3.2 + q * (1.85 + uLiquidIntensity * 1.45 + velBoost) + vec2(0.0, t * 0.28));
        float ribbon = smoothstep(0.26, 0.78, swirl);

        // Cream and melted chocolate vein highlights
        float vein = smoothstep(0.45, 0.54, 0.52 - abs(swirl - 0.52));

        vec3 baseGrad = mix(uColorPrimary, uColorSecondary, clamp(vUv.y * 0.65 + swirl * 0.48, 0.0, 1.0));
        vec3 fluidMix = mix(baseGrad, uColorSecondary * 1.04, ribbon * 0.62);
        fluidMix = mix(fluidMix, uColorAccent, vein * 0.18 * uLiquidIntensity);

        // Experience 10 — Scene Collision: blush rose & molten cocoa bands intersecting organically
        if (uCollisionMix > 0.01) {
          float waveFront = sin(uv.x * 4.5 + swirl * 4.2 - uTime * 0.9) * 0.5 + 0.5;
          float chocPool = smoothstep(0.32, 0.68, waveFront);
          vec3 moltenCocoa = vec3(0.21, 0.12, 0.105);
          vec3 warmCream = vec3(0.99, 0.95, 0.91);
          vec3 blushSilk = vec3(0.957, 0.855, 0.859);
          vec3 collideBand = mix(moltenCocoa, blushSilk, chocPool * 0.55);
          float creamVein = smoothstep(0.42, 0.5, 0.5 - abs(waveFront - 0.5));
          collideBand = mix(collideBand, warmCream, creamVein * 0.55);
          fluidMix = mix(fluidMix, collideBand, uCollisionMix * 0.65);
        }

        // Soft radial studio vignette
        float dist = length(vUv - 0.5);
        fluidMix *= 1.0 - smoothstep(0.35, 0.98, dist) * 0.14;

        gl_FragColor = vec4(fluidMix, 1.0);
      }
    `,
  });
}

/**
 * Experience 01 — The Chocolate Ribbon: glossy molten couverture with undulating flow & moving specular sheen.
 */
export function createChocolateRibbonMaterial(
  baseHex = '#3B211C',
  highlightHex = '#8C5949'
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.95 },
      uBaseColor: { value: new THREE.Color(baseHex) },
      uHighlightColor: { value: new THREE.Color(highlightHex) },
      uSheenColor: { value: new THREE.Color('#F4DADB') },
      uFlowSpeed: { value: 0.75 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      uniform float uTime;
      uniform float uFlowSpeed;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin(uv.x * 16.0 - uTime * (1.8 * uFlowSpeed)) * 0.055;
        pos += normal * wave;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uBaseColor;
      uniform vec3 uHighlightColor;
      uniform vec3 uSheenColor;
      uniform float uFlowSpeed;

      ${NOISE_GLSL}

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        vec3 L = normalize(vec3(0.5, 0.8, 0.75));
        vec3 H = normalize(L + V);

        float diff = max(dot(N, L), 0.0);
        float spec = pow(max(dot(N, H), 0.0), 42.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

        float flow = fbm(vec2(vUv.x * 6.5 - uTime * 0.5 * uFlowSpeed, vUv.y * 3.0));
        vec3 col = mix(uBaseColor, uHighlightColor, diff * 0.65 + flow * 0.35);
        col += uSheenColor * (spec * 0.65 + fresnel * 0.32);

        // Soft feathered ribbon ends
        float edgeFade = smoothstep(0.0, 0.07, vUv.x) * (1.0 - smoothstep(0.93, 1.0, vUv.x));
        gl_FragColor = vec4(col, edgeFade * uOpacity);
      }
    `,
  });
}

/**
 * Experience 02 — The Cream Swirl Tunnel: marbled cream, blush, and caramel spiral shader.
 */
export function createCreamSwirlMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uCreamColor: { value: new THREE.Color('#FFF8F0') },
      uBlushColor: { value: new THREE.Color('#F4DADB') },
      uCaramelColor: { value: new THREE.Color('#C49576') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      uniform float uTime;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float pulse = sin(uv.x * 12.0 - uTime * 1.4) * 0.04;
        pos += normal * pulse;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      varying vec3 vNormal;

      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uCreamColor;
      uniform vec3 uBlushColor;
      uniform vec3 uCaramelColor;

      ${NOISE_GLSL}

      void main() {
        if (uOpacity <= 0.01) discard;
        float marble = fbm(vec2(vUv.x * 8.0 - uTime * 0.45, vUv.y * 5.0 + uTime * 0.2));
        float stripe = sin((vUv.y * 10.0 + marble * 3.2 - uTime * 0.8)) * 0.5 + 0.5;
        vec3 col = mix(uCreamColor, uBlushColor, smoothstep(0.2, 0.8, stripe));
        col = mix(col, uCaramelColor, smoothstep(0.68, 0.92, marble) * 0.48);
        float light = 0.72 + 0.28 * max(dot(normalize(vNormal), normalize(vec3(0.3, 0.6, 0.8))), 0.0);
        gl_FragColor = vec4(col * light, uOpacity * 0.88);
      }
    `,
  });
}

export function createLiquidDessertMaterial(initialTexture: THREE.Texture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uMapA: { value: initialTexture },
      uMapB: { value: initialTexture },
      uTransition: { value: 0 },
      uOpacity: { value: 1 },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uZoom: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uMeltColor: { value: new THREE.Color('#684239') },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vWave;
      uniform float uTime;
      uniform float uTransition;
      uniform float uHover;
      uniform vec2 uPointer;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float dist = length(uv - 0.5);
        float ripple = sin(dist * 10.0 - uTime * 2.2) * (0.032 + uTransition * 0.13 + uHover * 0.05);
        pos.z += ripple + sin(uv.x * 4.5 + uTime * 1.1) * 0.025;
        pos.x += uPointer.x * 0.035 * (1.0 - dist);
        pos.y += uPointer.y * 0.035 * (1.0 - dist);
        vWave = ripple;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      varying float vWave;

      uniform sampler2D uMapA;
      uniform sampler2D uMapB;
      uniform float uTransition;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uHover;
      uniform float uZoom;
      uniform vec3 uMeltColor;

      ${NOISE_GLSL}

      float roundedRectSDF(vec2 uv, vec2 size, float radius) {
        vec2 d = abs(uv - 0.5) - size + radius;
        return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - radius;
      }

      void main() {
        if (uOpacity <= 0.01) discard;

        // When zooming into Experience 05 extreme close-up landscape, open organic mask cleanly
        float edgeNoise = fbm(vUv * 5.0 + vec2(uTime * 0.24, -uTime * 0.18));
        float sizeExpand = mix(0.46, 0.62, uZoom);
        float rad = mix(0.095, 0.02, uZoom);
        float sdf = roundedRectSDF(vUv, vec2(sizeExpand), rad);
        float organicMask = 1.0 - smoothstep(-0.016, 0.024, sdf + (edgeNoise - 0.5) * 0.028);
        if (organicMask <= 0.01) discard;

        // Macro texture drift during Experience 05 close-up
        vec2 zoomedUv = (vUv - 0.5) * mix(1.0, 0.56, uZoom) + 0.5 + vec2(sin(uTime * 0.22), cos(uTime * 0.18)) * 0.035 * uZoom;

        // Shader-based liquid image-to-image distortion
        float flow = fbm(zoomedUv * 4.2 + vec2(uTime * 0.26, uTime * 0.16));
        float meltProg = smoothstep(flow * 0.65, flow * 0.65 + 0.35, uTransition);
        vec2 disp = vec2(flow - 0.5, edgeNoise - 0.5) * (0.095 * sin(uTransition * 3.14159) + uHover * 0.02);

        vec4 texA = texture2D(uMapA, clamp(zoomedUv + disp * uTransition, 0.002, 0.998));
        vec4 texB = texture2D(uMapB, clamp(zoomedUv - disp * (1.0 - uTransition), 0.002, 0.998));

        vec3 blended = mix(texA.rgb, texB.rgb, meltProg);

        // Melted chocolate rim shimmer along the FBM transition boundary
        float boundary = smoothstep(0.0, 0.18, meltProg) * (1.0 - smoothstep(0.82, 1.0, meltProg));
        blended = mix(blended, uMeltColor, boundary * 0.3);

        // Subtle studio specular highlight from wave curvature
        blended += vec3(0.065, 0.045, 0.035) * clamp(vWave * 6.0, 0.0, 1.0);

        gl_FragColor = vec4(blended, organicMask * uOpacity);
      }
    `,
  });
}

export function createRouteCurtainMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uProgress: { value: 0 }, // 0 = hidden, 0.5 = full chocolate/blush liquid coverage, 1.0 = dissolved
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#321D1A') },
      uColorB: { value: new THREE.Color('#6E2938') },
      uColorHighlight: { value: new THREE.Color('#F4DADB') },
      uResolution: { value: new THREE.Vector2(1440, 900) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;

      uniform float uProgress;
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorHighlight;
      uniform vec2 uResolution;

      ${NOISE_GLSL}

      void main() {
        if (uProgress <= 0.001 || uProgress >= 0.999) {
          discard;
        }

        vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        vec2 uv = (vUv - 0.5) * aspect + 0.5;

        float n = fbm(uv * 3.8 + vec2(uTime * 0.4, -uTime * 0.35));
        float wave = fbm(uv * 2.2 + vec2(n * 1.4, uProgress * 2.0));

        float alpha = 0.0;
        if (uProgress < 0.5) {
          float enterT = uProgress * 2.0; // 0..1
          float threshold = (1.0 - vUv.y) * 0.55 + wave * 0.45;
          alpha = 1.0 - smoothstep(enterT * 1.15 - 0.16, enterT * 1.15 + 0.04, threshold);
        } else {
          float exitT = (uProgress - 0.5) * 2.0; // 0..1
          float threshold = vUv.y * 0.55 + wave * 0.45;
          alpha = smoothstep(exitT * 1.15 - 0.04, exitT * 1.15 + 0.16, threshold);
        }

        if (alpha <= 0.01) discard;

        vec3 col = mix(uColorA, uColorB, wave);
        float edgeGlow = smoothstep(0.15, 0.65, alpha) * (1.0 - smoothstep(0.65, 0.98, alpha));
        col = mix(col, uColorHighlight, edgeGlow * 0.55);

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}
