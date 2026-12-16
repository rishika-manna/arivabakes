import * as THREE from 'three';

/**
 * Builds a flat-twisted 3D ribbon BufferGeometry along a 3D CatmullRomCurve3
 * so Experience 01 (The Chocolate Ribbon) and Experience 07 (The Infinite Gifting Ribbon)
 * read as supple curling silk/couverture sheets rather than cylindrical pipes.
 */
export function createRibbonGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments = 96,
  halfWidth = 0.24,
  twistTurns = 1.35
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const sideDir = new THREE.Vector3();
  const faceNormal = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, pt);

    // Taper width organically toward ends and thicken smoothly along middle belly
    const widthEnvelope = Math.sin(u * Math.PI) * 0.72 + 0.28;
    const w = halfWidth * widthEnvelope;

    const twist = u * Math.PI * 2 * twistTurns;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    const N = frames.normals[i];
    const B = frames.binormals[i];

    sideDir.set(
      N.x * cosT + B.x * sinT,
      N.y * cosT + B.y * sinT,
      N.z * cosT + B.z * sinT
    );

    faceNormal.set(
      -N.x * sinT + B.x * cosT,
      -N.y * sinT + B.y * cosT,
      -N.z * sinT + B.z * cosT
    ).normalize();

    // Left edge vertex
    positions.push(pt.x - sideDir.x * w, pt.y - sideDir.y * w, pt.z - sideDir.z * w);
    normals.push(faceNormal.x, faceNormal.y, faceNormal.z);
    uvs.push(u, 0);

    // Right edge vertex
    positions.push(pt.x + sideDir.x * w, pt.y + sideDir.y * w, pt.z + sideDir.z * w);
    normals.push(faceNormal.x, faceNormal.y, faceNormal.z);
    uvs.push(u, 1);

    if (i < tubularSegments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Experience 01 — The Chocolate Ribbon: sweeping S-curve weaving behind and in front of hero desserts.
 */
export function createChocolateRibbonGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.2, -1.6, -1.8),
    new THREE.Vector3(-2.6, 1.35, 0.95),
    new THREE.Vector3(-0.35, -0.75, 1.35),
    new THREE.Vector3(1.85, 1.25, -0.65),
    new THREE.Vector3(3.85, -0.55, 0.85),
    new THREE.Vector3(5.6, 1.5, -1.2),
  ]);
  return createRibbonGeometry(curve, 110, 0.34, 1.8);
}

/**
 * Experience 07 — The Infinite Gifting Ribbon: twin figure-eight silk ribbons framing gifting compositions.
 */
export function createGiftingRibbonPair(): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const ptsA: THREE.Vector3[] = [];
  const ptsB: THREE.Vector3[] = [];
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    ptsA.push(
      new THREE.Vector3(
        Math.sin(t) * 3.3,
        Math.sin(t * 2) * 1.15,
        Math.cos(t) * 1.25 - 0.55
      )
    );
    ptsB.push(
      new THREE.Vector3(
        Math.cos(t) * 2.85,
        Math.cos(t * 2) * 1.35,
        Math.sin(t) * 1.45 - 0.85
      )
    );
  }
  const curveA = new THREE.CatmullRomCurve3(ptsA, true);
  const curveB = new THREE.CatmullRomCurve3(ptsB, true);
  return [
    createRibbonGeometry(curveA, 110, 0.17, 2.0),
    createRibbonGeometry(curveB, 110, 0.14, -2.0),
  ];
}

/**
 * Experience 02 — The Cream Swirl Tunnel: sculpted 3-strand helical cream vortex that opens around Z
 * so the camera glides straight through the swirling center.
 */
export function createCreamSwirlTunnelGeometry(): THREE.BufferGeometry[] {
  const strands: THREE.BufferGeometry[] = [];
  const strandCount = 3;

  for (let s = 0; s < strandCount; s++) {
    const baseAngle = (s / strandCount) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    const samples = 48;
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const angle = baseAngle + u * Math.PI * 4.2;
      const radius = 1.65 + Math.sin(u * Math.PI) * 0.85;
      const z = 3.2 - u * 8.4;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    strands.push(createRibbonGeometry(curve, 96, 0.42, 2.2));
  }

  return strands;
}

/**
 * Composite 7-part luxury Ariva keepsake dessert tin (multi-scale silhouette, varied roughness/metalness).
 */
export function createKeepsakeTinGroup(isSoftwareGl: boolean): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#684239'),
    metalness: 0.22,
    roughness: 0.44,
  });
  const rimGoldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E3C7A8'),
    metalness: 0.84,
    roughness: 0.19,
  });
  const blushBandMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F4DADB'),
    metalness: 0.14,
    roughness: 0.56,
  });
  const chocolateMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2E1814'),
        roughness: 0.16,
        metalness: 0.14,
      })
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#2E1814'),
        roughness: 0.12,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });
  const creamRosetteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FFF6EC'),
    roughness: 0.52,
    metalness: 0.04,
  });
  const hazelnutAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#82503B'),
    roughness: 0.32,
    metalness: 0.12,
  });

  materials.push(bodyMat, rimGoldMat, blushBandMat, chocolateMat, creamRosetteMat, hazelnutAccentMat);

  // 1. Primary cylindrical tin body
  const bodyGeo = new THREE.CylinderGeometry(1.16, 1.12, 0.46, 40);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(bodyMesh);
  geometries.push(bodyGeo);

  // 2. Signature blush wrap band around tin waist
  const bandGeo = new THREE.CylinderGeometry(1.166, 1.148, 0.16, 40, 1, true);
  const bandMesh = new THREE.Mesh(bandGeo, blushBandMat);
  bandMesh.position.y = -0.02;
  group.add(bandMesh);
  geometries.push(bandGeo);

  // 3. Brushed champagne-gold upper rim torus
  const rimTopGeo = new THREE.TorusGeometry(1.16, 0.044, 14, 48);
  const rimTop = new THREE.Mesh(rimTopGeo, rimGoldMat);
  rimTop.rotation.x = Math.PI / 2;
  rimTop.position.y = 0.23;
  group.add(rimTop);
  geometries.push(rimTopGeo);

  // 4. Lower champagne base ring
  const rimBotGeo = new THREE.TorusGeometry(1.12, 0.03, 12, 48);
  const rimBot = new THREE.Mesh(rimBotGeo, rimGoldMat);
  rimBot.rotation.x = Math.PI / 2;
  rimBot.position.y = -0.22;
  group.add(rimBot);
  geometries.push(rimBotGeo);

  // 5. Glossy dark chocolate ganache meniscus inside rim
  const ganacheGeo = new THREE.CircleGeometry(1.12, 40);
  const ganache = new THREE.Mesh(ganacheGeo, chocolateMat);
  ganache.rotation.x = -Math.PI / 2;
  ganache.position.y = 0.228;
  group.add(ganache);
  geometries.push(ganacheGeo);

  // 6. Sculpted cream swirl ring on top of ganache
  const swirlGeo = new THREE.TorusKnotGeometry(0.46, 0.075, 48, 10, 2, 3);
  const swirlMesh = new THREE.Mesh(swirlGeo, creamRosetteMat);
  swirlMesh.rotation.x = Math.PI / 2;
  swirlMesh.scale.set(1.15, 1.15, 0.32);
  swirlMesh.position.y = 0.265;
  group.add(swirlMesh);
  geometries.push(swirlGeo);

  // 7. Crown hazelnut praline sphere at center
  const crownGeo = new THREE.SphereGeometry(0.16, 18, 18);
  const crownMesh = new THREE.Mesh(crownGeo, hazelnutAccentMat);
  crownMesh.position.y = 0.34;
  group.add(crownMesh);
  geometries.push(crownGeo);

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
