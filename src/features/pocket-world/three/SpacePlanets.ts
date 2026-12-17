import * as THREE from 'three';
import { ThemeRingStyle, WORLD_THEMES, WorldThemeId } from '../types/themes';
import { PlanetRingOverride, SpacePlanetState } from '../types/world';

const UP_VEC = new THREE.Vector3(0, 1, 0);

function pseudoNoise3D(x: number, y: number, z: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

export function disposeHierarchy(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if ((obj as THREE.Line).geometry) {
      (obj as THREE.Line).geometry.dispose();
    }
    if ((obj as THREE.Sprite).material) {
      const sm = (obj as THREE.Sprite).material as THREE.SpriteMaterial;
      sm.map?.dispose();
      sm.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

function createAxisLabelSprite(text: string, colorHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 128, 64);
  ctx.fillStyle = 'rgba(20, 18, 28, 0.72)';
  ctx.beginPath();
  ctx.roundRect(14, 10, 100, 44, 12);
  ctx.fill();

  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#fff9f0';
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.85, 0.42, 1);
  return sprite;
}

export interface CoordinateGridHandles {
  group: THREE.Group;
  placementPreviewGroup: THREE.Group;
  updatePlacementPreview: (
    visible: boolean,
    x: number,
    y: number,
    z: number,
    radius: number,
    colorHex: string,
  ) => void;
}

export function createCoordinateSpaceGrid(): CoordinateGridHandles {
  const group = new THREE.Group();
  const extent = 12;

  // 1. XZ Equatorial Coordinate Plane Grid
  const gridPoints: number[] = [];
  for (let i = -extent; i <= extent; i += 2) {
    // Lines parallel to Z
    gridPoints.push(i, 0, -extent, i, 0, extent);
    // Lines parallel to X
    gridPoints.push(-extent, 0, i, extent, 0, i);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(gridPoints, 3),
  );
  const gridMat = new THREE.LineBasicMaterial({
    color: '#c7d2e8',
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const gridLines = new THREE.LineSegments(gridGeo, gridMat);
  gridLines.renderOrder = 1;
  group.add(gridLines);

  // Origin reference circle around (0,0,0) terrarium
  const originRing = new THREE.Mesh(
    new THREE.RingGeometry(1.68, 1.72, 64),
    new THREE.MeshBasicMaterial({
      color: '#ffe3a3',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  originRing.rotation.x = -Math.PI / 2;
  group.add(originRing);

  // 2. X, Y, Z Colored Axes with Tick Marks, Arrow Cones, and Labels
  const addAxis = (
    axis: 'x' | 'y' | 'z',
    colorHex: string,
    posLabel: string,
    negLabel: string,
  ) => {
    const dir = new THREE.Vector3(
      axis === 'x' ? 1 : 0,
      axis === 'y' ? 1 : 0,
      axis === 'z' ? 1 : 0,
    );
    const axisLen = 12.2;
    const pts = [
      dir.clone().multiplyScalar(-axisLen),
      dir.clone().multiplyScalar(axisLen),
    ];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const lineMat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    group.add(new THREE.Line(lineGeo, lineMat));

    // Arrowhead cone at positive end
    const coneGeo = new THREE.ConeGeometry(0.11, 0.32, 12);
    const coneMat = new THREE.MeshBasicMaterial({ color: colorHex });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.copy(dir).multiplyScalar(axisLen);
    cone.quaternion.setFromUnitVectors(UP_VEC, dir);
    group.add(cone);

    // Tick marks every 2 units (excluding 0)
    const tickMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.65,
    });
    const tickGeo = new THREE.SphereGeometry(0.04, 8, 8);
    for (let u = -10; u <= 10; u += 2) {
      if (u === 0) continue;
      const tick = new THREE.Mesh(tickGeo, tickMat);
      tick.position.copy(dir).multiplyScalar(u);
      group.add(tick);
    }

    const posSprite = createAxisLabelSprite(posLabel, colorHex);
    posSprite.position.copy(dir).multiplyScalar(axisLen + 0.65);
    group.add(posSprite);

    const negSprite = createAxisLabelSprite(negLabel, colorHex);
    negSprite.position.copy(dir).multiplyScalar(-(axisLen + 0.55));
    group.add(negSprite);
  };

  addAxis('x', '#f26d6d', '+X', '-X');
  addAxis('y', '#59cf7d', '+Y', '-Y');
  addAxis('z', '#5ba6ff', '+Z', '-Z');

  // 3. Interactive Ghost Placement Reticle
  const placementPreviewGroup = new THREE.Group();
  placementPreviewGroup.visible = false;

  const ghostSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.75, 2),
    new THREE.MeshBasicMaterial({
      color: '#a8f0b8',
      wireframe: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    }),
  );
  ghostSphere.name = 'ghostSphere';
  placementPreviewGroup.add(ghostSphere);

  const ghostBaseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.32, 32),
    new THREE.MeshBasicMaterial({
      color: '#a8f0b8',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  );
  ghostBaseRing.rotation.x = -Math.PI / 2;
  ghostBaseRing.name = 'ghostBaseRing';
  placementPreviewGroup.add(ghostBaseRing);

  const stemGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -1, 0),
  ]);
  const stemMat = new THREE.LineBasicMaterial({
    color: '#ffe599',
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  const stemLine = new THREE.Line(stemGeo, stemMat);
  stemLine.name = 'ghostStemLine';
  placementPreviewGroup.add(stemLine);

  group.add(placementPreviewGroup);

  const updatePlacementPreview = (
    visible: boolean,
    x: number,
    y: number,
    z: number,
    radius: number,
    colorHex: string,
  ) => {
    placementPreviewGroup.visible = visible;
    if (!visible) return;
    placementPreviewGroup.position.set(x, y, z);

    const sphere = placementPreviewGroup.getObjectByName(
      'ghostSphere',
    ) as THREE.Mesh | undefined;
    if (sphere) {
      sphere.scale.setScalar(radius);
      (sphere.material as THREE.MeshBasicMaterial).color.set(colorHex);
    }

    const baseRing = placementPreviewGroup.getObjectByName(
      'ghostBaseRing',
    ) as THREE.Mesh | undefined;
    if (baseRing) {
      baseRing.position.set(0, -y, 0);
      baseRing.scale.setScalar(Math.max(0.6, radius));
      (baseRing.material as THREE.MeshBasicMaterial).color.set(colorHex);
    }

    const stem = placementPreviewGroup.getObjectByName('ghostStemLine') as
      | THREE.Line
      | undefined;
    if (stem) {
      const posAttr = stem.geometry.attributes.position;
      posAttr.setXYZ(0, 0, 0, 0);
      posAttr.setXYZ(1, 0, -y, 0);
      posAttr.needsUpdate = true;
    }
  };

  return {
    group,
    placementPreviewGroup,
    updatePlacementPreview,
  };
}

export interface SpacePlanetEntity {
  state: SpacePlanetState;
  rootGroup: THREE.Group;
  bodyGroup: THREE.Group;
  ringGroup: THREE.Group;
  moonPivot: THREE.Group;
  selectionRing: THREE.Mesh;
  stemLine: THREE.Line;
  xzMarker: THREE.Mesh;
  hitMeshes: THREE.Object3D[];
  orbitAngle: number;
  orbitRadiusXZ: number;
  rebuildVisuals: (nextState: SpacePlanetState) => void;
  updateTransform: (nextState: SpacePlanetState) => void;
  setFocused: (focused: boolean) => void;
}

function resolveRingStyle(
  themeRing: ThemeRingStyle,
  override: PlanetRingOverride,
): ThemeRingStyle {
  return override === 'auto' ? themeRing : override;
}

function buildPlanetaryRing(
  ringGroup: THREE.Group,
  style: ThemeRingStyle,
  ringColorHex: string,
  zodiacIndex?: number,
) {
  while (ringGroup.children.length > 0) {
    const child = ringGroup.children[0];
    ringGroup.remove(child);
    disposeHierarchy(child);
  }
  ringGroup.rotation.set(0, 0, 0);
  if (style === 'none') return;

  if (style === 'saturn') {
    ringGroup.rotation.set(1.26, 0.24, 0.16);
    const inner = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.05, 56),
      new THREE.MeshBasicMaterial({
        color: ringColorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    );
    const main = new THREE.Mesh(
      new THREE.RingGeometry(1.08, 1.34, 56),
      new THREE.MeshBasicMaterial({
        color: ringColorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    );
    ringGroup.add(inner, main);
  } else if (style === 'ice') {
    ringGroup.rotation.set(0.25, 0.2, 1.35);
    const iceRing = new THREE.Mesh(
      new THREE.RingGeometry(1.02, 1.24, 52),
      new THREE.MeshBasicMaterial({
        color: ringColorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      }),
    );
    ringGroup.add(iceRing);
  } else if (style === 'gold') {
    ringGroup.rotation.set(1.18, -0.28, 0.22);
    const primary = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.012, 8, 56),
      new THREE.MeshStandardMaterial({
        color: ringColorHex,
        emissive: new THREE.Color(ringColorHex),
        emissiveIntensity: 0.35,
        metalness: 0.85,
        roughness: 0.22,
      }),
    );
    ringGroup.add(primary);
  } else if (style === 'zodiac') {
    ringGroup.rotation.set(1.22, 0.18, -0.18);
    const mainRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.14, 0.01, 8, 56),
      new THREE.MeshStandardMaterial({
        color: ringColorHex,
        emissive: new THREE.Color(ringColorHex),
        emissiveIntensity: 0.32,
        metalness: 0.82,
        roughness: 0.24,
      }),
    );
    ringGroup.add(mainRing);

    const starNormalGeo = new THREE.OctahedronGeometry(0.02, 0);
    const starActiveGeo = new THREE.OctahedronGeometry(0.04, 0);
    const starNormalMat = new THREE.MeshBasicMaterial({ color: '#ffe89c' });
    const starActiveMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const isActive = zodiacIndex === i;
      const node = new THREE.Mesh(
        isActive ? starActiveGeo.clone() : starNormalGeo.clone(),
        isActive ? starActiveMat.clone() : starNormalMat.clone(),
      );
      node.position.set(Math.cos(a) * 1.14, Math.sin(a) * 1.14, 0);
      ringGroup.add(node);
    }
    starNormalGeo.dispose();
    starActiveGeo.dispose();
    starNormalMat.dispose();
    starActiveMat.dispose();
  }
}

function getThemeDef(themeId: WorldThemeId) {
  return WORLD_THEMES.find((t) => t.id === themeId) ?? WORLD_THEMES[0];
}

export function createSpacePlanetEntity(
  initialState: SpacePlanetState,
): SpacePlanetEntity {
  const rootGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const ringGroup = new THREE.Group();
  const moonPivot = new THREE.Group();

  rootGroup.add(bodyGroup);
  bodyGroup.add(ringGroup);
  bodyGroup.add(moonPivot);

  // Vertical X,Z projection stem down to Y=0 plane
  const stemGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -initialState.y, 0),
  ]);
  const stemMat = new THREE.LineBasicMaterial({
    color: '#d9ccb8',
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const stemLine = new THREE.Line(stemGeo, stemMat);
  rootGroup.add(stemLine);

  const xzMarker = new THREE.Mesh(
    new THREE.RingGeometry(0.14, 0.21, 24),
    new THREE.MeshBasicMaterial({
      color: '#d9ccb8',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  );
  xzMarker.rotation.x = -Math.PI / 2;
  rootGroup.add(xzMarker);

  // Selection / Focus Highlight Ring
  const selectionRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.014, 8, 56),
    new THREE.MeshBasicMaterial({
      color: '#fff2a6',
      transparent: true,
      opacity: 0.9,
    }),
  );
  selectionRing.rotation.x = Math.PI / 2;
  selectionRing.visible = false;
  bodyGroup.add(selectionRing);

  // Companion moonlet
  const moonMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.085, 1),
    new THREE.MeshStandardMaterial({
      color: '#e6ebf5',
      roughness: 0.78,
      flatShading: true,
    }),
  );
  moonMesh.position.set(1.08, 0.14, 0);
  moonPivot.rotation.set(0.28, 0, 0.18);
  moonPivot.add(moonMesh);

  let terrainMesh: THREE.Mesh | null = null;
  let waterMesh: THREE.Mesh | null = null;
  let atmoMesh: THREE.Mesh | null = null;
  const hitMeshes: THREE.Object3D[] = [];

  let currentState: SpacePlanetState = { ...initialState };

  let entity!: SpacePlanetEntity;

  const rebuildVisuals = (nextState: SpacePlanetState) => {
    currentState = { ...nextState };
    if (entity) entity.state = currentState;
    const theme = getThemeDef(nextState.themeId);
    const pal = theme.terrain;
    const seed = nextState.seed || 1;
    const seaLevel = 0.74;

    if (terrainMesh) {
      bodyGroup.remove(terrainMesh);
      disposeHierarchy(terrainMesh);
      terrainMesh = null;
    }
    if (waterMesh) {
      bodyGroup.remove(waterMesh);
      disposeHierarchy(waterMesh);
      waterMesh = null;
    }
    if (atmoMesh) {
      bodyGroup.remove(atmoMesh);
      disposeHierarchy(atmoMesh);
      atmoMesh = null;
    }
    hitMeshes.length = 0;

    // 1. Seeded Faceted Procedural Terrain
    const baseGeo = new THREE.IcosahedronGeometry(1.0, 3);
    const geo = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo;
    baseGeo.dispose();

    const posAttr = geo.attributes.position;
    const vertCount = posAttr.count;
    const facetCount = vertCount / 3;
    const colors = new Float32Array(vertCount * 3);

    const v = new THREE.Vector3();
    const sOffX = Math.sin(seed * 1.73) * 3.1;
    const sOffY = Math.cos(seed * 2.41) * 3.1;
    const sOffZ = Math.sin(seed * 3.17) * 3.1;

    const getElevation = (dir: THREE.Vector3) => {
      const n1 =
        Math.sin((dir.x + sOffX) * 3.4 + (dir.y + sOffY) * 2.7) *
        Math.cos((dir.z + sOffZ) * 3.6 - dir.y * 2.1) *
        0.068;
      const n2 =
        Math.sin((dir.x - sOffZ) * 7.8 + dir.z * 6.9) *
        Math.cos((dir.y + sOffX) * 6.4) *
        0.026;
      const poleRidge = Math.max(0, Math.abs(dir.y) - 0.55) * 0.14;
      return 0.745 + n1 + n2 + poleRidge;
    };

    const radii = new Float32Array(vertCount);
    for (let i = 0; i < vertCount; i++) {
      v.fromBufferAttribute(posAttr, i).normalize();
      const r = getElevation(v);
      radii[i] = r;
      posAttr.setXYZ(i, v.x * r, v.y * r, v.z * r);
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();

    const colDeepSand = new THREE.Color(pal.deepSand);
    const colBeachSand = new THREE.Color(pal.beachSand);
    const colWarmSand = new THREE.Color(pal.warmSand);
    const colGrassLight = new THREE.Color(pal.grassLight);
    const colGrassMid = new THREE.Color(pal.grassMid);
    const colGrassDeep = new THREE.Color(pal.grassDeep);
    const colRock = new THREE.Color(pal.rock);
    const colRockDark = new THREE.Color(pal.rockDark);
    const colSnow = new THREE.Color(pal.snow);
    const colSnowShade = new THREE.Color(pal.snowShade);
    const tmpCol = new THREE.Color();
    const fCenter = new THREE.Vector3();

    for (let f = 0; f < facetCount; f++) {
      const i0 = f * 3;
      const i1 = f * 3 + 1;
      const i2 = f * 3 + 2;
      const avgR = (radii[i0] + radii[i1] + radii[i2]) / 3;
      const maxR = Math.max(radii[i0], radii[i1], radii[i2]);

      fCenter
        .set(
          posAttr.getX(i0) + posAttr.getX(i1) + posAttr.getX(i2),
          posAttr.getY(i0) + posAttr.getY(i1) + posAttr.getY(i2),
          posAttr.getZ(i0) + posAttr.getZ(i1) + posAttr.getZ(i2),
        )
        .normalize();
      const nSeed = pseudoNoise3D(
        fCenter.x * 11.3 + seed,
        fCenter.y * 11.3,
        fCenter.z * 11.3,
      );

      if (avgR < seaLevel - 0.008) {
        tmpCol.copy(colDeepSand);
      } else if (avgR < seaLevel + 0.015) {
        tmpCol.copy(nSeed > 0.5 ? colBeachSand : colWarmSand);
      } else if (maxR > 0.845 || (Math.abs(fCenter.y) > 0.7 && avgR > 0.8)) {
        tmpCol.copy(nSeed > 0.45 ? colSnow : colSnowShade);
      } else if (avgR > 0.808) {
        tmpCol.copy(nSeed > 0.5 ? colRock : colRockDark);
      } else {
        const hNorm =
          (avgR - (seaLevel + 0.015)) / (0.808 - (seaLevel + 0.015)) +
          (nSeed - 0.5) * 0.25;
        if (hNorm < 0.34) tmpCol.copy(colGrassLight);
        else if (hNorm < 0.68) tmpCol.copy(colGrassMid);
        else tmpCol.copy(colGrassDeep);
      }

      if (pal.baseSnowCover > 0.01 && avgR >= seaLevel) {
        const snowAmt = THREE.MathUtils.clamp(
          pal.baseSnowCover * (0.7 + nSeed * 0.45),
          0,
          1,
        );
        tmpCol.lerp(nSeed > 0.45 ? colSnow : colSnowShade, snowAmt * 0.9);
      }

      for (let k = 0; k < 3; k++) {
        colors[(i0 + k) * 3] = tmpCol.r;
        colors[(i0 + k) * 3 + 1] = tmpCol.g;
        colors[(i0 + k) * 3 + 2] = tmpCol.b;
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    terrainMesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: pal.roughness,
        metalness: pal.metalness,
      }),
    );
    terrainMesh.castShadow = true;
    terrainMesh.receiveShadow = true;
    terrainMesh.userData.spacePlanetId = nextState.id;
    bodyGroup.add(terrainMesh);
    hitMeshes.push(terrainMesh);

    // 2. Faceted Ocean / Lava / Ice Sphere
    const waterGeo = new THREE.IcosahedronGeometry(seaLevel, 3);
    waterMesh = new THREE.Mesh(
      waterGeo,
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(pal.waterMid),
        flatShading: true,
        transparent: true,
        opacity: pal.waterOpacity,
        roughness: pal.waterRoughness,
        metalness: pal.waterMetalness,
        emissive: new THREE.Color(pal.waterEmissive),
        emissiveIntensity: pal.waterEmissiveIntensity,
        clearcoat: 0.5,
      }),
    );
    waterMesh.userData.spacePlanetId = nextState.id;
    bodyGroup.add(waterMesh);
    hitMeshes.push(waterMesh);

    // 3. Soft Outer Atmosphere Shell
    atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 28, 20),
      new THREE.MeshBasicMaterial({
        color: theme.glassTint,
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    bodyGroup.add(atmoMesh);

    // 4. Planetary Rings / Zodiac Astrolabe
    const ringStyle = resolveRingStyle(theme.ringStyle, nextState.ringOverride);
    buildPlanetaryRing(ringGroup, ringStyle, theme.ringColor, theme.zodiacIndex);

    // Update XZ stem color to match theme accent
    (stemLine.material as THREE.LineBasicMaterial).color.set(theme.swatches[1]);
    (xzMarker.material as THREE.MeshBasicMaterial).color.set(theme.swatches[0]);

    updateTransform(nextState);
  };

  const updateTransform = (nextState: SpacePlanetState) => {
    currentState = { ...nextState };
    if (entity) {
      entity.state = currentState;
      entity.orbitAngle = Math.atan2(nextState.z, nextState.x);
      entity.orbitRadiusXZ = Math.hypot(nextState.x, nextState.z);
    }
    rootGroup.position.set(nextState.x, nextState.y, nextState.z);
    bodyGroup.scale.setScalar(nextState.radius);

    const stemAttr = stemLine.geometry.attributes.position;
    stemAttr.setXYZ(0, 0, 0, 0);
    stemAttr.setXYZ(1, 0, -nextState.y, 0);
    stemAttr.needsUpdate = true;

    xzMarker.position.set(0, -nextState.y, 0);
    xzMarker.scale.setScalar(Math.max(0.55, nextState.radius));
  };

  const setFocused = (focused: boolean) => {
    selectionRing.visible = focused;
    (stemLine.material as THREE.LineBasicMaterial).opacity = focused
      ? 0.85
      : 0.42;
    (xzMarker.material as THREE.MeshBasicMaterial).opacity = focused
      ? 0.85
      : 0.48;
  };

  entity = {
    state: currentState,
    rootGroup,
    bodyGroup,
    ringGroup,
    moonPivot,
    selectionRing,
    stemLine,
    xzMarker,
    hitMeshes,
    orbitAngle: Math.atan2(initialState.z, initialState.x),
    orbitRadiusXZ: Math.hypot(initialState.x, initialState.z),
    rebuildVisuals,
    updateTransform,
    setFocused,
  };

  rebuildVisuals(initialState);
  return entity;
}
