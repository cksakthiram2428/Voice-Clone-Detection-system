import * as THREE from 'three';

/**
 * Smooth Gaussian surface feature helper wrapping angular coordinate u on [-PI, PI].
 */
function gauss2(
  u: number,
  v: number,
  u0: number,
  v0: number,
  su: number,
  sv: number
): number {
  let du = u - u0;
  while (du > Math.PI) du -= Math.PI * 2;
  while (du < -Math.PI) du += Math.PI * 2;
  const dv = v - v0;
  return Math.exp(-0.5 * ((du * du) / (su * su) + (dv * dv) / (sv * sv)));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Refined, anatomically poised 3D human head + neck silhouette.
 * u in [-PI, PI] (u = 0 faces +Z anterior profile), v in [0, 1] (collar base -> crown).
 * Improvements over earlier pass: natural backward neck tilt, stronger flat mandibular
 * jawline, balanced forehead-to-nose slope, and graceful tapered collarbone edge.
 */
export function sampleHeadSurface(
  u: number,
  v: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const absU = Math.abs(u);
  const cosU = Math.cos(u);
  const sinU = Math.sin(u);

  const y = -1.52 + v * 3.06;

  // Transition between neck column and cranium/jaw
  const frontMask = cosU * 0.5 + 0.5;
  const backMask = 1 - frontMask;
  const headBlend = smoothstep(0.25, 0.39, v);

  // Anatomically realistic slightly backward-slanted neck column
  const collarFlare = smoothstep(0.14, 0.0, v) * 0.24;
  const neckRx = 0.36 + collarFlare * 1.12;
  const neckRz = 0.35 + collarFlare * 0.72;
  const neckZOffset = -0.22 - (0.28 - Math.min(0.28, v)) * 0.22;

  // Head envelope over [0.27, 1.0]
  const t = Math.max(0, Math.min(1, (v - 0.27) / 0.73));
  const crownCurve = Math.sqrt(
    Math.max(0.0005, 1 - Math.pow(Math.max(0, (t - 0.51) / 0.49), 2.08))
  );
  const jawCurve = Math.pow(smoothstep(0.0, 0.31, t), 0.54);
  const env = crownCurve * jawCurve;

  // Balanced lateral parietal width (sleeker, sculptural proportions)
  const headRx = Math.max(0.015, (0.76 + 0.05 * Math.sin(t * Math.PI)) * env);

  // Deeper anterior-posterior cranium with natural occipital fullness
  const headRz = Math.max(
    0.015,
    (0.95 + 0.08 * backMask * smoothstep(0.32, 0.72, t)) * env
  );
  const headZOffset = -0.05 - 0.1 * backMask * smoothstep(0.25, 0.72, t);

  // Interpolate neck to head
  let rx = neckRx * (1 - headBlend) + headRx * headBlend;
  let rz = neckRz * (1 - headBlend) + headRz * headBlend;
  const zOffset = neckZOffset * (1 - headBlend) + headZOffset * headBlend;

  // Crisp front-jaw taper (prevents ballooning beneath cheekbones)
  const jawTaper = smoothstep(0.26, 0.44, v) * smoothstep(0.62, 0.3, v);
  rx *= 1 - 0.16 * jawTaper * Math.pow(Math.max(0, cosU), 1.8);

  let radial = 0;
  let zSculpt = 0;

  // Forehead plane & brow ridge
  radial += 0.048 * gauss2(u, v, 0, 0.705, 0.52, 0.038);
  radial += 0.022 * gauss2(u, v, 0, 0.8, 0.6, 0.075);

  // Orbital sockets (eyes)
  radial -= 0.078 * gauss2(u, v, 0.32, 0.642, 0.15, 0.038);
  radial -= 0.078 * gauss2(u, v, -0.32, 0.642, 0.15, 0.038);
  radial += 0.022 * gauss2(u, v, 0.31, 0.64, 0.07, 0.019);
  radial += 0.022 * gauss2(u, v, -0.31, 0.64, 0.07, 0.019);

  // Sculpted cheekbones (zygomatic arches)
  radial += 0.048 * gauss2(u, v, 0.62, 0.562, 0.22, 0.046);
  radial += 0.048 * gauss2(u, v, -0.62, 0.562, 0.22, 0.046);

  // Refined Roman/editorial nasal bridge + crisp tip
  zSculpt += 0.095 * gauss2(u, v, 0, 0.625, 0.085, 0.056);
  zSculpt += 0.22 * gauss2(u, v, 0, 0.542, 0.078, 0.036);
  radial += 0.042 * gauss2(u, v, 0.12, 0.528, 0.055, 0.02);
  radial += 0.042 * gauss2(u, v, -0.12, 0.528, 0.055, 0.02);
  zSculpt -= 0.046 * gauss2(u, v, 0, 0.492, 0.09, 0.019);

  // Upper & lower lips + philtrum crease
  zSculpt += 0.075 * gauss2(u, v, 0, 0.456, 0.2, 0.016);
  radial -= 0.036 * gauss2(u, v, 0, 0.436, 0.19, 0.008);
  zSculpt += 0.068 * gauss2(u, v, 0, 0.414, 0.18, 0.016);
  zSculpt -= 0.05 * gauss2(u, v, 0, 0.372, 0.18, 0.016);

  // Strong, clean chin projection
  zSculpt += 0.118 * gauss2(u, v, 0, 0.318, 0.2, 0.034);

  // Subtle mandibular jaw corner & ear pinna hints
  radial += 0.038 * gauss2(u, v, 0.88, 0.398, 0.26, 0.038);
  radial += 0.038 * gauss2(u, v, -0.88, 0.398, 0.26, 0.038);
  radial += 0.055 * gauss2(u, v, 1.56, 0.562, 0.11, 0.066);
  radial += 0.055 * gauss2(u, v, -1.56, 0.562, 0.11, 0.066);

  // Occipital curve at back of skull
  radial += 0.055 * gauss2(u, v, Math.PI, 0.64, 0.82, 0.13);

  // Subtle larynx curve on front of neck
  zSculpt += 0.028 * gauss2(u, v, 0, 0.18, 0.2, 0.028);

  const rScaleX = rx + radial;
  const rScaleZ = rz + radial;
  const x = sinU * rScaleX;
  const z = cosU * rScaleZ + zOffset + zSculpt * smoothstep(0.92, 0.0, absU);

  return out.set(x, y, z);
}

const _du = new THREE.Vector3();
const _dv = new THREE.Vector3();
const _base = new THREE.Vector3();

function sampleNormal(u: number, v: number, out: THREE.Vector3): THREE.Vector3 {
  const epsU = 0.012;
  const epsV = 0.008;
  sampleHeadSurface(u, v, _base);
  sampleHeadSurface(u + epsU, v, _du);
  sampleHeadSurface(u, Math.min(0.998, v + epsV), _dv);
  _du.sub(_base);
  _dv.sub(_base);
  return out.crossVectors(_du, _dv).normalize();
}

/**
 * Deterministic PRNG for balanced sculptural composition.
 */
function makeRng(seedStart: number) {
  let s = seedStart >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * PRIMARY GEOMETRY: Flowing Acoustic Synth Wave Ribbons.
 * Replaces conventional horizontal wireframe rings with 44 sculptural, translucent 3D
 * ribbon meshes swept along diagonal/helical Lissajous flow trajectories across the
 * human head silhouette. Every ribbon carries vertex attributes driving FM/AM sinusoidal
 * oscillations and harmonic edge illumination on the GPU.
 */
export function buildSynthWaveRibbons(): THREE.BufferGeometry {
  const ribbonCount = 46;
  const steps = 112;
  const rng = makeRng(918273);

  const vertsPerRibbon = (steps + 1) * 2;
  const totalVerts = ribbonCount * vertsPerRibbon;
  const trisPerRibbon = steps * 2;
  const indices = new Uint32Array(ribbonCount * trisPerRibbon * 3);

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  // aWave: x = ribbonSeed, y = heightV, z = freqMul, w = layerRole (0=body, 1=accent, 2=wing)
  const waveAttr = new Float32Array(totalVerts * 4);

  const p = new THREE.Vector3();
  const pNext = new THREE.Vector3();
  const n = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const sideA = new THREE.Vector3();
  const sideB = new THREE.Vector3();

  let vPtr = 0;
  let iPtr = 0;

  for (let r = 0; r < ribbonCount; r++) {
    const tR = r / ribbonCount;
    const isOuterWing = r >= 38; // 8 wide sweeping synth ribbons unfolding from mouth/ear axis
    const isAccent = !isOuterWing && r % 3 === 0;
    const role = isOuterWing ? 2.0 : isAccent ? 1.0 : 0.0;

    // Non-uniform golden-angle phase distribution — ZERO parallel wireframe rings!
    const uStart = tR * Math.PI * 2 * 1.6180339 + (rng() - 0.5) * 0.4;
    const freqU = isOuterWing ? 0.55 + rng() * 0.35 : 0.85 + rng() * 1.15;
    const freqV = 1.0 + Math.floor(rng() * 3) * 0.5;
    const dir = r % 2 === 0 ? 1 : -1;
    const baseWidth = isOuterWing
      ? 0.028 + rng() * 0.036
      : isAccent
      ? 0.022 + rng() * 0.026
      : 0.015 + rng() * 0.022;
    const offsetBase = isOuterWing
      ? 0.035 + rng() * 0.08
      : (rng() - 0.35) * 0.028;
    const waveFreq = 2.4 + rng() * 4.2;
    const vCenter = isOuterWing ? 0.43 + (rng() - 0.5) * 0.28 : 0.5;
    const vSpan = isOuterWing ? 0.22 + rng() * 0.22 : 0.44 + rng() * 0.04;

    const ribbonStartVertex = vPtr;

    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const fNext = Math.min(1, f + 1 / steps);

      let u = 0;
      let v = 0;
      let uN = 0;
      let vN = 0;
      let flare = 0;

      if (isOuterWing) {
        // Organic flowing acoustic sound-wave ribbon emerging diagonally around cheeks/ears/mouth
        const sweep = (f - 0.5) * 2.0; // -1..1
        u = uStart + dir * (sweep * 1.65 + 0.22 * Math.sin(f * Math.PI * 2 * freqU));
        v = Math.max(
          0.08,
          Math.min(0.92, vCenter + Math.sin(f * Math.PI * 2.0 * freqV + tR * 5.0) * vSpan)
        );
        flare = Math.sin(f * Math.PI) * (0.1 + 0.14 * Math.abs(Math.sin(f * Math.PI * 2.0 + tR * 4.0)));

        const sweepN = (fNext - 0.5) * 2.0;
        uN = uStart + dir * (sweepN * 1.65 + 0.22 * Math.sin(fNext * Math.PI * 2 * freqU));
        vN = Math.max(
          0.08,
          Math.min(0.92, vCenter + Math.sin(fNext * Math.PI * 2.0 * freqV + tR * 5.0) * vSpan)
        );
      } else {
        // Sculptural diagonal / helical Lissajous trajectories tracing the human profile
        const rawV = 0.05 + f * 0.9;
        // Lissajous phase modulation twists curves organically across brow, nose, cheeks, jaw
        const twist =
          dir * (f * Math.PI * (0.95 + 0.85 * Math.sin(tR * 11.0))) +
          0.38 * Math.sin(f * Math.PI * 2.0 * freqU + tR * 6.28) +
          0.16 * Math.cos(f * Math.PI * 3.0 * freqV - tR * 9.0);
        u = uStart + twist;
        v = Math.max(0.03, Math.min(0.985, rawV + 0.028 * Math.sin(f * Math.PI * 4.0 + tR * 7.0)));

        const rawVN = 0.05 + fNext * 0.9;
        const twistN =
          dir * (fNext * Math.PI * (0.95 + 0.85 * Math.sin(tR * 11.0))) +
          0.38 * Math.sin(fNext * Math.PI * 2.0 * freqU + tR * 6.28) +
          0.16 * Math.cos(fNext * Math.PI * 3.0 * freqV - tR * 9.0);
        uN = uStart + twistN;
        vN = Math.max(0.03, Math.min(0.985, rawVN + 0.028 * Math.sin(fNext * Math.PI * 4.0 + tR * 7.0)));
      }

      sampleHeadSurface(u, v, p);
      sampleNormal(u, v, n);
      sampleHeadSurface(uN, vN, pNext);

      p.addScaledVector(n, offsetBase + flare);
      pNext.addScaledVector(n, offsetBase + flare);

      tangent.subVectors(pNext, p);
      if (tangent.lengthSq() < 1e-8) {
        tangent.set(0, 1, 0);
      } else {
        tangent.normalize();
      }
      binormal.crossVectors(n, tangent).normalize();

      // Smooth organic width taper: razor fine at tips, sculptural body in middle
      const taper = Math.pow(Math.sin(f * Math.PI), 0.72);
      const fmWidth = 0.68 + 0.32 * Math.sin(f * Math.PI * waveFreq + tR * 12.0);
      const halfW = baseWidth * taper * fmWidth;

      sideA.copy(p).addScaledVector(binormal, -halfW);
      sideB.copy(p).addScaledVector(binormal, halfW);

      const writeVert = (pos: THREE.Vector3, uCoord: number) => {
        positions[vPtr * 3] = pos.x;
        positions[vPtr * 3 + 1] = pos.y;
        positions[vPtr * 3 + 2] = pos.z;
        normals[vPtr * 3] = n.x;
        normals[vPtr * 3 + 1] = n.y;
        normals[vPtr * 3 + 2] = n.z;
        uvs[vPtr * 2] = uCoord;
        uvs[vPtr * 2 + 1] = f;
        waveAttr[vPtr * 4] = tR * 6.283185;
        waveAttr[vPtr * 4 + 1] = v;
        waveAttr[vPtr * 4 + 2] = waveFreq;
        waveAttr[vPtr * 4 + 3] = role;
        vPtr++;
      };

      writeVert(sideA, 0.0);
      writeVert(sideB, 1.0);
    }

    for (let s = 0; s < steps; s++) {
      const a = ribbonStartVertex + s * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices[iPtr++] = a;
      indices[iPtr++] = c;
      indices[iPtr++] = b;
      indices[iPtr++] = b;
      indices[iPtr++] = c;
      indices[iPtr++] = d;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('aWave', new THREE.BufferAttribute(waveAttr, 4));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  return geo;
}

/**
 * SECONDARY GEOMETRY: Intersecting Lissajous & Harmonic Audio Filaments.
 * Ultra-fine curved frequency traces dancing strictly along non-uniform organic paths
 * (spiral ears-to-mouth acoustic arcs + cranial harmonic traces). ZERO grid lines!
 */
export function buildLissajousFilaments(): THREE.BufferGeometry {
  const strandCount = 34;
  const segsPerStrand = 120;
  const rng = makeRng(314159);

  const totalVerts = strandCount * segsPerStrand * 2;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  // aMeta: x = phase, y = heightV, z = progress f, w = frequency
  const meta = new Float32Array(totalVerts * 4);

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const n0 = new THREE.Vector3();
  const n1 = new THREE.Vector3();

  let ptr = 0;

  const sampleStrand = (
    idx: number,
    f: number,
    uStart: number,
    a: number,
    b: number,
    delta: number,
    vMin: number,
    vMax: number,
    outP: THREE.Vector3,
    outN: THREE.Vector3
  ) => {
    const t = f * Math.PI * 2;
    const u = uStart + Math.sin(a * t + delta) * (1.2 + 0.55 * (idx % 3));
    const vRaw = 0.5 + 0.5 * Math.sin(b * t + idx * 0.43);
    const v = Math.max(0.04, Math.min(0.975, vMin + vRaw * (vMax - vMin)));
    sampleHeadSurface(u, v, outP);
    sampleNormal(u, v, outN);
    // Lift subtly off the frosted glass core with gentle interference ripple
    const lift = 0.02 + 0.032 * Math.pow(Math.abs(Math.sin(t * 2.5 + idx)), 1.6);
    outP.addScaledVector(outN, lift);
    return v;
  };

  for (let s = 0; s < strandCount; s++) {
    const uStart = (s / strandCount) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const a = 1 + (s % 3); // Lissajous X harmonic
    const b = 2 + ((s + 1) % 3); // Lissajous Y harmonic
    const delta = rng() * Math.PI * 2;
    const isVocalZone = s % 2 === 0;
    const vMin = isVocalZone ? 0.16 : 0.05;
    const vMax = isVocalZone ? 0.72 : 0.96;
    const freq = 3.0 + rng() * 5.0;

    for (let k = 0; k < segsPerStrand; k++) {
      const f0 = k / segsPerStrand;
      const f1 = (k + 1) / segsPerStrand;
      const v0 = sampleStrand(s, f0, uStart, a, b, delta, vMin, vMax, p0, n0);
      const v1 = sampleStrand(s, f1, uStart, a, b, delta, vMin, vMax, p1, n1);

      const writeV = (p: THREE.Vector3, n: THREE.Vector3, v: number, f: number) => {
        positions[ptr * 3] = p.x;
        positions[ptr * 3 + 1] = p.y;
        positions[ptr * 3 + 2] = p.z;
        normals[ptr * 3] = n.x;
        normals[ptr * 3 + 1] = n.y;
        normals[ptr * 3 + 2] = n.z;
        meta[ptr * 4] = s * 0.71 + delta;
        meta[ptr * 4 + 1] = v;
        meta[ptr * 4 + 2] = f;
        meta[ptr * 4 + 3] = freq;
        ptr++;
      };

      writeV(p0, n0, v0, f0);
      writeV(p1, n1, v1, f1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aNormal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));
  return geo;
}

/**
 * Translucent Liquid Glass inner anatomical core (recessed cleanly behind synth ribbons).
 */
export function buildGlassHeadShell(): THREE.BufferGeometry {
  const uSegs = 80;
  const vSegs = 68;
  const vertexCount = (uSegs + 1) * (vSegs + 1);
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  let i = 0;
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = 0.03 + (iv / vSegs) * 0.96;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = -Math.PI + (iu / uSegs) * Math.PI * 2;
      sampleHeadSurface(u, v, p);
      sampleNormal(u, v, n);
      // Slight inward recess so flowing ribbons float distinctly over optical core
      p.addScaledVector(n, -0.038);

      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      normals[i * 3] = n.x;
      normals[i * 3 + 1] = n.y;
      normals[i * 3 + 2] = n.z;
      uvs[i * 2] = iu / uSegs;
      uvs[i * 2 + 1] = v;
      i++;
    }
  }

  const row = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Restrained internal vocal-energy nodes concentrated in throat / oral / cranial cortex.
 */
export function buildVocalParticles(count = 380): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const rand = makeRng(55219);

  for (let i = 0; i < count; i++) {
    const r = rand();
    let x = 0;
    let y = 0;
    let z = 0;
    let role = 0;

    if (r < 0.62) {
      role = 0;
      const h = rand();
      y = -1.28 + h * 1.48;
      const radius = 0.06 + 0.19 * smoothstep(0.35, 0.9, h) * Math.pow(rand(), 0.72);
      const angle = rand() * Math.PI * 2;
      const zCurve = h < 0.55 ? -0.14 : -0.14 + (h - 0.55) * 0.85;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius * 0.8 + zCurve;
    } else {
      role = 1;
      const phi = Math.acos(2 * rand() - 1);
      const theta = rand() * Math.PI * 2;
      const rad = 0.22 + 0.42 * Math.pow(rand(), 0.6);
      x = Math.sin(phi) * Math.cos(theta) * rad * 0.76;
      y = 0.42 + Math.cos(phi) * rad * 0.72;
      z = Math.sin(phi) * Math.sin(theta) * rad * 0.85 - 0.1;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    seeds[i * 3] = rand() * Math.PI * 2;
    seeds[i * 3 + 1] = Math.max(0, Math.min(1, (y + 1.52) / 3.06));
    seeds[i * 3 + 2] = role;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
  return geo;
}

/**
 * Generates an organic sculpted waveform-ring curve around the throat/head with subtle harmonic wave.
 */
export function buildHarmonicHalo(
  radius: number,
  amp: number,
  lobes: number,
  segments = 180
): THREE.BufferGeometry {
  const pts: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const mod = radius + amp * Math.sin(a * lobes);
    pts.push(Math.cos(a) * mod, amp * 0.45 * Math.cos(a * (lobes - 1)), Math.sin(a) * mod);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}
