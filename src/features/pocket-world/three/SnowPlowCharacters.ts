import * as THREE from 'three';
import {
  BossPhase,
  BossState,
  CargoType,
  PlowEmoteType,
  SNOW_PLOW_CHARACTERS,
  SnowNodeState,
  SnowPlowCharacterDef,
  SnowPlowCharacterId,
} from '../types/multiplayer';

export interface SnowPlowEntity {
  id: string;
  isSelf: boolean;
  characterId: SnowPlowCharacterId;
  name: string;
  snowCleared: number;
  cargoMass: number;
  cargoType: CargoType;
  mesh: THREE.Group;
  rigGroup: THREE.Group;
  bladePivot: THREE.Group;
  brushRoller: THREE.Object3D | null;
  beaconPivot: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMats: THREE.MeshStandardMaterial[];
  scarfTail: THREE.Object3D;
  cargoBallPivot: THREE.Group;
  cargoBallMesh: THREE.Mesh;
  cargoBallMat: THREE.MeshStandardMaterial;
  cargoFlecksMesh: THREE.Mesh;
  cargoFlecksMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
  labelTexture: THREE.CanvasTexture;
  emoteSprite: THREE.Sprite;
  emoteTexture: THREE.CanvasTexture;
  dir: THREE.Vector3;
  targetDir: THREE.Vector3;
  yaw: number;
  targetYaw: number;
  speed: number;
  plowActive: boolean;
  boostActive: boolean;
  emote: PlowEmoteType | null;
  emoteUntil: number;
  wheelAngle: number;
  bouncePhase: number;
  snowTrailTimer: number;
  cargoVisualScale: number;
  updateLabel: (name: string, snowCleared: number, isSelf: boolean) => void;
  setEmote: (emote: PlowEmoteType | null, emoteUntil: number) => void;
  rebuildSkin: (
    characterId: SnowPlowCharacterId,
    name: string,
    snowCleared: number,
    isSelf: boolean,
  ) => void;
  dispose: () => void;
}

export interface SnowNodeEntity {
  state: SnowNodeState;
  dir: THREE.Vector3;
  mesh: THREE.Group;
  gemMesh: THREE.Mesh | null;
  scaleFactor: number;
  phase: number;
}

export interface BossEntity {
  state: BossState;
  dir: THREE.Vector3;
  targetDir: THREE.Vector3;
  yaw: number;
  targetYaw: number;
  mesh: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  eyeMats: THREE.MeshStandardMaterial[];
  coreMat: THREE.MeshStandardMaterial;
  auraRing: THREE.Mesh;
  hpSprite: THREE.Sprite;
  hpCanvas: HTMLCanvasElement;
  hpTexture: THREE.CanvasTexture;
  hitFlashTimer: number;
  walkPhase: number;
  updateHpBar: (boss: BossState) => void;
  dispose: () => void;
}

export interface CargoProjectileEntity {
  mesh: THREE.Group;
  fromDir: THREE.Vector3;
  toDir: THREE.Vector3;
  age: number;
  duration: number;
  cargoType: CargoType;
}

function getCharDef(id: SnowPlowCharacterId): SnowPlowCharacterDef {
  return (
    SNOW_PLOW_CHARACTERS.find((c) => c.id === id) ?? SNOW_PLOW_CHARACTERS[0]
  );
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function renderLabelCanvas(
  canvas: HTMLCanvasElement,
  name: string,
  snowCleared: number,
  isSelf: boolean,
  accentColor: string,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const label = `${name} · ${snowCleared}❄`;
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  const textWidth = Math.min(canvas.width - 36, ctx.measureText(label).width);
  const boxW = Math.max(110, textWidth + 32);
  const boxH = 44;
  const x = (canvas.width - boxW) / 2;
  const y = (canvas.height - boxH) / 2;

  ctx.fillStyle = isSelf ? 'rgba(35, 69, 30, 0.92)' : 'rgba(42, 34, 28, 0.88)';
  drawRoundedRect(ctx, x, y, boxW, boxH, 12);
  ctx.fill();

  ctx.lineWidth = isSelf ? 3 : 2;
  ctx.strokeStyle = isSelf ? '#a6cfa0' : accentColor;
  ctx.stroke();

  ctx.fillStyle = '#fffaf2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1, boxW - 20);
}

function renderEmoteCanvas(
  canvas: HTMLCanvasElement,
  emote: PlowEmoteType | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!emote) return;

  const glyph =
    emote === 'wave' ? '👋' : emote === 'sparkle' ? '✨' : '📣';

  ctx.fillStyle = 'rgba(255, 250, 240, 0.96)';
  drawRoundedRect(ctx, 18, 12, 92, 68, 22);
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d99a4a';
  ctx.stroke();

  ctx.font = '38px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, 64, 48);
}

function renderBossHpCanvas(canvas: HTMLCanvasElement, boss: BossState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawRoundedRect(ctx, 16, 12, 352, 68, 16);
  ctx.fillStyle = 'rgba(28, 22, 34, 0.92)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = boss.phase === 'enraged' ? '#ff6b6b' : '#7dd3fc';
  ctx.stroke();

  ctx.font = '700 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#fffaf2';
  ctx.textAlign = 'center';
  ctx.fillText(
    `❄️ ${boss.name} · ${boss.hp}/${boss.maxHp}`,
    canvas.width / 2,
    36,
  );

  // Bar background
  drawRoundedRect(ctx, 36, 52, 312, 16, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fill();

  const ratio = Math.max(0, Math.min(1, boss.hp / Math.max(1, boss.maxHp)));
  if (ratio > 0) {
    drawRoundedRect(ctx, 36, 52, Math.max(12, 312 * ratio), 16, 8);
    ctx.fillStyle =
      boss.phase === 'enraged'
        ? '#ef4444'
        : ratio < 0.6
          ? '#f59e0b'
          : '#38bdf8';
    ctx.fill();
  }
}

function disposeGroup(group: THREE.Object3D) {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

function buildRigVisuals(
  rigGroup: THREE.Group,
  def: SnowPlowCharacterDef,
  characterId: SnowPlowCharacterId,
) {
  while (rigGroup.children.length > 0) {
    const child = rigGroup.children[0];
    rigGroup.remove(child);
    disposeGroup(child);
  }

  const wheels: THREE.Object3D[] = [];
  const headlightMats: THREE.MeshStandardMaterial[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    name: 'bodyMat',
    color: def.bodyColor,
    roughness: 0.55,
    metalness: 0.12,
    flatShading: true,
  });
  const cabinMat = new THREE.MeshStandardMaterial({
    name: 'cabinMat',
    color: def.cabinColor,
    roughness: 0.45,
    metalness: 0.08,
    flatShading: true,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    name: 'bladeMat',
    color: def.bladeColor,
    roughness: 0.42,
    metalness: 0.25,
    flatShading: true,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    name: 'darkMetalMat',
    color: '#343036',
    roughness: 0.72,
    metalness: 0.25,
    flatShading: true,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    name: 'tireMat',
    color: '#252328',
    roughness: 0.88,
    flatShading: true,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    name: 'hubMat',
    color: '#ece4d7',
    roughness: 0.45,
    flatShading: true,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    name: 'glassMat',
    color: '#cfe8f7',
    roughness: 0.2,
    metalness: 0.15,
    transparent: true,
    opacity: 0.78,
  });
  const beanieMat = new THREE.MeshStandardMaterial({
    name: 'beanieMat',
    color: def.beanieColor,
    roughness: 0.8,
    flatShading: true,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    name: 'scarfMat',
    color: def.scarfColor,
    roughness: 0.75,
    flatShading: true,
  });

  // 1. Chassis Bed & Engine Hood
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.008, 0.036),
    darkMetalMat,
  );
  chassis.position.set(0, 0.008, 0);
  chassis.castShadow = true;
  rigGroup.add(chassis);

  const bodyLower = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.011, 0.034),
    bodyMat,
  );
  bodyLower.position.set(0, 0.014, -0.001);
  bodyLower.castShadow = true;
  rigGroup.add(bodyLower);

  const bedRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.007, 0.014),
    bodyMat,
  );
  bedRim.position.set(0, 0.021, -0.011);
  bedRim.castShadow = true;
  rigGroup.add(bedRim);

  // 2. Cozy Open-Front Cab + Driver Character
  const cabRoof = new THREE.Mesh(
    new THREE.BoxGeometry(0.023, 0.0035, 0.016),
    cabinMat,
  );
  cabRoof.position.set(0, 0.035, 0.001);
  cabRoof.castShadow = true;
  rigGroup.add(cabRoof);

  const pillarGeo = new THREE.BoxGeometry(0.0024, 0.015, 0.0024);
  for (const px of [-0.0095, 0.0095]) {
    for (const pz of [-0.0055, 0.0075]) {
      const pillar = new THREE.Mesh(pillarGeo, cabinMat);
      pillar.position.set(px, 0.027, pz);
      rigGroup.add(pillar);
    }
  }

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.011, 0.0015),
    glassMat,
  );
  windshield.position.set(0, 0.027, 0.008);
  rigGroup.add(windshield);

  const driverGroup = new THREE.Group();
  driverGroup.position.set(0, 0.022, 0.0015);
  rigGroup.add(driverGroup);

  const skinColor =
    characterId === 'mint_dozer'
      ? '#f7f4ee'
      : characterId === 'amber_cat'
        ? '#f5b971'
        : characterId === 'cobalt_scout'
          ? '#343b4a'
          : characterId === 'berry_bunny'
            ? '#fce0e8'
            : '#f5cfa8';

  const headMat = new THREE.MeshStandardMaterial({
    name: 'headMat',
    color: skinColor,
    roughness: 0.72,
    flatShading: true,
  });

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.0055, 1), headMat);
  head.position.set(0, 0.0045, 0);
  driverGroup.add(head);

  const beanie = new THREE.Mesh(
    new THREE.SphereGeometry(0.0057, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
    beanieMat,
  );
  beanie.position.set(0, 0.0052, -0.0005);
  driverGroup.add(beanie);

  if (characterId === 'berry_bunny') {
    for (const ex of [-0.0025, 0.0025]) {
      const ear = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.0015, 0.004, 3, 5),
        headMat,
      );
      ear.position.set(ex, 0.0115, -0.001);
      driverGroup.add(ear);
    }
  } else if (characterId === 'amber_cat' || characterId === 'mint_dozer') {
    for (const ex of [-0.0032, 0.0032]) {
      const ear = new THREE.Mesh(
        new THREE.ConeGeometry(0.0022, 0.0036, 4),
        characterId === 'amber_cat' ? bodyMat : headMat,
      );
      ear.position.set(ex, 0.0098, 0);
      driverGroup.add(ear);
    }
  } else {
    const pom = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.0022, 0),
      cabinMat,
    );
    pom.position.set(0, 0.011, -0.0005);
    driverGroup.add(pom);
  }

  const scarfRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.0046, 0.0016, 6, 12),
    scarfMat,
  );
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 0.0005, 0);
  driverGroup.add(scarfRing);

  const scarfTail = new THREE.Group();
  scarfTail.position.set(0.004, 0.001, -0.004);
  const tailStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.0028, 0.0015, 0.008),
    scarfMat,
  );
  tailStrip.position.set(0, 0, -0.004);
  scarfTail.add(tailStrip);
  driverGroup.add(scarfTail);

  // 3. Roof Rotating Amber Beacon & Chimney Exhaust
  const beaconPivot = new THREE.Group();
  beaconPivot.position.set(0, 0.038, 0.002);
  const beaconBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.0034, 0.002, 8),
    darkMetalMat,
  );
  beaconPivot.add(beaconBase);
  const beaconDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.0028, 8, 6),
    new THREE.MeshStandardMaterial({
      color: '#ffb732',
      emissive: new THREE.Color('#ff941a'),
      emissiveIntensity: 0.9,
      roughness: 0.25,
    }),
  );
  beaconDome.position.y = 0.0022;
  beaconPivot.add(beaconDome);
  rigGroup.add(beaconPivot);

  const exhaustPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0015, 0.0018, 0.016, 6),
    darkMetalMat,
  );
  exhaustPipe.position.set(-0.011, 0.028, -0.006);
  rigGroup.add(exhaustPipe);

  // 4. Twin Warm Headlights at front hood (+Z)
  for (const lx of [-0.0082, 0.0082]) {
    const lampMat = new THREE.MeshStandardMaterial({
      name: 'lampMat',
      color: '#fff3c4',
      emissive: new THREE.Color('#ffd369'),
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    headlightMats.push(lampMat);
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0024, 0.0024, 0.002, 8),
      lampMat,
    );
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(lx, 0.0155, 0.0172);
    rigGroup.add(lamp);
  }

  // 5. Wheels / Snow Treads / Ski Runners
  if (characterId === 'mint_dozer') {
    for (const sideX of [-0.014, 0.014]) {
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(0.0055, 0.009, 0.032),
        tireMat,
      );
      tread.position.set(sideX, 0.0055, 0);
      tread.castShadow = true;
      rigGroup.add(tread);
      for (const wz of [-0.01, 0, 0.01]) {
        const bogie = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0038, 0.0038, 0.0062, 8),
          hubMat,
        );
        bogie.rotation.z = Math.PI / 2;
        bogie.position.set(sideX, 0.0055, wz);
        rigGroup.add(bogie);
        wheels.push(bogie);
      }
    }
  } else {
    const wheelOffsets: [number, number][] = [
      [-0.0135, 0.011],
      [0.0135, 0.011],
      [-0.0135, -0.011],
      [0.0135, -0.011],
    ];
    for (const [wx, wz] of wheelOffsets) {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(wx, 0.006, wz);
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.005, 10),
        tireMat,
      );
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wheelPivot.add(tire);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003, 0.003, 0.0055, 6),
        hubMat,
      );
      hub.rotation.z = Math.PI / 2;
      wheelPivot.add(hub);

      rigGroup.add(wheelPivot);
      wheels.push(wheelPivot);
    }

    if (characterId === 'cobalt_scout') {
      for (const sx of [-0.014, 0.014]) {
        const ski = new THREE.Mesh(
          new THREE.BoxGeometry(0.004, 0.0018, 0.02),
          bladeMat,
        );
        ski.position.set(sx, 0.0015, 0.016);
        rigGroup.add(ski);
      }
    }
  }

  // 6. Articulated Front Snow Plow Blade (+Z)
  const bladePivot = new THREE.Group();
  bladePivot.position.set(0, 0.009, 0.019);
  rigGroup.add(bladePivot);

  for (const ax of [-0.007, 0.007]) {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.0024, 0.0024, 0.009),
      darkMetalMat,
    );
    arm.position.set(ax, 0, 0.003);
    bladePivot.add(arm);
  }

  let brushRoller: THREE.Object3D | null = null;
  if (characterId === 'amber_cat') {
    const roller = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0055, 0.0055, 0.036, 10),
      new THREE.MeshStandardMaterial({
        color: '#ffe099',
        roughness: 0.78,
        flatShading: true,
      }),
    );
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0, -0.001, 0.0085);
    roller.castShadow = true;
    bladePivot.add(roller);
    brushRoller = roller;

    const hoodGuard = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.004, 0.007),
      bladeMat,
    );
    hoodGuard.position.set(0, 0.005, 0.0075);
    bladePivot.add(hoodGuard);
  } else {
    const leftWing = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.011, 0.003),
      bladeMat,
    );
    leftWing.position.set(-0.0085, 0.0005, 0.008);
    leftWing.rotation.y = 0.24;
    leftWing.rotation.x = -0.18;
    leftWing.castShadow = true;
    bladePivot.add(leftWing);

    const rightWing = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.011, 0.003),
      bladeMat,
    );
    rightWing.position.set(0.0085, 0.0005, 0.008);
    rightWing.rotation.y = -0.24;
    rightWing.rotation.x = -0.18;
    rightWing.castShadow = true;
    bladePivot.add(rightWing);

    const bladeTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.0022, 0.0035),
      darkMetalMat,
    );
    bladeTrim.position.set(0, -0.0042, 0.0082);
    bladePivot.add(bladeTrim);
  }

  // 7. Growing Rolling Snowball / Grass Bundle Behind the Back (-Z)
  const cargoBallPivot = new THREE.Group();
  cargoBallPivot.position.set(0, 0.022, -0.023);
  rigGroup.add(cargoBallPivot);

  const cargoBallMat = new THREE.MeshStandardMaterial({
    name: 'cargoBallMat',
    color: '#f7fbff',
    emissive: new THREE.Color('#c7e4ff'),
    emissiveIntensity: 0.18,
    roughness: 0.85,
    flatShading: true,
  });
  const cargoBallMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.014, 1),
    cargoBallMat,
  );
  cargoBallMesh.castShadow = true;
  cargoBallPivot.add(cargoBallMesh);

  const cargoFlecksMat = new THREE.MeshStandardMaterial({
    name: 'cargoFlecksMat',
    color: '#dff2ff',
    roughness: 0.78,
    flatShading: true,
  });
  const cargoFlecksMesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.0148, 0),
    cargoFlecksMat,
  );
  cargoFlecksMesh.rotation.set(0.5, 0.7, 0.3);
  cargoBallMesh.add(cargoFlecksMesh);

  cargoBallPivot.visible = false;

  return {
    wheels,
    headlightMats,
    bladePivot,
    brushRoller,
    beaconPivot,
    scarfTail,
    cargoBallPivot,
    cargoBallMesh,
    cargoBallMat,
    cargoFlecksMesh,
    cargoFlecksMat,
  };
}

export function createSnowPlowCharacterEntity(
  id: string,
  characterId: SnowPlowCharacterId,
  name: string,
  snowCleared: number,
  isSelf: boolean,
  dirTuple: [number, number, number],
  yaw: number,
  cargoMass = 0,
  cargoType: CargoType = 'snow',
): SnowPlowEntity {
  const def = getCharDef(characterId);
  const mesh = new THREE.Group();
  const rigGroup = new THREE.Group();
  mesh.add(rigGroup);

  const built = buildRigVisuals(rigGroup, def, characterId);

  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 384;
  labelCanvas.height = 64;
  renderLabelCanvas(labelCanvas, name, snowCleared, isSelf, def.accentColor);

  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const labelMat = new THREE.SpriteMaterial({
    map: labelTexture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const labelSprite = new THREE.Sprite(labelMat);
  labelSprite.position.set(0, 0.068, 0);
  labelSprite.scale.set(0.16, 0.027, 1);
  mesh.add(labelSprite);

  const emoteCanvas = document.createElement('canvas');
  emoteCanvas.width = 128;
  emoteCanvas.height = 96;
  renderEmoteCanvas(emoteCanvas, null);

  const emoteTexture = new THREE.CanvasTexture(emoteCanvas);
  emoteTexture.colorSpace = THREE.SRGBColorSpace;
  const emoteMat = new THREE.SpriteMaterial({
    map: emoteTexture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const emoteSprite = new THREE.Sprite(emoteMat);
  emoteSprite.position.set(0, 0.105, 0);
  emoteSprite.scale.set(0.052, 0.039, 1);
  emoteSprite.visible = false;
  mesh.add(emoteSprite);

  const initialDir = new THREE.Vector3(
    dirTuple[0],
    dirTuple[1],
    dirTuple[2],
  ).normalize();

  const entity: SnowPlowEntity = {
    id,
    isSelf,
    characterId,
    name,
    snowCleared,
    cargoMass,
    cargoType,
    mesh,
    rigGroup,
    bladePivot: built.bladePivot,
    brushRoller: built.brushRoller,
    beaconPivot: built.beaconPivot,
    wheels: built.wheels,
    headlightMats: built.headlightMats,
    scarfTail: built.scarfTail,
    cargoBallPivot: built.cargoBallPivot,
    cargoBallMesh: built.cargoBallMesh,
    cargoBallMat: built.cargoBallMat,
    cargoFlecksMesh: built.cargoFlecksMesh,
    cargoFlecksMat: built.cargoFlecksMat,
    labelSprite,
    labelTexture,
    emoteSprite,
    emoteTexture,
    dir: initialDir.clone(),
    targetDir: initialDir.clone(),
    yaw,
    targetYaw: yaw,
    speed: 0,
    plowActive: true,
    boostActive: false,
    emote: null,
    emoteUntil: 0,
    wheelAngle: 0,
    bouncePhase: Math.random() * Math.PI * 2,
    snowTrailTimer: 0,
    cargoVisualScale: 0,
    updateLabel(nextName: string, nextScore: number, nextIsSelf: boolean) {
      entity.name = nextName;
      entity.snowCleared = nextScore;
      entity.isSelf = nextIsSelf;
      const curDef = getCharDef(entity.characterId);
      renderLabelCanvas(
        labelCanvas,
        nextName,
        nextScore,
        nextIsSelf,
        curDef.accentColor,
      );
      labelTexture.needsUpdate = true;
    },
    setEmote(nextEmote: PlowEmoteType | null, nextUntil: number) {
      entity.emote = nextEmote;
      entity.emoteUntil = nextUntil;
      renderEmoteCanvas(emoteCanvas, nextEmote);
      emoteTexture.needsUpdate = true;
      emoteSprite.visible = Boolean(nextEmote);
    },
    rebuildSkin(
      nextCharId: SnowPlowCharacterId,
      nextName: string,
      nextScore: number,
      nextIsSelf: boolean,
    ) {
      entity.characterId = nextCharId;
      const nextDef = getCharDef(nextCharId);
      const nextBuilt = buildRigVisuals(rigGroup, nextDef, nextCharId);
      entity.bladePivot = nextBuilt.bladePivot;
      entity.brushRoller = nextBuilt.brushRoller;
      entity.beaconPivot = nextBuilt.beaconPivot;
      entity.wheels = nextBuilt.wheels;
      entity.headlightMats = nextBuilt.headlightMats;
      entity.scarfTail = nextBuilt.scarfTail;
      entity.cargoBallPivot = nextBuilt.cargoBallPivot;
      entity.cargoBallMesh = nextBuilt.cargoBallMesh;
      entity.cargoBallMat = nextBuilt.cargoBallMat;
      entity.cargoFlecksMesh = nextBuilt.cargoFlecksMesh;
      entity.cargoFlecksMat = nextBuilt.cargoFlecksMat;
      entity.updateLabel(nextName, nextScore, nextIsSelf);
    },
    dispose() {
      disposeGroup(rigGroup);
      labelTexture.dispose();
      labelMat.dispose();
      emoteTexture.dispose();
      emoteMat.dispose();
    },
  };

  return entity;
}

export function createSnowNodeEntity(node: SnowNodeState): SnowNodeEntity {
  const mesh = new THREE.Group();
  const isLarge = node.amount >= 20;

  const snowMat = new THREE.MeshStandardMaterial({
    name: 'snowMat',
    color: '#f8fcff',
    emissive: new THREE.Color('#cbe2f8'),
    emissiveIntensity: 0.22,
    roughness: 0.85,
    flatShading: true,
  });

  const baseScale = isLarge ? 1.32 : 1.0;

  const mainMound = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.017 * baseScale, 0),
    snowMat,
  );
  mainMound.scale.set(1.2, 0.68, 1.1);
  mainMound.position.set(0, 0.008 * baseScale, 0);
  mainMound.castShadow = true;
  mesh.add(mainMound);

  const sideOffsets: [number, number, number][] = [
    [-0.011, 0.005, 0.007],
    [0.01, 0.005, -0.006],
    [0.004, 0.004, 0.011],
  ];
  for (const [ox, oy, oz] of sideOffsets) {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.009 * baseScale, 0),
      snowMat,
    );
    puff.scale.set(1.15, 0.72, 1.0);
    puff.position.set(ox * baseScale, oy * baseScale, oz * baseScale);
    mesh.add(puff);
  }

  let gemMesh: THREE.Mesh | null = null;
  if (isLarge) {
    gemMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.0065, 0),
      new THREE.MeshStandardMaterial({
        color: '#a8e6ff',
        emissive: new THREE.Color('#66ccff'),
        emissiveIntensity: 0.8,
        roughness: 0.2,
        flatShading: true,
      }),
    );
    gemMesh.position.set(0, 0.025, 0);
    mesh.add(gemMesh);
  }

  const dir = new THREE.Vector3(node.dir[0], node.dir[1], node.dir[2]).normalize();
  mesh.visible = node.active;

  return {
    state: { ...node },
    dir,
    mesh,
    gemMesh,
    scaleFactor: node.active ? 1 : 0,
    phase: Math.random() * Math.PI * 2,
  };
}

export function createFrostTitanBossEntity(boss: BossState): BossEntity {
  const mesh = new THREE.Group();
  const bodyGroup = new THREE.Group();
  mesh.add(bodyGroup);

  const furMat = new THREE.MeshStandardMaterial({
    name: 'furMat',
    color: '#dceeff',
    roughness: 0.76,
    flatShading: true,
  });
  const iceArmorMat = new THREE.MeshStandardMaterial({
    name: 'iceArmorMat',
    color: '#6bb8eb',
    roughness: 0.3,
    metalness: 0.25,
    flatShading: true,
  });
  const darkHornMat = new THREE.MeshStandardMaterial({
    name: 'darkHornMat',
    color: '#2d3b54',
    roughness: 0.45,
    flatShading: true,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    name: 'coreMat',
    color: '#7ee8ff',
    emissive: new THREE.Color('#2ec4ff'),
    emissiveIntensity: 1.0,
    roughness: 0.2,
    flatShading: true,
  });

  const eyeMats: THREE.MeshStandardMaterial[] = [];

  // 1. Heavy Yeti Legs
  for (const lx of [-0.015, 0.015]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.011, 0.026, 7),
      furMat,
    );
    leg.position.set(lx, 0.013, 0);
    leg.castShadow = true;
    bodyGroup.add(leg);
  }

  // 2. Hulking Torso + Shoulder Ice Spikes + Glowing Chest Core
  const torso = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.032, 0),
    furMat,
  );
  torso.scale.set(1.15, 1.05, 0.92);
  torso.position.set(0, 0.044, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const chestCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.011, 0),
    coreMat,
  );
  chestCore.position.set(0, 0.046, 0.026);
  bodyGroup.add(chestCore);

  for (const sx of [-0.031, 0.031]) {
    const pauldron = new THREE.Mesh(
      new THREE.ConeGeometry(0.013, 0.024, 5),
      iceArmorMat,
    );
    pauldron.position.set(sx, 0.068, 0);
    pauldron.rotation.z = sx < 0 ? 0.52 : -0.52;
    pauldron.castShadow = true;
    bodyGroup.add(pauldron);
  }

  // 3. Horned Boss Head + Crown + Glowing Eyes
  const head = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.019, 1),
    furMat,
  );
  head.position.set(0, 0.08, 0.005);
  head.castShadow = true;
  bodyGroup.add(head);

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.016, 0.011, 6),
    iceArmorMat,
  );
  crown.position.set(0, 0.097, 0.004);
  bodyGroup.add(crown);

  for (const hx of [-0.015, 0.015]) {
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.0055, 0.024, 5),
      darkHornMat,
    );
    horn.position.set(hx, 0.094, 0.004);
    horn.rotation.z = hx < 0 ? 0.65 : -0.65;
    horn.rotation.x = 0.2;
    bodyGroup.add(horn);
  }

  for (const ex of [-0.0065, 0.0065]) {
    const eyeMat = new THREE.MeshStandardMaterial({
      name: 'eyeMat',
      color: '#99f6ff',
      emissive: new THREE.Color('#22d3ee'),
      emissiveIntensity: 1.4,
      roughness: 0.15,
    });
    eyeMats.push(eyeMat);
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.0032, 6, 6),
      eyeMat,
    );
    eye.position.set(ex, 0.081, 0.021);
    bodyGroup.add(eye);
  }

  // 4. Articulated Left & Right Smashing Arms
  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.036, 0.056, 0.002);
    const armMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.013, 0.034, 0.013),
      furMat,
    );
    armMesh.position.y = -0.015;
    armMesh.castShadow = true;
    pivot.add(armMesh);

    const fist = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.012, 0),
      iceArmorMat,
    );
    fist.position.y = -0.033;
    fist.castShadow = true;
    pivot.add(fist);
    bodyGroup.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // 5. Frost Shockwave Aura Ring on Ground
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.055, 0.068, 28),
    new THREE.MeshBasicMaterial({
      color: '#67e8f9',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    }),
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.003;
  mesh.add(auraRing);

  // 6. Floating Boss HP Bar Sprite
  const hpCanvas = document.createElement('canvas');
  hpCanvas.width = 384;
  hpCanvas.height = 96;
  renderBossHpCanvas(hpCanvas, boss);
  const hpTexture = new THREE.CanvasTexture(hpCanvas);
  hpTexture.colorSpace = THREE.SRGBColorSpace;
  const hpMat = new THREE.SpriteMaterial({
    map: hpTexture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const hpSprite = new THREE.Sprite(hpMat);
  hpSprite.position.set(0, 0.138, 0);
  hpSprite.scale.set(0.24, 0.06, 1);
  mesh.add(hpSprite);

  const initialDir = new THREE.Vector3(
    boss.dir[0],
    boss.dir[1],
    boss.dir[2],
  ).normalize();
  mesh.visible = boss.active;

  const entity: BossEntity = {
    state: { ...boss },
    dir: initialDir.clone(),
    targetDir: initialDir.clone(),
    yaw: boss.yaw,
    targetYaw: boss.yaw,
    mesh,
    bodyGroup,
    leftArm,
    rightArm,
    eyeMats,
    coreMat,
    auraRing,
    hpSprite,
    hpCanvas,
    hpTexture,
    hitFlashTimer: 0,
    walkPhase: 0,
    updateHpBar(nextBoss: BossState) {
      entity.state = { ...nextBoss };
      entity.targetDir
        .set(nextBoss.dir[0], nextBoss.dir[1], nextBoss.dir[2])
        .normalize();
      entity.targetYaw = nextBoss.yaw;
      entity.mesh.visible = nextBoss.active;
      renderBossHpCanvas(hpCanvas, nextBoss);
      hpTexture.needsUpdate = true;

      const phase: BossPhase = nextBoss.phase;
      const isEnraged = phase === 'enraged';
      for (const em of eyeMats) {
        em.color.set(isEnraged ? '#ff8a8a' : '#99f6ff');
        em.emissive.set(isEnraged ? '#ef4444' : '#22d3ee');
      }
      coreMat.color.set(isEnraged ? '#fca5a5' : '#7ee8ff');
      coreMat.emissive.set(isEnraged ? '#ef4444' : '#2ec4ff');
      (auraRing.material as THREE.MeshBasicMaterial).color.set(
        isEnraged ? '#f87171' : '#67e8f9',
      );
    },
    dispose() {
      disposeGroup(bodyGroup);
      auraRing.geometry.dispose();
      (auraRing.material as THREE.Material).dispose();
      hpTexture.dispose();
      hpMat.dispose();
    },
  };

  return entity;
}

export function createCargoProjectileMesh(cargoType: CargoType): THREE.Group {
  const group = new THREE.Group();
  const isGrass = cargoType === 'grass';
  const ball = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.022, 1),
    new THREE.MeshStandardMaterial({
      color: isGrass ? '#74b852' : '#f7fbff',
      emissive: new THREE.Color(isGrass ? '#468c2e' : '#9ed8ff'),
      emissiveIntensity: 0.45,
      roughness: 0.65,
      flatShading: true,
    }),
  );
  group.add(ball);

  const ring = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.0235, 0),
    new THREE.MeshStandardMaterial({
      color: isGrass ? '#a5d66b' : '#ffffff',
      roughness: 0.8,
      flatShading: true,
      transparent: true,
      opacity: 0.75,
    }),
  );
  group.add(ring);
  return group;
}
