import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type BiometricVisualState =
  | 'idle'
  | 'analyzing'
  | 'authentic'
  | 'suspicious'
  | 'completed';

export interface LiveAudioLevels {
  bass: number;   // 0..1
  mid: number;    // 0..1
  treble: number; // 0..1
  energy: number; // 0..1
}

interface AcousticBiometricHead3DProps {
  visualState?: BiometricVisualState;
  activeLayer?: number; // 0 = all, 1 = FM spindle discs, 2 = Lissajous curves, 3 = FM wave field
  audioActivity?: number; // 0..1
  detectionScore?: number; // 0..100 ML synthetic probability driving glitch & garnet shift
  liveAudioRef?: React.MutableRefObject<LiveAudioLevels | null>;
  className?: string;
}

interface LightSynthPalette {
  pearlLight: THREE.Color;
  pearlShadow: THREE.Color;
  cyanAccent: THREE.Color;
  lavenderAccent: THREE.Color;
  lissCyan: THREE.Color;
  lissLavender: THREE.Color;
  fieldNear: THREE.Color;
  fieldFar: THREE.Color;
  spinSpeed: number;
  waveSpeed: number;
  irregularity: number;
  ampScale: number;
}

/**
 * Editorial light-theme palettes calibrated for Mineral Chalk (#F3F5F4) backgrounds
 * using the Optical Verdigris & Spruce Obsidian color family.
 */
function getLightPalette(state: BiometricVisualState): LightSynthPalette {
  switch (state) {
    case 'analyzing':
      return {
        pearlLight: new THREE.Color('#F7FAF9'),
        pearlShadow: new THREE.Color('#B5CEC9'),
        cyanAccent: new THREE.Color('#0B7A6B'),
        lavenderAccent: new THREE.Color('#2E6660'),
        lissCyan: new THREE.Color('#0B7A6B'),
        lissLavender: new THREE.Color('#0D4A44'),
        fieldNear: new THREE.Color('#0F9684'),
        fieldFar: new THREE.Color('#9EB2AE'),
        spinSpeed: 0.65,
        waveSpeed: 1.85,
        irregularity: 0.06,
        ampScale: 1.05
      };
    case 'authentic':
      return {
        pearlLight: new THREE.Color('#F6FAF8'),
        pearlShadow: new THREE.Color('#B2CFC9'),
        cyanAccent: new THREE.Color('#0F766E'),
        lavenderAccent: new THREE.Color('#2C6E63'),
        lissCyan: new THREE.Color('#0B7A6B'),
        lissLavender: new THREE.Color('#115E59'),
        fieldNear: new THREE.Color('#0F766E'),
        fieldFar: new THREE.Color('#A3B8B4'),
        spinSpeed: 0.34,
        waveSpeed: 1.1,
        irregularity: 0.0,
        ampScale: 0.98
      };
    case 'suspicious':
      return {
        pearlLight: new THREE.Color('#FBF5F6'),
        pearlShadow: new THREE.Color('#DBBEC3'),
        cyanAccent: new THREE.Color('#9F1239'),
        lavenderAccent: new THREE.Color('#881337'),
        lissCyan: new THREE.Color('#9F1239'),
        lissLavender: new THREE.Color('#B45309'),
        fieldNear: new THREE.Color('#9F1239'),
        fieldFar: new THREE.Color('#C4B3B6'),
        spinSpeed: 0.78,
        waveSpeed: 2.35,
        irregularity: 1.0,
        ampScale: 1.1
      };
    case 'completed':
      return {
        pearlLight: new THREE.Color('#F6F8F7'),
        pearlShadow: new THREE.Color('#C2D0CD'),
        cyanAccent: new THREE.Color('#0B7A6B'),
        lavenderAccent: new THREE.Color('#3B5D59'),
        lissCyan: new THREE.Color('#0F766E'),
        lissLavender: new THREE.Color('#344C49'),
        fieldNear: new THREE.Color('#4B6B66'),
        fieldFar: new THREE.Color('#AEBDBA'),
        spinSpeed: 0.28,
        waveSpeed: 0.85,
        irregularity: 0.0,
        ampScale: 0.95
      };
    case 'idle':
    default:
      return {
        pearlLight: new THREE.Color('#F7F9F8'),
        pearlShadow: new THREE.Color('#C1CECB'),
        cyanAccent: new THREE.Color('#0B7A6B'),
        lavenderAccent: new THREE.Color('#4D7A74'),
        lissCyan: new THREE.Color('#0B7A6B'),
        lissLavender: new THREE.Color('#2F5D57'),
        fieldNear: new THREE.Color('#0F9684'),
        fieldFar: new THREE.Color('#AABBB8'),
        spinSpeed: 0.36,
        waveSpeed: 1.2,
        irregularity: 0.0,
        ampScale: 1.0
      };
  }
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa/i.test(renderer);
  } catch {
    return false;
  }
}

/**
 * Expressive spoken-word envelope with FM micro-harmonics.
 */
function sampleSpokenEnvelope(t: number): number {
  const g = (c: number, w: number, a: number) =>
    a * Math.exp(-Math.pow((t - c) / w, 2.0));

  const macro =
    g(0.055, 0.022, 0.24) +
    g(0.155, 0.048, 0.98) +
    g(0.285, 0.036, 0.58) +
    g(0.375, 0.042, 0.34) +
    g(0.495, 0.046, 0.94) +
    g(0.56, 0.026, 0.28) +
    g(0.665, 0.024, 0.56) +
    g(0.765, 0.036, 0.8) +
    g(0.865, 0.032, 0.28) +
    g(0.935, 0.028, 0.22);

  const fmMicro =
    0.82 +
    0.13 * Math.sin(t * 112.0 + 1.8 * Math.sin(t * 24.0)) +
    0.05 * Math.cos(t * 240.0);

  return Math.max(0.04, Math.min(1.06, macro * fmMicro));
}

/**
 * Builds 18 interwoven 3D Lissajous harmonic phase-curves wrapping around the
 * horizontal acoustic spindle axis with varied integer frequency ratios.
 */
function buildLissajousSynthCurves(curveCount: number, segsPerCurve: number): THREE.BufferGeometry {
  const totalVerts = curveCount * segsPerCurve * 2;
  const positions = new Float32Array(totalVerts * 3);
  const lissAttr = new Float32Array(totalVerts * 4);

  const ratios: Array<[number, number, number]> = [
    [1, 3, 2],
    [2, 3, 5],
    [1, 4, 3],
    [3, 5, 4],
    [2, 5, 3],
    [1, 5, 2],
    [3, 4, 5],
    [2, 7, 3]
  ];

  let ptr = 0;

  for (let c = 0; c < curveCount; c++) {
    const cNorm = c / Math.max(1, curveCount - 1);
    const [fx, fy, fz] = ratios[c % ratios.length];
    const deltaY = c * 0.67;
    const deltaZ = c * 1.13 + Math.PI * 0.35;
    const xAmp = 2.75 + (c % 3) * 0.16;
    const radScale = 0.78 + (c % 4) * 0.19;

    const evalPt = (u: number, out: THREE.Vector3) => {
      const ang = u * Math.PI * 2.0;
      const x = Math.sin(ang * fx + c * 0.42) * xAmp;
      const tNorm = Math.max(0.02, Math.min(0.98, x / (xAmp * 2.0) + 0.5));
      const env = 0.36 + 0.95 * sampleSpokenEnvelope(tNorm);
      const fm = 0.22 * Math.sin(ang * 9.0 + c * 1.5);
      const y = Math.sin(ang * fy + deltaY + fm) * radScale * env;
      const z = Math.sin(ang * fz + deltaZ) * radScale * env * 0.92;
      out.set(x, y, z);
    };

    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();

    for (let s = 0; s < segsPerCurve; s++) {
      const u0 = s / segsPerCurve;
      const u1 = (s + 1) / segsPerCurve;
      evalPt(u0, p0);
      evalPt(u1, p1);

      positions[ptr * 3] = p0.x;
      positions[ptr * 3 + 1] = p0.y;
      positions[ptr * 3 + 2] = p0.z;
      lissAttr[ptr * 4] = u0;
      lissAttr[ptr * 4 + 1] = cNorm;
      lissAttr[ptr * 4 + 2] = deltaY;
      lissAttr[ptr * 4 + 3] = fy;
      ptr++;

      positions[ptr * 3] = p1.x;
      positions[ptr * 3 + 1] = p1.y;
      positions[ptr * 3 + 2] = p1.z;
      lissAttr[ptr * 4] = u1;
      lissAttr[ptr * 4 + 1] = cNorm;
      lissAttr[ptr * 4 + 2] = deltaY;
      lissAttr[ptr * 4 + 3] = fy;
      ptr++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aLiss', new THREE.BufferAttribute(lissAttr, 4));
  return geo;
}

/**
 * Non-uniform FM sine-wave curves extending across the full warm-ivory hero atmosphere.
 */
function buildFmWaveField(
  rowCount: number,
  colSegs: number,
  width: number,
  depth: number
): THREE.BufferGeometry {
  const totalVerts = rowCount * colSegs * 2;
  const positions = new Float32Array(totalVerts * 3);
  const meta = new Float32Array(totalVerts * 4);

  let ptr = 0;
  for (let r = 0; r < rowCount; r++) {
    const rNorm = r / Math.max(1, rowCount - 1);
    const zCurve = Math.pow(rNorm, 1.25);
    const z = -1.5 - zCurve * depth;
    const baseY = -1.85 + zCurve * 2.15 + 0.14 * Math.sin(r * 1.37);
    const seed = r * 0.89 + 0.3 * Math.sin(r * 2.1);
    const modIndex = 0.85 + (r % 5) * 0.42;

    for (let c = 0; c < colSegs; c++) {
      const t0 = c / colSegs;
      const t1 = (c + 1) / colSegs;
      const x0 = (t0 - 0.5) * width;
      const x1 = (t1 - 0.5) * width;

      positions[ptr * 3] = x0;
      positions[ptr * 3 + 1] = baseY;
      positions[ptr * 3 + 2] = z;
      meta[ptr * 4] = rNorm;
      meta[ptr * 4 + 1] = t0;
      meta[ptr * 4 + 2] = seed;
      meta[ptr * 4 + 3] = modIndex;
      ptr++;

      positions[ptr * 3] = x1;
      positions[ptr * 3 + 1] = baseY;
      positions[ptr * 3 + 2] = z;
      meta[ptr * 4] = rNorm;
      meta[ptr * 4 + 1] = t1;
      meta[ptr * 4 + 2] = seed;
      meta[ptr * 4 + 3] = modIndex;
      ptr++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));
  return geo;
}

/**
 * Light-theme SVG fallback for restricted WebGL devices.
 */
const SvgLightWaveFallback: React.FC<{ visualState: BiometricVisualState }> = ({
  visualState
}) => {
  const accent = visualState === 'suspicious' ? '#9F1239' : '#0B7A6B';
  const discs = Array.from({ length: 64 }, (_, i) => {
    const t = i / 63;
    const x = 140 + t * 720;
    const ry = sampleSpokenEnvelope(t) * 165;
    return { x, ry, rx: Math.max(2.5, ry * 0.14) };
  });

  return (
    <div className="w-full h-full flex items-center justify-end opacity-65 pointer-events-none">
      <svg viewBox="0 0 920 500" className="w-full h-full object-cover">
        <g transform="rotate(-12 520 260)">
          {discs.map((d, i) => (
            <ellipse
              key={i}
              cx={d.x}
              cy={260}
              rx={d.rx}
              ry={d.ry}
              fill={accent}
              fillOpacity={0.05}
              stroke={accent}
              strokeOpacity={0.28}
              strokeWidth={1.1}
            />
          ))}
        </g>
      </svg>
    </div>
  );
};

/**
 * Full-bleed transparent background WebGL Acoustic Synthesizer Waveform.
 * Tuned for warm ivory / light stone editorial hero composition inspired by NexusRoute:
 *  - Zero dark container, alpha: true transparent clear.
 *  - Positioned diagonally behind the hero right-center expanse with continuous horizontal spin.
 *  - Preserves VoxShield's signature FM stepped spindle + interwoven Lissajous loops + FM wave field.
 */
export const AcousticBiometricHead3D: React.FC<AcousticBiometricHead3DProps> = ({
  visualState = 'idle',
  activeLayer = 0,
  audioActivity = 0.55,
  detectionScore,
  liveAudioRef,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const stateRef = useRef<BiometricVisualState>(visualState);
  const layerRef = useRef<number>(activeLayer);
  const activityRef = useRef<number>(audioActivity);
  const scoreRef = useRef<number | undefined>(detectionScore);

  useEffect(() => {
    stateRef.current = visualState;
  }, [visualState]);

  useEffect(() => {
    layerRef.current = activeLayer;
  }, [activeLayer]);

  useEffect(() => {
    activityRef.current = audioActivity;
  }, [audioActivity]);

  useEffect(() => {
    scoreRef.current = detectionScore;
  }, [detectionScore]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl(gl);
    const maxDpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(maxDpr);
    // Fully transparent canvas so warm ivory page background shines through
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.18, 7.6);
    camera.lookAt(0, -0.05, 0);

    const initPal = getLightPalette(stateRef.current);

    // ------------------------------------------------------------------
    // Layer 3: Subtle Mist-Grey & Fine Cyan FM Wave Field (NormalBlending for Light Theme)
    // ------------------------------------------------------------------
    const fieldGeo = buildFmWaveField(
      isSoftwareGl ? 14 : 24,
      isSoftwareGl ? 76 : 130,
      15.5,
      7.2
    );
    const fieldUniforms = {
      uTime: { value: 0 },
      uEnergy: { value: 0.25 },
      uIrregularity: { value: initPal.irregularity },
      uNearColor: { value: initPal.fieldNear.clone() },
      uFarColor: { value: initPal.fieldFar.clone() },
      uOpacity: { value: 1.0 }
    };
    const fieldMat = new THREE.ShaderMaterial({
      uniforms: fieldUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      vertexShader: /* glsl */ `
        attribute vec4 aMeta;
        uniform float uTime;
        uniform float uEnergy;
        uniform float uIrregularity;
        varying float vDepth;
        varying float vEdge;
        varying float vCrest;

        void main() {
          vec3 p = position;
          float rNorm = aMeta.x;
          float t = aMeta.y;
          float seed = aMeta.z;
          float modIndex = aMeta.w;

          float subMod = sin(t * 9.5 + uTime * 0.6 + seed) * (modIndex + uEnergy * 1.2);
          float fmCarrier = sin(t * 18.0 - uTime * 1.0 + seed * 1.3 + subMod);
          float chirp = cos(t * t * 20.0 + rNorm * 5.0 - uTime * 0.72) * 0.36;
          float glitch = sin(t * 90.0 + floor(uTime * 11.0)) * uIrregularity * 0.14;

          float amp = (0.34 + uEnergy * 0.54) * (0.65 + 0.55 * rNorm);
          p.y += (fmCarrier * 0.7 + chirp + glitch) * amp;

          vDepth = rNorm;
          vEdge = smoothstep(0.0, 0.14, t) * smoothstep(1.0, 0.86, t);
          vCrest = clamp(fmCarrier * 0.5 + 0.5, 0.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uNearColor;
        uniform vec3 uFarColor;
        uniform float uOpacity;
        varying float vDepth;
        varying float vEdge;
        varying float vCrest;

        void main() {
          vec3 col = mix(uNearColor, uFarColor, vDepth * 0.72 + (1.0 - vCrest) * 0.25);
          float dofFade = smoothstep(1.0, 0.15, vDepth) * (0.28 + 0.72 * vCrest);
          float alpha = dofFade * vEdge * 0.24 * uOpacity;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.38));
        }
      `
    });
    scene.add(new THREE.LineSegments(fieldGeo, fieldMat));

    // Anchored diagonal hero composition — sits gracefully across right-center expanse
    const synthAnchor = new THREE.Group();
    synthAnchor.position.set(1.25, -0.14, -0.35);
    synthAnchor.scale.setScalar(1.18);
    synthAnchor.rotation.set(0.08, -0.44, 0.22);
    scene.add(synthAnchor);

    const synthSpin = new THREE.Group();
    synthAnchor.add(synthSpin);

    // ------------------------------------------------------------------
    // Layer 1: Porcelain-Pearl & Frosted Cyan FM Voice-Wave Spindle
    // ------------------------------------------------------------------
    const DISC_COUNT = isSoftwareGl ? 88 : 144;
    const SPAN = 5.4;
    const discGeo = new THREE.CylinderGeometry(1, 1, 1, isSoftwareGl ? 32 : 52, 1, false);
    discGeo.rotateZ(Math.PI / 2);

    const spindleUniforms = {
      uTime: { value: 0 },
      uPearlLight: { value: initPal.pearlLight.clone() },
      uPearlShadow: { value: initPal.pearlShadow.clone() },
      uCyan: { value: initPal.cyanAccent.clone() },
      uLavender: { value: initPal.lavenderAccent.clone() },
      uOpacity: { value: 1.0 }
    };

    const discMat = new THREE.ShaderMaterial({
      uniforms: spindleUniforms,
      transparent: true,
      depthWrite: true,
      vertexShader: /* glsl */ `
        attribute float aSliceT;
        uniform float uTime;

        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vLocalPos;
        varying float vSliceT;

        void main() {
          vec4 instPos = instanceMatrix * vec4(position, 1.0);
          float theta = atan(position.z, position.y);
          float lissLobe = 1.0 + 0.085 * sin(theta * 3.0 + aSliceT * 20.0 + uTime * 1.3)
                                * cos(theta * 2.0 - uTime * 0.85);
          instPos.yz *= lissLobe;

          vec4 mvPos = modelViewMatrix * instPos;
          mat3 instNormMat = mat3(instanceMatrix);
          vNormalView = normalize(normalMatrix * (instNormMat * normal));
          vViewDir = normalize(-mvPos.xyz);
          vLocalPos = instPos.xyz;
          vSliceT = aSliceT;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uPearlLight;
        uniform vec3 uPearlShadow;
        uniform vec3 uCyan;
        uniform vec3 uLavender;
        uniform float uOpacity;

        varying vec3 vNormalView;
        varying vec3 vViewDir;
        varying vec3 vLocalPos;
        varying float vSliceT;

        void main() {
          vec3 N = normalize(vNormalView);
          vec3 V = normalize(vViewDir);
          float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndv, 2.05);

          // Soft natural angled daylight matching warm ivory architectural setting
          vec3 lKey = normalize(vec3(0.62, 0.72, 0.56));
          vec3 lFill = normalize(vec3(-0.68, -0.25, 0.62));
          float diff = max(dot(N, lKey), 0.0);
          float fill = max(dot(N, lFill), 0.0);

          vec3 hKey = normalize(lKey + V);
          float spec = pow(max(dot(N, hKey), 0.0), 48.0);

          float angleSeed = vLocalPos.y * 1.6 + vLocalPos.z * 1.15 + vSliceT * 7.8 - uTime * 0.55;
          float irid = 0.5 + 0.5 * sin(angleSeed);

          vec3 baseCol = mix(uPearlShadow, uPearlLight, diff * 0.8 + 0.2);
          vec3 tint = mix(uLavender, uCyan, irid);
          vec3 col = mix(baseCol, tint, 0.16 + fresnel * 0.42);
          col += uCyan * fill * 0.08;
          col += vec3(1.0, 0.99, 0.97) * spec * 0.42;

          // Subtle translucency so background ivory light integrates softly
          float alpha = clamp((0.66 + fresnel * 0.22) * uOpacity, 0.0, 0.9);
          gl_FragColor = vec4(col, alpha);
        }
      `
    });

    const discMesh = new THREE.InstancedMesh(discGeo, discMat, DISC_COUNT);
    const sliceTs = new Float32Array(DISC_COUNT);
    const baseRadii = new Float32Array(DISC_COUNT);
    for (let i = 0; i < DISC_COUNT; i++) {
      const rawT = i / (DISC_COUNT - 1);
      const fmWarp = rawT + 0.014 * Math.sin(rawT * Math.PI * 10.0);
      const t = Math.max(0.0, Math.min(1.0, fmWarp));
      sliceTs[i] = t;
      baseRadii[i] = sampleSpokenEnvelope(t) * 1.24;
    }
    discGeo.setAttribute('aSliceT', new THREE.InstancedBufferAttribute(sliceTs, 1));
    synthSpin.add(discMesh);

    // ------------------------------------------------------------------
    // Layer 2: Interwoven 3D Lissajous Curves (NormalBlending for Light Theme!)
    // ------------------------------------------------------------------
    const lissGeo = buildLissajousSynthCurves(
      isSoftwareGl ? 10 : 18,
      isSoftwareGl ? 96 : 160
    );
    const lissUniforms = {
      uTime: { value: 0 },
      uEnergy: { value: 0.25 },
      uIrregularity: { value: initPal.irregularity },
      uColorA: { value: initPal.lissCyan.clone() },
      uColorB: { value: initPal.lissLavender.clone() },
      uOpacity: { value: 1.0 }
    };
    const lissMat = new THREE.ShaderMaterial({
      uniforms: lissUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      vertexShader: /* glsl */ `
        attribute vec4 aLiss;
        uniform float uTime;
        uniform float uEnergy;
        uniform float uIrregularity;

        varying float vPulse;
        varying float vCurve;

        void main() {
          vec3 p = position;
          float u = aLiss.x;
          float cNorm = aLiss.y;
          float seed = aLiss.z;

          float fm = sin(u * 18.84 + sin(u * 12.56 - uTime * 1.25 + seed) * (1.1 + uEnergy * 1.3));
          float radialScale = 1.0 + 0.08 * fm + uEnergy * 0.22;
          float glitch = sin(u * 80.0 + floor(uTime * 11.0)) * uIrregularity * 0.12;
          p.yz *= radialScale;
          p.y += glitch;

          float head = fract(uTime * 0.22 + cNorm * 1.37 + seed * 0.15);
          float dHead = abs(mod(u - head + 1.5, 1.0) - 0.5);
          vPulse = exp(-dHead * dHead * 42.0);
          vCurve = cNorm;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uOpacity;
        varying float vPulse;
        varying float vCurve;

        void main() {
          vec3 col = mix(uColorA, uColorB, vCurve);
          float alpha = (0.2 + vPulse * 0.44) * uOpacity;
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.68));
        }
      `
    });
    synthSpin.add(new THREE.LineSegments(lissGeo, lissMat));

    const dummy = new THREE.Object3D();

    const updateDiscs = (elapsed: number, pal: LightSynthPalette, energy: number, irreg: number) => {
      const baseThick = (SPAN / DISC_COUNT) * 0.82;
      for (let i = 0; i < DISC_COUNT; i++) {
        const t = sliceTs[i];
        const x = (t - 0.5) * SPAN;

        const fmMod = Math.sin(t * 9.0 - elapsed * pal.waveSpeed * 0.85) * (1.1 + energy * 1.2);
        const breath =
          0.92 +
          0.1 * Math.sin(t * 16.0 - elapsed * pal.waveSpeed * 1.55 + fmMod) +
          energy * 0.3;

        const glitch =
          irreg > 0.01
            ? Math.sin(t * 98.0 + Math.floor(elapsed * 12.0)) * irreg * 0.12
            : 0;

        const r = Math.max(0.025, baseRadii[i] * pal.ampScale * breath + glitch);
        const thick = baseThick * (0.65 + 0.55 * Math.abs(Math.sin(t * 21.0 + fmMod * 0.35)));
        const aspect = 1.0 + 0.08 * Math.sin(t * 22.0 + elapsed * 1.25);

        dummy.position.set(x, 0, 0);
        dummy.scale.set(thick, r * aspect, r / aspect);
        dummy.rotation.set(t * 1.15 + elapsed * 0.1, 0, 0);
        dummy.updateMatrix();
        discMesh.setMatrixAt(i, dummy.matrix);
      }
      discMesh.instanceMatrix.needsUpdate = true;
    };

    const applyResponsiveAnchor = (w: number) => {
      if (w < 768) {
        // Mobile: centered quietly lower-back so foreground headline stays crystal-clear
        synthAnchor.position.set(0.15, -0.55, -0.5);
        synthAnchor.scale.setScalar(0.86);
      } else if (w < 1100) {
        synthAnchor.position.set(0.85, -0.22, -0.4);
        synthAnchor.scale.setScalar(1.02);
      } else {
        synthAnchor.position.set(1.25, -0.14, -0.35);
        synthAnchor.scale.setScalar(1.18);
      }
    };

    applyResponsiveAnchor(width);
    updateDiscs(0, initPal, 0.2, 0);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 200);
      const h = Math.max(entry.contentRect.height, 260);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      applyResponsiveAnchor(w);
    });
    resizeObserver.observe(container);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    reducedMotionQuery.addEventListener('change', onMotionChange);

    let elapsed = 0;
    let curIrreg = initPal.irregularity;
    let smEnergy = 0.22;
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const pal = getLightPalette(stateRef.current);
      const motionScale = reducedMotion ? 0.14 : 1.0;
      elapsed += dt * motionScale;

      const k = Math.min(1, dt * 4.5);
      const live = liveAudioRef?.current;
      const scoreVal = scoreRef.current;
      const scoreFactor =
        typeof scoreVal === 'number' && stateRef.current === 'suspicious'
          ? Math.max(0.45, Math.min(1.4, (scoreVal - 30) / 55))
          : 1.0;

      const targetIrreg =
        typeof scoreVal === 'number'
          ? scoreVal >= 70
            ? Math.min(1.45, 0.85 + ((scoreVal - 70) / 30) * 0.6)
            : scoreVal >= 45
            ? 0.25 + ((scoreVal - 45) / 25) * 0.6
            : 0.0
          : pal.irregularity;

      const targetEnergy = live
        ? Math.min(1, live.energy * 1.5)
        : (0.12 + 0.12 * (0.5 + 0.5 * Math.sin(elapsed * 1.4))) *
          (0.6 + 0.4 * activityRef.current) *
          (stateRef.current === 'suspicious' ? 1.15 * scoreFactor : 1.0);
      smEnergy += (targetEnergy - smEnergy) * Math.min(1, dt * (live ? 13.0 : 3.6));
      curIrreg += (targetIrreg - curIrreg) * k;

      updateDiscs(elapsed, pal, smEnergy, curIrreg);

      spindleUniforms.uTime.value = elapsed;
      spindleUniforms.uPearlLight.value.lerp(pal.pearlLight, k);
      spindleUniforms.uPearlShadow.value.lerp(pal.pearlShadow, k);
      spindleUniforms.uCyan.value.lerp(pal.cyanAccent, k);
      spindleUniforms.uLavender.value.lerp(pal.lavenderAccent, k);

      lissUniforms.uTime.value = elapsed * pal.waveSpeed;
      lissUniforms.uEnergy.value = smEnergy;
      lissUniforms.uIrregularity.value = curIrreg;
      lissUniforms.uColorA.value.lerp(pal.lissCyan, k);
      lissUniforms.uColorB.value.lerp(pal.lissLavender, k);

      fieldUniforms.uTime.value = elapsed * pal.waveSpeed;
      fieldUniforms.uEnergy.value = smEnergy;
      fieldUniforms.uIrregularity.value = curIrreg;
      fieldUniforms.uNearColor.value.lerp(pal.fieldNear, k);
      fieldUniforms.uFarColor.value.lerp(pal.fieldFar, k);

      const layer = layerRef.current;
      spindleUniforms.uOpacity.value +=
        ((layer === 0 || layer === 1 ? 1.0 : 0.3) - spindleUniforms.uOpacity.value) * k;
      lissUniforms.uOpacity.value +=
        ((layer === 0 || layer === 2 ? 1.0 : 0.18) - lissUniforms.uOpacity.value) * k;
      fieldUniforms.uOpacity.value +=
        ((layer === 0 || layer === 3 ? 1.0 : 0.18) - fieldUniforms.uOpacity.value) * k;

      // Anchored horizontal rotation around X axis + gentle Y studio breathing (zero translation drift!)
      synthSpin.rotation.x += dt * pal.spinSpeed * 1.3 * motionScale;
      synthAnchor.rotation.y = -0.42 + Math.sin(elapsed * 0.32) * 0.24;
      synthAnchor.rotation.x = 0.08 + Math.sin(elapsed * 0.22) * 0.04;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      reducedMotionQuery.removeEventListener('change', onMotionChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      discGeo.dispose();
      discMat.dispose();
      lissGeo.dispose();
      lissMat.dispose();
      fieldGeo.dispose();
      fieldMat.dispose();
      renderer.dispose();
    };
  }, [liveAudioRef]);

  if (fallbackActive) {
    return (
      <div className={`relative w-full h-full ${className}`}>
        <SvgLightWaveFallback visualState={visualState} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
};
