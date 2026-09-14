import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type ThreatMode = 'genuine' | 'deepfake' | 'vocoder_glitch' | 'layer_inspect';

interface AcousticCanvas3DProps {
  threatMode?: ThreatMode;
  scrollProgress?: number; // 0.0 to 1.0
  activeLayer?: number; // 0, 1, 2, 3
  audioActivity?: number; // 0.0 to 1.0 simulated intensity
}

export const AcousticCanvas3D: React.FC<AcousticCanvas3DProps> = ({
  threatMode = 'genuine',
  scrollProgress = 0,
  activeLayer = 0,
  audioActivity = 0.5,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const sphereRef = useRef<THREE.LineSegments | null>(null);
  const ringsRef = useRef<THREE.Group | null>(null);

  const mousePos = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  const stateRef = useRef({
    threatMode,
    scrollProgress,
    activeLayer,
    audioActivity,
  });

  useEffect(() => {
    stateRef.current = { threatMode, scrollProgress, activeLayer, audioActivity };
  }, [threatMode, scrollProgress, activeLayer, audioActivity]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x090d16, 0.035);

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 4, 14);
    cameraRef.current = camera;

    // 3. Renderer with device pixel ratio scaling
    const isMobile = window.innerWidth < 768;
    const maxDpr = isMobile ? 1.2 : Math.min(window.devicePixelRatio, 2);
    
    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(maxDpr);
    renderer.setClearColor(0x000000, 0); // transparent so dark slate bg shows through
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // 4. Create 3D Particle Spectrogram Terrain
    const gridX = isMobile ? 50 : 80;
    const gridZ = isMobile ? 40 : 60;
    const numParticles = gridX * gridZ;
    const positions = new Float32Array(numParticles * 3);
    const colors = new Float32Array(numParticles * 3);
    const originalY = new Float32Array(numParticles);

    let idx = 0;
    const spacingX = 0.35;
    const spacingZ = 0.35;
    const offsetX = (gridX * spacingX) / 2;
    const offsetZ = (gridZ * spacingZ) / 2;

    for (let iz = 0; iz < gridZ; iz++) {
      for (let ix = 0; ix < gridX; ix++) {
        const x = ix * spacingX - offsetX;
        const z = iz * spacingZ - offsetZ;
        const y = -1.8;

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;
        originalY[idx] = y;

        // Initial cyan/blue acoustic forensic palette
        const freqRatio = ix / gridX;
        colors[idx * 3] = 0.15 + freqRatio * 0.1; // R
        colors[idx * 3 + 1] = 0.55 + freqRatio * 0.3; // G
        colors[idx * 3 + 2] = 0.95; // B

        idx++;
      }
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Custom circle particle texture canvas
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.3, 'rgba(56,189,248,0.8)');
      gradient.addColorStop(0.8, 'rgba(37,99,235,0.2)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(16, 16, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    const particleTexture = new THREE.CanvasTexture(canvas);

    const particleMaterial = new THREE.PointsMaterial({
      size: isMobile ? 0.22 : 0.28,
      vertexColors: true,
      map: particleTexture,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    particlesRef.current = particleSystem;
    scene.add(particleSystem);

    // 5. Central 3D Acoustic Wireframe Sphere (The Voice Core)
    const sphereRadius = 2.2;
    const sphereGeom = new THREE.IcosahedronGeometry(sphereRadius, 3);
    const wireframeGeom = new THREE.WireframeGeometry(sphereGeom);
    const sphereMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    const sphereWireframe = new THREE.LineSegments(wireframeGeom, sphereMat);
    sphereWireframe.position.set(0, 1.2, 0);
    sphereRef.current = sphereWireframe;
    scene.add(sphereWireframe);

    // 6. Orbital Biometric Telemetry Rings
    const ringsGroup = new THREE.Group();
    ringsRef.current = ringsGroup;
    ringsGroup.position.set(0, 1.2, 0);

    const ringMat1 = new THREE.LineBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.4 });
    const ringMat2 = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25 });
    
    const ringGeom1 = new THREE.BufferGeometry();
    const ringGeom2 = new THREE.BufferGeometry();
    const ringPoints1: THREE.Vector3[] = [];
    const ringPoints2: THREE.Vector3[] = [];
    const segments = 64;

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      ringPoints1.push(new THREE.Vector3(Math.cos(theta) * 3.2, 0, Math.sin(theta) * 3.2));
      ringPoints2.push(new THREE.Vector3(Math.cos(theta) * 3.8, Math.sin(theta) * 0.4, Math.sin(theta) * 3.8));
    }
    ringGeom1.setFromPoints(ringPoints1);
    ringGeom2.setFromPoints(ringPoints2);

    const ringLine1 = new THREE.Line(ringGeom1, ringMat1);
    const ringLine2 = new THREE.Line(ringGeom2, ringMat2);
    ringLine1.rotation.x = Math.PI * 0.2;
    ringLine2.rotation.z = Math.PI * 0.15;
    ringsGroup.add(ringLine1);
    ringsGroup.add(ringLine2);
    scene.add(ringsGroup);

    // Mouse Tracking with smooth interpolation
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mousePos.current.targetX = normX * 2.5;
      mousePos.current.targetY = normY * 1.5;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 7. Animation Loop with requestAnimationFrame
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();
      const { threatMode: currentMode, scrollProgress: currentScroll, audioActivity: currentAudio } = stateRef.current;

      // Smooth mouse lerp
      mousePos.current.x += (mousePos.current.targetX - mousePos.current.x) * 0.05;
      mousePos.current.y += (mousePos.current.targetY - mousePos.current.y) * 0.05;

      // Scroll-driven camera dolly & rotation
      // Progress 0: Looking slightly down at the sphere and particle grid
      // Progress 0.3: Zooming in for Layer Breakdown
      // Progress 0.6: Dynamic angled perspective for Threat Simulator
      // Progress 1.0: Elevated enterprise view
      const targetCamZ = 14 - currentScroll * 6 + Math.sin(currentScroll * Math.PI) * 2;
      const targetCamY = 3.5 - currentScroll * 1.5 + Math.sin(elapsedTime * 0.4) * 0.2 + mousePos.current.y * 0.4;
      const targetCamX = mousePos.current.x * 0.6 + Math.sin(currentScroll * Math.PI * 2) * 1.5;

      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.position.z += (targetCamZ - camera.position.z) * 0.05;
      camera.lookAt(0, 0.6 - currentScroll * 0.5, 0);

      // Sphere Rotations & Audio Pulsing
      if (sphereRef.current) {
        sphereRef.current.rotation.y = elapsedTime * 0.18;
        sphereRef.current.rotation.x = Math.sin(elapsedTime * 0.12) * 0.2;

        const baseScale = 1.0 + currentAudio * 0.25 + Math.sin(elapsedTime * 4) * 0.04;
        sphereRef.current.scale.set(baseScale, baseScale, baseScale);

        // Adjust sphere color based on mode
        const mat = sphereRef.current.material as THREE.LineBasicMaterial;
        if (currentMode === 'deepfake' || currentMode === 'vocoder_glitch') {
          mat.color.setHex(0xef4444); // Red threat warning
          mat.opacity = 0.55;
        } else if (currentMode === 'layer_inspect') {
          mat.color.setHex(0x6366f1); // Indigo forensic inspection
          mat.opacity = 0.4;
        } else {
          mat.color.setHex(0x38bdf8); // Cyan genuine human harmony
          mat.opacity = 0.35;
        }
      }

      // Orbital Rings Rotation
      if (ringsRef.current) {
        ringsRef.current.rotation.y = -elapsedTime * 0.12;
        ringsRef.current.rotation.z = Math.cos(elapsedTime * 0.08) * 0.15;
      }

      // 8. Update Particle Spectrogram Waveform Physics
      const posAttr = particleGeometry.attributes.position as THREE.BufferAttribute;
      const colAttr = particleGeometry.attributes.color as THREE.BufferAttribute;
      const posArr = posAttr.array as Float32Array;
      const colArr = colAttr.array as Float32Array;

      for (let i = 0; i < numParticles; i++) {
        const x = posArr[i * 3];
        const z = posArr[i * 3 + 2];
        const freqRatio = (x + offsetX) / (gridX * spacingX); // 0 to 1 across spectrum

        let waveY = originalY[i];

        if (currentMode === 'genuine') {
          // Smooth Harmonic Sine Waves + 8-12 Hz Micro-Tremor
          const laryngealTremor = Math.sin(elapsedTime * 10.0 + x * 2.0) * 0.06;
          const harmonic1 = Math.sin(x * 0.8 + elapsedTime * 1.5) * 0.45;
          const harmonic2 = Math.cos(z * 0.6 + elapsedTime * 1.2) * 0.35;
          waveY += (harmonic1 + harmonic2 + laryngealTremor) * (0.8 + currentAudio * 0.6);

          // Cyan / Sky / Blue Gradient
          colArr[i * 3] = 0.1 + freqRatio * 0.1;
          colArr[i * 3 + 1] = 0.6 + freqRatio * 0.25;
          colArr[i * 3 + 2] = 0.95;
        } else if (currentMode === 'deepfake' || currentMode === 'vocoder_glitch') {
          // Synthetic Discontinuities: High-Frequency Cutoff Cliffs & Jitter
          const isHighFreqBand = freqRatio > 0.48 && freqRatio < 0.65; // 3.8 - 5.2 kHz band
          const jaggedNoise = (Math.sin(x * 12.0 + elapsedTime * 8.0) > 0.5 ? 0.35 : -0.2) * (isHighFreqBand ? 1.5 : 0.4);
          const flatline = isHighFreqBand ? 0.0 : Math.sin(x * 0.5 + elapsedTime) * 0.2;
          
          waveY += (flatline + jaggedNoise) * (0.9 + currentAudio * 0.8);

          // Crimson & Warning Amber Highlight on Glitch Band
          if (isHighFreqBand) {
            colArr[i * 3] = 0.95; // Red
            colArr[i * 3 + 1] = 0.2; // Low Green
            colArr[i * 3 + 2] = 0.25; // Low Blue
          } else {
            colArr[i * 3] = 0.8;
            colArr[i * 3 + 1] = 0.35;
            colArr[i * 3 + 2] = 0.9;
          }
        } else {
          // Layer Inspect Mode (Mathematical Grid)
          const gridWave = Math.sin(x * 0.5 + z * 0.5 + elapsedTime * 0.8) * 0.25;
          waveY += gridWave * 0.6;
          colArr[i * 3] = 0.35;
          colArr[i * 3 + 1] = 0.45;
          colArr[i * 3 + 2] = 0.95;
        }

        // Mouse proximity ripple repulsion
        const dx = x - mousePos.current.x;
        const dz = z - (mousePos.current.y * 2);
        const distSq = dx * dx + dz * dz;
        if (distSq < 6.0) {
          const repel = (1.0 - distSq / 6.0) * 0.45;
          waveY += repel;
        }

        posArr[i * 3 + 1] = waveY;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize Handling via ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width === 0 || height === 0) continue;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    });

    resizeObserver.observe(container);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      particleGeometry.dispose();
      particleMaterial.dispose();
      particleTexture.dispose();
      wireframeGeom.dispose();
      sphereGeom.dispose();
      sphereMat.dispose();
      ringGeom1.dispose();
      ringGeom2.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-auto overflow-hidden"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  );
};
