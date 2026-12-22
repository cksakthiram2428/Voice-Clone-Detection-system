import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { ThreatMode } from './AcousticCanvas3D';
import { buildScultaAcousticAssembly } from './scultaAcousticModel';

interface ScrollAcousticStage3DProps {
  scrollProgress: number;
  threatMode: ThreatMode;
  activeLayer: number;
  audioActivity: number;
  visibleOpacity?: number;
}

interface ScrollKeyframe {
  t: number;
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  explode: number;
  edgeOpacity: number;
}

// Choreographed desktop flight path across the landing page (0.0 top → 1.0 bottom)
const DESKTOP_KEYFRAMES: ScrollKeyframe[] = [
  // 0.00: Hero — large monumental 3/4 subject anchored right, slightly overflowing
  { t: 0.0, x: 2.35, y: -0.05, z: 0.2, rotX: 0.14, rotY: -0.58, rotZ: -0.05, scale: 1.08, explode: 0.0, edgeOpacity: 0.0 },
  // 0.24: Physics / Studio Plate — glides slightly inward and pivots to show louvers & glass
  { t: 0.24, x: 2.75, y: -0.18, z: -0.55, rotX: 0.22, rotY: 1.25, rotZ: 0.06, scale: 0.86, explode: 0.22, edgeOpacity: 0.1 },
  // 0.48: Live Threat Simulator — elevated angled profile reacting to mode
  { t: 0.48, x: -2.95, y: 0.12, z: -0.8, rotX: 0.18, rotY: 2.65, rotZ: -0.08, scale: 0.78, explode: 0.36, edgeOpacity: 0.16 },
  // 0.74: Architecture / Exploded Layers — full Sculta CAD exploded stack with blueprint edges
  { t: 0.74, x: 2.55, y: -0.35, z: -0.65, rotX: 0.28, rotY: 4.18, rotZ: 0.04, scale: 0.74, explode: 1.0, edgeOpacity: 0.4 },
  // 1.00: Final Conversion Band — gracefully reassembled silhouette on the right
  { t: 1.0, x: 2.2, y: -0.12, z: -0.25, rotX: 0.12, rotY: 5.72, rotZ: -0.03, scale: 0.94, explode: 0.06, edgeOpacity: 0.05 },
];

const MOBILE_KEYFRAMES: ScrollKeyframe[] = [
  { t: 0.0, x: 0.0, y: -0.55, z: -1.1, rotX: 0.14, rotY: -0.52, rotZ: -0.03, scale: 0.76, explode: 0.0, edgeOpacity: 0.0 },
  { t: 0.25, x: 0.55, y: 0.2, z: -1.9, rotX: 0.2, rotY: 1.2, rotZ: 0.04, scale: 0.58, explode: 0.2, edgeOpacity: 0.1 },
  { t: 0.5, x: -0.45, y: 0.15, z: -2.1, rotX: 0.18, rotY: 2.6, rotZ: -0.05, scale: 0.56, explode: 0.38, edgeOpacity: 0.16 },
  { t: 0.76, x: 0.2, y: -0.2, z: -2.2, rotX: 0.24, rotY: 4.1, rotZ: 0.03, scale: 0.52, explode: 0.92, edgeOpacity: 0.34 },
  { t: 1.0, x: 0.0, y: -0.15, z: -1.6, rotX: 0.12, rotY: 5.6, rotZ: -0.02, scale: 0.68, explode: 0.06, edgeOpacity: 0.04 },
];

function sampleKeyframes(frames: ScrollKeyframe[], progress: number, out: ScrollKeyframe): ScrollKeyframe {
  const clamped = Math.max(0, Math.min(1, progress));
  let a = frames[0];
  let b = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i++) {
    if (clamped >= frames[i].t && clamped <= frames[i + 1].t) {
      a = frames[i];
      b = frames[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, b.t - a.t);
  const raw = (clamped - a.t) / span;
  // Smooth cubic ease-in-out between story beats
  const k = raw * raw * (3 - 2 * raw);

  out.t = clamped;
  out.x = THREE.MathUtils.lerp(a.x, b.x, k);
  out.y = THREE.MathUtils.lerp(a.y, b.y, k);
  out.z = THREE.MathUtils.lerp(a.z, b.z, k);
  out.rotX = THREE.MathUtils.lerp(a.rotX, b.rotX, k);
  out.rotY = THREE.MathUtils.lerp(a.rotY, b.rotY, k);
  out.rotZ = THREE.MathUtils.lerp(a.rotZ, b.rotZ, k);
  out.scale = THREE.MathUtils.lerp(a.scale, b.scale, k);
  out.explode = THREE.MathUtils.lerp(a.explode, b.explode, k);
  out.edgeOpacity = THREE.MathUtils.lerp(a.edgeOpacity, b.edgeOpacity, k);
  return out;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(11, 29, 58, 0.34)');
    grad.addColorStop(0.42, 'rgba(11, 29, 58, 0.16)');
    grad.addColorStop(0.75, 'rgba(11, 29, 58, 0.04)');
    grad.addColorStop(1, 'rgba(11, 29, 58, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Reusable scratch keyframe object (zero per-frame GC allocations)
const _targetPose: ScrollKeyframe = {
  t: 0,
  x: 0,
  y: 0,
  z: 0,
  rotX: 0,
  rotY: 0,
  rotZ: 0,
  scale: 1,
  explode: 0,
  edgeOpacity: 0,
};

export const ScrollAcousticStage3D: React.FC<ScrollAcousticStage3DProps> = ({
  scrollProgress,
  threatMode,
  activeLayer,
  audioActivity,
  visibleOpacity = 1,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    scrollProgress,
    threatMode,
    activeLayer,
    audioActivity,
  });

  useEffect(() => {
    stateRef.current = { scrollProgress, threatMode, activeLayer, audioActivity };
  }, [scrollProgress, threatMode, activeLayer, audioActivity]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.set(0, 0.35, 9.2);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Mandatory studio environment map for brushed metals & optical glass
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced studio lighting: warm angled key, cool hemisphere bounce, crisp rim
    const hemiLight = new THREE.HemisphereLight(0xeef4fa, 0xc9cecc, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.35);
    keyLight.position.set(6.5, 8.2, 6.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8d4f4, 1.25);
    rimLight.position.set(-6.5, 4.5, -5.5);
    scene.add(rimLight);

    const rectLights: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.6, 4.5, 6.5);
      softbox.position.set(-5.2, 2.4, 4.2);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
      rectLights.push(softbox);
    }

    // Build Sculta-inspired 12-part procedural acoustic monolith
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const assembly = buildScultaAcousticAssembly(maxAnisotropy, isSoftwareGl);

    const rig = new THREE.Group();
    rig.add(assembly.root);
    scene.add(rig);

    // Soft radial contact shadow plane grounded beneath the monolith
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(4.4, 4.4);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.y = -2.14;
    rig.add(shadowPlane);

    // Set initial pose directly so frame 0 renders instantly at top of page
    const initMobile = window.innerWidth < 1024;
    sampleKeyframes(initMobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES, stateRef.current.scrollProgress, _targetPose);
    rig.position.set(_targetPose.x, _targetPose.y, _targetPose.z);
    rig.rotation.set(_targetPose.rotX, _targetPose.rotY, _targetPose.rotZ);
    rig.scale.setScalar(_targetPose.scale);

    // Pre-compile shaders once on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.ty = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let currentExplode = _targetPose.explode;
    let currentEdgeOpacity = _targetPose.edgeOpacity;
    let needleAngle = 0;

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const { scrollProgress: scrollP, threatMode: mode, audioActivity: activity } = stateRef.current;

      const mobile = window.innerWidth < 1024;
      const frames = mobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
      sampleKeyframes(frames, scrollP, _targetPose);

      const lambda = prefersReducedMotion ? 18 : 6.2;

      // Subtle pointer parallax
      pointer.x = THREE.MathUtils.damp(pointer.x, prefersReducedMotion ? 0 : pointer.tx, 4.5, dt);
      pointer.y = THREE.MathUtils.damp(pointer.y, prefersReducedMotion ? 0 : pointer.ty, 4.5, dt);

      const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.075;
      const floatTilt = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.85) * 0.02;

      rig.position.x = THREE.MathUtils.damp(rig.position.x, _targetPose.x + pointer.x * 0.14, lambda, dt);
      rig.position.y = THREE.MathUtils.damp(rig.position.y, _targetPose.y + floatY - pointer.y * 0.08, lambda, dt);
      rig.position.z = THREE.MathUtils.damp(rig.position.z, _targetPose.z, lambda, dt);

      rig.rotation.x = THREE.MathUtils.damp(rig.rotation.x, _targetPose.rotX + pointer.y * 0.08 + floatTilt, lambda, dt);
      rig.rotation.y = THREE.MathUtils.damp(rig.rotation.y, _targetPose.rotY + pointer.x * 0.18, lambda, dt);
      rig.rotation.z = THREE.MathUtils.damp(rig.rotation.z, _targetPose.rotZ, lambda, dt);

      const nextScale = THREE.MathUtils.damp(rig.scale.x, _targetPose.scale, lambda, dt);
      rig.scale.setScalar(nextScale);

      // Smooth Sculta exploded-layer separation along Y datum axis
      currentExplode = THREE.MathUtils.damp(currentExplode, _targetPose.explode, 5.2, dt);
      currentEdgeOpacity = THREE.MathUtils.damp(currentEdgeOpacity, _targetPose.edgeOpacity, 5.0, dt);

      for (let i = 0; i < assembly.parts.length; i++) {
        const part = assembly.parts[i];
        part.group.position.y = part.baseY + part.explodeOffsetY * currentExplode;
        part.group.rotation.y = part.explodeSpinY * currentExplode;
      }

      if (assembly.cadEdgeLines.length > 0) {
        const edgeMat = assembly.cadEdgeLines[0].material as THREE.LineBasicMaterial;
        edgeMat.opacity = currentEdgeOpacity;
      }

      // Ground contact shadow softens & widens slightly when exploded
      shadowMat.opacity = THREE.MathUtils.clamp(0.72 - currentExplode * 0.34, 0.22, 0.72);
      shadowPlane.scale.setScalar(1 + currentExplode * 0.22);

      // Subtle live diaphragm response & vermilion needle deflection
      const isThreat = mode === 'deepfake' || mode === 'vocoder_glitch';
      const targetNeedle = isThreat
        ? Math.sin(elapsed * 14.0) * 0.42 + 0.52
        : Math.sin(elapsed * 1.8) * 0.06;
      needleAngle = THREE.MathUtils.damp(needleAngle, targetNeedle, 10, dt);
      assembly.needlePivot.rotation.y = prefersReducedMotion ? (isThreat ? 0.55 : 0) : needleAngle;

      const diaphragmPulse = prefersReducedMotion
        ? 0
        : Math.sin(elapsed * (isThreat ? 18 : 6.5)) * (0.012 + activity * 0.025);
      assembly.diaphragmMesh.position.y = 1.24 + diaphragmPulse;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      assembly.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      rectLights.forEach((l) => l.dispose?.());
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none transition-opacity duration-500 ease-out"
      style={{ zIndex: 1, opacity: visibleOpacity }}
      aria-hidden="true"
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};
