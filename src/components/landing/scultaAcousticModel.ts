import * as THREE from 'three';

/**
 * Sculta-Pipe inspired procedural CAD assembly builder.
 * Mirrors wrong-nebula/sculta principles:
 * - Watertight beveled solids via ExtrudeGeometry / LatheGeometry / TubeGeometry
 * - Semantic part naming & explicit hierarchy for inspection and exploded views
 * - Procedural PBR CanvasTextures (zero external 404 assets)
 * - Strict manifold-style silhouette separation and material roughness contrast
 */

export interface ScultaPartEntry {
  id: string;
  label: string;
  group: THREE.Object3D;
  baseY: number;
  explodeOffsetY: number;
  explodeSpinY: number;
}

export interface ScultaAcousticAssembly {
  root: THREE.Group;
  parts: ScultaPartEntry[];
  needlePivot: THREE.Group;
  diaphragmMesh: THREE.Mesh;
  baffleRing: THREE.InstancedMesh;
  cadEdgeLines: THREE.LineSegments[];
  calibrationMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function createConcreteTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#d3d7d6';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Deterministic pseudo-random mineral speckles (cast concrete grain)
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 6500; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.6 + rand() * 2.2;
      const tone = 188 + Math.floor((rand() - 0.5) * 44);
      cCtx.fillStyle = `rgba(${tone}, ${tone + 2}, ${tone + 2}, ${0.14 + rand() * 0.22})`;
      cCtx.beginPath();
      cCtx.arc(x, y, r, 0, Math.PI * 2);
      cCtx.fill();

      const bTone = 96 + Math.floor(rand() * 72);
      bCtx.fillStyle = `rgba(${bTone}, ${bTone}, ${bTone}, 0.28)`;
      bCtx.fillRect(x, y, r * 1.1, r * 1.1);
    }

    // Subtle poured-formwork horizontal lines
    cCtx.strokeStyle = 'rgba(11, 29, 58, 0.045)';
    cCtx.lineWidth = 1;
    for (let y = 32; y < size; y += 64) {
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(size, y);
      cCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    let seed = 8191;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let y = 0; y < size; y++) {
      const shade = 112 + Math.floor((rand() - 0.5) * 42);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createVernierDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#c82d1e';
    ctx.fillRect(0, 0, width, height);

    // Subtle anodized bands
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(0, 0, width, 12);
    ctx.fillRect(0, height - 12, width, 12);

    // White engraved vernier ticks
    ctx.strokeStyle = 'rgba(255, 250, 246, 0.92)';
    const ticks = 96;
    for (let i = 0; i < ticks; i++) {
      const x = (i / ticks) * width;
      const major = i % 12 === 0;
      const mid = i % 6 === 0;
      ctx.lineWidth = major ? 3 : mid ? 2 : 1.25;
      const len = major ? 42 : mid ? 28 : 16;
      ctx.beginPath();
      ctx.moveTo(x, height - 14);
      ctx.lineTo(x, height - 14 - len);
      ctx.stroke();

      if (major) {
        ctx.fillStyle = 'rgba(255, 250, 246, 0.94)';
        ctx.font = '600 18px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        const label = `${Math.round((i / ticks) * 360)}`;
        ctx.fillText(label, x, 46);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createOctagonShape(radius: number, cornerChamfer: number): THREE.Shape {
  const shape = new THREE.Shape();
  const sides = 8;
  const step = (Math.PI * 2) / sides;
  const offset = step * 0.5;
  for (let i = 0; i < sides; i++) {
    const a = i * step + offset;
    const x = Math.cos(a) * (radius - cornerChamfer * 0.15);
    const y = Math.sin(a) * (radius - cornerChamfer * 0.15);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createApertureRingShape(outerR: number, innerR: number): THREE.Shape {
  const outer = new THREE.Shape();
  outer.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  outer.holes.push(hole);
  return outer;
}

/**
 * Builds the 12-part Sculta-style precision acoustic condenser monolith.
 * Centered on X=0, Z=0 with bottom resting flush at Y=0.
 */
export function buildScultaAcousticAssembly(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): ScultaAcousticAssembly {
  const root = new THREE.Group();
  root.name = 'voxshield_sculta_monolith';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const cadEdgeLines: THREE.LineSegments[] = [];
  const parts: ScultaPartEntry[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Procedural PBR textures
  const concreteTex = createConcreteTextures(maxAnisotropy);
  textures.push(concreteTex.map, concreteTex.bumpMap);

  const brushedTex = createBrushedMetalTexture(maxAnisotropy);
  textures.push(brushedTex);

  const vernierTex = createVernierDialTexture(maxAnisotropy);
  textures.push(vernierTex);

  // Material library (strong roughness contrast >= 0.25 between adjacent solids)
  const concreteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9dddc,
      map: concreteTex.map,
      bumpMap: concreteTex.bumpMap,
      bumpScale: 0.025,
      roughness: 0.92,
      metalness: 0.02,
    })
  );

  const sapphireSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b1d3a,
      roughnessMap: brushedTex,
      roughness: 0.34,
      metalness: 0.84,
      clearcoat: 0.3,
      clearcoatRoughness: 0.25,
    })
  );

  const darkGraphiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x182538,
      roughness: 0.56,
      metalness: 0.62,
    })
  );

  const brightSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc2cbd6,
      roughnessMap: brushedTex,
      roughness: 0.24,
      metalness: 0.94,
    })
  );

  const copperCoilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb96a42,
      roughness: 0.32,
      metalness: 0.9,
    })
  );

  const goldDiaphragmMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9b36c,
      roughness: 0.18,
      metalness: 0.96,
      clearcoat: 0.4,
      clearcoatRoughness: 0.15,
    })
  );

  const calibrationMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: vernierTex,
      roughness: 0.32,
      metalness: 0.42,
    })
  );

  const vermilionSolidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc82d1e,
      roughness: 0.36,
      metalness: 0.32,
    })
  );

  const opticalGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f8fc,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.98,
      ior: 1.52,
      thickness: 0.75,
      attenuationColor: new THREE.Color(0xcce0f5),
      attenuationDistance: 2.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: false,
    })
  );

  const edgeLineMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x0b1d3a,
      transparent: true,
      opacity: 0.0,
    })
  );

  const addCadEdges = (mesh: THREE.Mesh, thresholdDeg = 28) => {
    const edges = trackGeo(new THREE.EdgesGeometry(mesh.geometry, thresholdDeg));
    const lines = new THREE.LineSegments(edges, edgeLineMat);
    lines.renderOrder = 6;
    mesh.add(lines);
    cadEdgeLines.push(lines);
  };

  const registerPart = (
    id: string,
    label: string,
    group: THREE.Object3D,
    baseY: number,
    explodeOffsetY: number,
    explodeSpinY = 0
  ) => {
    group.name = id;
    group.position.y = baseY;
    root.add(group);
    parts.push({ id, label, group, baseY, explodeOffsetY, explodeSpinY });
  };

  // ------------------------------------------------------------------
  // 1. Isolation Feet (4x InstancedMesh under plinth, resting at Y=0)
  // ------------------------------------------------------------------
  const feetGroup = new THREE.Group();
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 24));
  const feetMesh = new THREE.InstancedMesh(footGeo, brightSteelMat, 4);
  feetMesh.castShadow = !isSoftwareGl;
  feetMesh.receiveShadow = !isSoftwareGl;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    dummy.position.set(Math.cos(angle) * 1.18, 0.07, Math.sin(angle) * 1.18);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    feetMesh.setMatrixAt(i, dummy.matrix);
  }
  feetMesh.instanceMatrix.needsUpdate = true;
  feetMesh.computeBoundingSphere();
  feetGroup.add(feetMesh);
  registerPart('isolation_feet', 'Isolation Feet', feetGroup, 0, -0.55, 0);

  // ------------------------------------------------------------------
  // 2. Cast-Concrete Octagonal Plinth (beveled ExtrudeGeometry)
  // ------------------------------------------------------------------
  const plinthGroup = new THREE.Group();
  const plinthShape = createOctagonShape(1.52, 0.12);
  const plinthGeo = trackGeo(
    new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.07,
      bevelSegments: 4,
    })
  );
  plinthGeo.rotateX(-Math.PI / 2);
  const plinthMesh = new THREE.Mesh(plinthGeo, concreteMat);
  plinthMesh.position.y = 0.07;
  plinthMesh.castShadow = !isSoftwareGl;
  plinthMesh.receiveShadow = !isSoftwareGl;
  addCadEdges(plinthMesh, 22);
  plinthGroup.add(plinthMesh);

  // Stepped collar trim seated on top of plinth
  const collarRingGeo = trackGeo(new THREE.CylinderGeometry(1.18, 1.28, 0.14, 48));
  const collarRing = new THREE.Mesh(collarRingGeo, darkGraphiteMat);
  collarRing.position.y = 0.62;
  collarRing.castShadow = !isSoftwareGl;
  collarRing.receiveShadow = !isSoftwareGl;
  plinthGroup.add(collarRing);

  registerPart('base_plinth', 'Cast Concrete Plinth', plinthGroup, 0.14, -0.25, 0.08);

  // ------------------------------------------------------------------
  // 3. Lower Machined Sapphire Chassis Shell (LatheGeometry)
  // ------------------------------------------------------------------
  const chassisGroup = new THREE.Group();
  const chassisProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.06, 0.0),
    new THREE.Vector2(1.12, 0.08),
    new THREE.Vector2(1.12, 0.56),
    new THREE.Vector2(1.02, 0.68),
    new THREE.Vector2(1.02, 1.04),
    new THREE.Vector2(0.94, 1.12),
    new THREE.Vector2(0.76, 1.12),
    new THREE.Vector2(0.76, 0.9),
    new THREE.Vector2(0.0, 0.9),
  ];
  const chassisGeo = trackGeo(new THREE.LatheGeometry(chassisProfile, 56));
  const chassisMesh = new THREE.Mesh(chassisGeo, sapphireSteelMat);
  chassisMesh.castShadow = !isSoftwareGl;
  chassisMesh.receiveShadow = !isSoftwareGl;
  addCadEdges(chassisMesh, 30);
  chassisGroup.add(chassisMesh);

  // Recessed base socket fasteners (8 hex bolts via InstancedMesh)
  const boltGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 6));
  const boltsMesh = new THREE.InstancedMesh(boltGeo, brightSteelMat, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.03, 0.59, Math.sin(a) * 1.03);
    dummy.rotation.set(0, a, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    boltsMesh.setMatrixAt(i, dummy.matrix);
  }
  boltsMesh.instanceMatrix.needsUpdate = true;
  boltsMesh.computeBoundingSphere();
  chassisGroup.add(boltsMesh);

  registerPart('chassis_shell', 'Sapphire Housing', chassisGroup, 0.82, 0.12, -0.18);

  // ------------------------------------------------------------------
  // 4. Front Beveled Dipole Aperture Frame (ExtrudeGeometry with cut hole)
  // ------------------------------------------------------------------
  const apertureGroup = new THREE.Group();
  const apertureShape = createApertureRingShape(0.42, 0.28);
  const apertureGeo = trackGeo(
    new THREE.ExtrudeGeometry(apertureShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 36,
    })
  );
  const apertureMesh = new THREE.Mesh(apertureGeo, brightSteelMat);
  apertureMesh.position.set(0, 0.48, 0.99);
  apertureMesh.castShadow = !isSoftwareGl;
  apertureGroup.add(apertureMesh);

  // Dark acoustic grille backing inside port
  const portBackGeo = trackGeo(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 32));
  portBackGeo.rotateX(Math.PI / 2);
  const portBack = new THREE.Mesh(portBackGeo, darkGraphiteMat);
  portBack.position.set(0, 0.48, 1.02);
  apertureGroup.add(portBack);

  registerPart('aperture_frame', 'Dipole Port Frame', apertureGroup, 0.82, 0.12, 0.22);

  // ------------------------------------------------------------------
  // 5. Internal Forged Copper Magnetic Core & Voice Coil
  // ------------------------------------------------------------------
  const coreGroup = new THREE.Group();
  const spindleGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 1.45, 36));
  const spindle = new THREE.Mesh(spindleGeo, darkGraphiteMat);
  spindle.position.y = 0.72;
  spindle.castShadow = !isSoftwareGl;
  coreGroup.add(spindle);

  // Copper coil rings (5 stacked toroids)
  const coilGeo = trackGeo(new THREE.TorusGeometry(0.38, 0.065, 16, 48));
  coilGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const coil = new THREE.Mesh(coilGeo, copperCoilMat);
    coil.position.y = 0.28 + i * 0.18;
    coil.castShadow = !isSoftwareGl;
    coreGroup.add(coil);
  }

  // Gold-titanium acoustic diaphragm disc
  const diaphragmGeo = trackGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.055, 48));
  const diaphragmMesh = new THREE.Mesh(diaphragmGeo, goldDiaphragmMat);
  diaphragmMesh.position.y = 1.24;
  diaphragmMesh.castShadow = !isSoftwareGl;
  addCadEdges(diaphragmMesh, 35);
  coreGroup.add(diaphragmMesh);

  // Concentric acoustic tension ring on diaphragm
  const tensionGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.022, 12, 48));
  tensionGeo.rotateX(Math.PI / 2);
  const tensionRing = new THREE.Mesh(tensionGeo, brightSteelMat);
  tensionRing.position.y = 1.28;
  coreGroup.add(tensionRing);

  registerPart('sapphire_core_coil', 'Voice-Coil Transducer', coreGroup, 1.72, 0.85, 0.55);

  // ------------------------------------------------------------------
  // 6. Signature Signal Vermilion Calibration Vernier Ring + Needle
  // ------------------------------------------------------------------
  const calibGroup = new THREE.Group();
  const calibGeo = trackGeo(new THREE.CylinderGeometry(1.06, 1.06, 0.24, 64, 1, false));
  const calibRing = new THREE.Mesh(calibGeo, calibrationMaterial);
  calibRing.castShadow = !isSoftwareGl;
  calibRing.receiveShadow = !isSoftwareGl;
  calibGroup.add(calibRing);

  // Chamfered metal lip above/below dial
  const lipGeo = trackGeo(new THREE.TorusGeometry(1.055, 0.028, 12, 64));
  lipGeo.rotateX(Math.PI / 2);
  const lipTop = new THREE.Mesh(lipGeo, brightSteelMat);
  lipTop.position.y = 0.125;
  const lipBot = new THREE.Mesh(lipGeo, brightSteelMat);
  lipBot.position.y = -0.125;
  calibGroup.add(lipTop, lipBot);

  // Articulated phase indicator needle pivot (moves with threatMode)
  const needlePivot = new THREE.Group();
  needlePivot.position.y = 0.14;
  const needleArmGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.06, 0.34));
  const needleArm = new THREE.Mesh(needleArmGeo, vermilionSolidMat);
  needleArm.position.set(0, 0, 1.02);
  needlePivot.add(needleArm);

  const needleTipGeo = trackGeo(new THREE.ConeGeometry(0.05, 0.14, 12));
  needleTipGeo.rotateX(Math.PI / 2);
  const needleTip = new THREE.Mesh(needleTipGeo, brightSteelMat);
  needleTip.position.set(0, 0, 1.22);
  needlePivot.add(needleTip);
  calibGroup.add(needlePivot);

  registerPart('calibration_ring', 'Vermilion Vernier Ring', calibGroup, 2.02, 1.38, -0.7);

  // ------------------------------------------------------------------
  // 7. Radial Acoustic Baffle Louver Array (24x InstancedMesh)
  // ------------------------------------------------------------------
  const baffleGroup = new THREE.Group();
  const finGeo = trackGeo(new THREE.BoxGeometry(0.038, 1.48, 0.24));
  const baffleCount = 24;
  const baffleRing = new THREE.InstancedMesh(finGeo, sapphireSteelMat, baffleCount);
  baffleRing.castShadow = !isSoftwareGl;
  baffleRing.receiveShadow = !isSoftwareGl;
  for (let i = 0; i < baffleCount; i++) {
    const angle = (i / baffleCount) * Math.PI * 2;
    const radius = 0.88;
    dummy.position.set(Math.cos(angle) * radius, 0.78, Math.sin(angle) * radius);
    dummy.rotation.set(0, -angle + Math.PI / 2, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    baffleRing.setMatrixAt(i, dummy.matrix);
  }
  baffleRing.instanceMatrix.needsUpdate = true;
  baffleRing.computeBoundingSphere();
  baffleGroup.add(baffleRing);

  // Upper & lower cage retaining hoops
  const hoopGeo = trackGeo(new THREE.TorusGeometry(0.92, 0.032, 14, 64));
  hoopGeo.rotateX(Math.PI / 2);
  const lowerHoop = new THREE.Mesh(hoopGeo, brightSteelMat);
  lowerHoop.position.y = 0.06;
  const upperHoop = new THREE.Mesh(hoopGeo, brightSteelMat);
  upperHoop.position.y = 1.5;
  baffleGroup.add(lowerHoop, upperHoop);

  registerPart('acoustic_baffle_fins', 'Radial Louver Cage', baffleGroup, 2.16, 1.98, 0.36);

  // ------------------------------------------------------------------
  // 8. Fluted Optical Borosilicate Glass Resonator Dome
  // ------------------------------------------------------------------
  const glassGroup = new THREE.Group();
  const domeProfile = [
    new THREE.Vector2(0.0, 1.88),
    new THREE.Vector2(0.32, 1.86),
    new THREE.Vector2(0.64, 1.72),
    new THREE.Vector2(0.92, 1.46),
    new THREE.Vector2(1.01, 1.15),
    new THREE.Vector2(1.01, 0.0),
    new THREE.Vector2(0.94, 0.0),
    new THREE.Vector2(0.94, 1.15),
    new THREE.Vector2(0.86, 1.42),
    new THREE.Vector2(0.58, 1.66),
    new THREE.Vector2(0.26, 1.79),
    new THREE.Vector2(0.0, 1.81),
  ];
  const domeGeo = trackGeo(new THREE.LatheGeometry(domeProfile, 48));
  const domeMesh = new THREE.Mesh(domeGeo, opticalGlassMat);
  domeMesh.renderOrder = 4;
  addCadEdges(domeMesh, 38);
  glassGroup.add(domeMesh);

  registerPart('glass_resonator_dome', 'Optical Glass Dome', glassGroup, 2.12, 2.85, -0.25);

  // ------------------------------------------------------------------
  // 9. Stepped Bevel Crown Cap + Finial Pin
  // ------------------------------------------------------------------
  const crownGroup = new THREE.Group();
  const crownProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.05, 0.0),
    new THREE.Vector2(1.09, 0.06),
    new THREE.Vector2(1.04, 0.16),
    new THREE.Vector2(0.76, 0.24),
    new THREE.Vector2(0.42, 0.28),
    new THREE.Vector2(0.34, 0.36),
    new THREE.Vector2(0.0, 0.36),
  ];
  const crownGeo = trackGeo(new THREE.LatheGeometry(crownProfile, 56));
  const crownMesh = new THREE.Mesh(crownGeo, sapphireSteelMat);
  crownMesh.castShadow = !isSoftwareGl;
  crownMesh.receiveShadow = !isSoftwareGl;
  addCadEdges(crownMesh, 26);
  crownGroup.add(crownMesh);

  // Vermilion recessed crown datum pin
  const pinGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 24));
  const pinMesh = new THREE.Mesh(pinGeo, vermilionSolidMat);
  pinMesh.position.y = 0.4;
  crownGroup.add(pinMesh);

  registerPart('top_bevel_crown', 'Bevel Crown Cap', crownGroup, 3.68, 3.72, 0.42);

  // Normalize vertical center slightly for balanced camera framing
  const wrapper = new THREE.Group();
  wrapper.name = 'voxshield_sculta_centered_root';
  root.position.y = -2.0;
  wrapper.add(root);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    root: wrapper,
    parts,
    needlePivot,
    diaphragmMesh,
    baffleRing,
    cadEdgeLines,
    calibrationMaterial,
    dispose,
  };
}
