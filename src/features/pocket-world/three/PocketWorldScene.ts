import * as THREE from 'three';
import {
  ThemeParticleType,
  ThemeRingStyle,
  WORLD_THEMES,
  WorldThemeId,
} from '../types/themes';
import {
  CameraViewId,
  CelestialFocusTarget,
  InteractionMode,
  PlanetOrientationPreset,
  SpacePlanetConfig,
  SpacePlanetState,
  TimeMode,
  ToolId,
  WorldState,
} from '../types/world';
import {
  CoordinateGridHandles,
  createCoordinateSpaceGrid,
  createSpacePlanetEntity,
  disposeHierarchy,
  SpacePlanetEntity,
} from './SpacePlanets';
import {
  BossState,
  CargoType,
  MultiplayerPlayerState,
  PlowEmoteType,
  SnowNodeState,
} from '../types/multiplayer';
import {
  BossEntity,
  CargoProjectileEntity,
  createCargoProjectileMesh,
  createFrostTitanBossEntity,
  createSnowNodeEntity,
  createSnowPlowCharacterEntity,
  SnowNodeEntity,
  SnowPlowEntity,
} from './SnowPlowCharacters';
import { createRoomEnvTexture } from '../utils/textures';
import {
  BalloonEntity,
  CloudEntity,
  createBeehiveMesh,
  createCampfireMesh,
  createFlowerClusterMesh,
  createHotAirBalloonMesh,
  createLanternPostMesh,
  createOakTreeMesh,
  createPalmTreeMesh,
  createPastelHouseMesh,
  createPineTreeMesh,
  createPuffyCloudMesh,
  createRainbowArchMesh,
  createSailboatMesh,
  createSheepMesh,
  createShootingStarMesh,
  createSteppingPathMesh,
  createStoneWatchtowerMesh,
  createStoneWellMesh,
  createStripedLighthouseMesh,
  createSwanDuckFlockMesh,
  createVillagerMesh,
  createWhiteWindmillMesh,
  createWoodenDockMesh,
  createWoodenFenceMesh,
  DuckEntity,
  PlacedObjectEntity,
  PlacedObjectType,
  SailboatEntity,
  SheepEntity,
  ShootingStarEntity,
  VillagerEntity,
} from './MiniatureObjects';
import { createPlanetTerrain } from './PlanetTerrain';
import { createRoomEnvironment } from './RoomEnvironment';
import type { SurfaceTextures } from './SurfaceTextures';
import { terrainTexturesAllowed } from './textureRules';

/** Game9K: the real sky handed to `setRealSky` (unit vectors, planet frame; terrarium time 0.22 = noon). */
export interface RealSky {
  sun: [number, number, number];
  moon: [number, number, number];
  timeOfDay: number;
  /** Latitude where the Sun is overhead today, degrees (−23.44..23.44). */
  declination: number;
}

const UP_VEC = new THREE.Vector3(0, 1, 0);

// True astronomical proportions relative to Earth's base radius (0.75 units = 6,371 km)
const EARTH_RADIUS = 0.75;
const MOON_RADIUS = EARTH_RADIUS * (1737.4 / 6371); // ≈ 0.20453
const EARTH_MOON_DISTANCE = EARTH_RADIUS * (384400 / 6371); // ≈ 45.252
const SUN_RADIUS = EARTH_RADIUS * (696340 / 6371); // ≈ 81.974
const SUN_EARTH_DISTANCE = EARTH_RADIUS * (149597870 / 6371); // ≈ 17,610.8
const EARTH_ORIGIN = new THREE.Vector3(SUN_EARTH_DISTANCE, 0, 0);
// One Earth day in the app = one turn of the turntable spin (2π / EARTH_SPIN_RATE ≈ 19.6 s).
const EARTH_SPIN_RATE = 0.32; // rad/s
// The Moon goes once round the Earth every 27.32 days (sidereal month), so its orbit runs
// 27.32× slower than one Earth day. It is tidally locked: the same face always looks at Earth.
const SIDEREAL_MONTH_DAYS = 27.321661;
const MOON_ORBIT_RATE = EARTH_SPIN_RATE / SIDEREAL_MONTH_DAYS; // rad/s

const DEFAULT_ORB_OFFSET = new THREE.Vector3(-1.38, 0.76, 3.85);
const DEFAULT_ORB_LOOK_OFFSET = new THREE.Vector3(0.0, -0.06, 0.0);
const DEFAULT_ORB_POS = EARTH_ORIGIN.clone().add(DEFAULT_ORB_OFFSET);
const DEFAULT_ORB_LOOK = EARTH_ORIGIN.clone().add(DEFAULT_ORB_LOOK_OFFSET);
const DEFAULT_ZOOM_DIST = DEFAULT_ORB_OFFSET.distanceTo(DEFAULT_ORB_LOOK_OFFSET);
const MIN_ZOOM_DIST = 1.14;
const MAX_ZOOM_DIST = 44000.0;
const SPACE_PLANETS_STORAGE_KEY = 'pocketworld_space_planets_v1';

const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _qYaw = new THREE.Quaternion();
const _qPitch = new THREE.Quaternion();
const _qRoll = new THREE.Quaternion();
const _spherical = new THREE.Spherical();
const _offsetVec = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

interface SparkleBurst {
  points: THREE.Points;
  velocities: THREE.Vector3[];
  age: number;
  maxAge: number;
}

export class PocketWorldController {
  private container: HTMLElement;
  private onStateChange: (updater: (prev: WorldState) => WorldState) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animFrameId: number | null = null;
  private clock = new THREE.Clock();

  private roomEnv!: ReturnType<typeof createRoomEnvironment>;
  private earthSystemGroup!: THREE.Group;
  private earthAtmosphereMesh!: THREE.Mesh;
  private earthAtmoMat!: THREE.MeshBasicMaterial;
  private planetRoot!: THREE.Group;
  private terrain!: ReturnType<typeof createPlanetTerrain>;
  private objectsGroup!: THREE.Group;
  private inhabitantsGroup!: THREE.Group;
  private atmosphereGroup!: THREE.Group;
  private effectsGroup!: THREE.Group;

  // Celestial bodies & lighting (True-scale Sun at 0,0,0 & proportional Moon around Earth)
  private roomWindowLight!: THREE.DirectionalLight;
  private roomAmbientLight!: THREE.AmbientLight;
  private roomHemiLight!: THREE.HemisphereLight;
  /**
   * Game9K (H2 · Trái Đất): where the Sun and the Moon really are, in the planet's frame
   * (+Y North Pole, +Z Vietnam's meridian). Used while the time mode is "auto".
   */
  private realSky: (() => RealSky) | null = null;
  private realSkyNow: RealSky | null = null;
  private realSkyAge = Infinity;
  private realSkyGroup: THREE.Group | null = null;
  /** Game9K: seconds since the player last turned the planet; the real-sky pose returns after a pause. */
  private realSkyIdle = 0;
  /** Game9K (H2): festival decorations on the Earth (Noel, Tết, Trung Thu), rebuilt when houses change. */
  private decorItems: readonly { id: string; anchor: string }[] = [];
  private decorGroup: THREE.Group | null = null;
  private decorHouses = -1;
  private decorAge = 0;
  private solarSunGroup!: THREE.Group;
  private solarSunShaderMat!: THREE.ShaderMaterial;
  private solarPointLight!: THREE.PointLight;
  private sunLight!: THREE.DirectionalLight;
  private moonOrbitTiltGroup!: THREE.Group;
  private moonOrbitGroup!: THREE.Group;
  private moonGroup!: THREE.Group;
  private moonLight!: THREE.DirectionalLight;
  private moonOrbitAngle = -0.58;
  private earthOrbitLineMat!: THREE.LineBasicMaterial;
  private moonOrbitLineMat!: THREE.LineBasicMaterial;
  private prevMoonWorldPos = new THREE.Vector3();
  private firefliesPoints!: THREE.Points;
  private firefliesMat!: THREE.PointsMaterial;
  private firefliesBasePositions: THREE.Vector3[] = [];

  // Theme 3D Decor (Planetary rings, Zodiac astrolabe) & Theme Particles (Snow, Petals, Leaves, Embers, Stars)
  private activeThemeId: WorldThemeId = 'meadow';
  // Game9K: vân bề mặt (docs/nghiep-vu/69-pocket-world-van-be-mat.md), nạp bằng import() sau khung đầu.
  private surfaceTex: SurfaceTextures | null = null;
  private disposed = false;
  private activeParticleType: ThemeParticleType = 'none';
  private activeRingStyle: ThemeRingStyle = 'none';
  private themeDecorGroup!: THREE.Group;
  private themeRingPivot!: THREE.Group;
  private themeParticlesPoints!: THREE.Points;
  private themeParticlesMat!: THREE.PointsMaterial;
  private themeParticleMeta: {
    basePos: THREE.Vector3;
    speed: number;
    phase: number;
  }[] = [];

  // Entities
  private placedObjects: PlacedObjectEntity[] = [];
  private villagers: VillagerEntity[] = [];
  private sheepList: SheepEntity[] = [];
  private clouds: CloudEntity[] = [];
  private sailboats: SailboatEntity[] = [];
  private ducks: DuckEntity[] = [];
  private balloons: BalloonEntity[] = [];
  private shootingStars: ShootingStarEntity[] = [];
  private sparkles: SparkleBurst[] = [];

  // X,Y,Z Multi-Planet Coordinate System (Spacetime Space Chunks)
  private spaceGroup!: THREE.Group;
  private coordinateGrid!: CoordinateGridHandles;
  private spacePlanets: SpacePlanetEntity[] = [];
  private focusedPlanetId: string | null = null;
  private showCoordinateAxes = false;
  private coordinatePlacementMode = false;
  private placementHeightY = 0;
  private placementPreviewRadius = 0.65;
  private placementPreviewColor = '#8ad16b';
  private onCoordinatePick?: (x: number, y: number, z: number) => void;
  private onCoordinateHover?: (coord: { x: number; y: number; z: number } | null) => void;

  // Multiplayer Cozy Snow Plow Characters, Snow/Grass Cargo & Frost Titan Boss
  private snowPlowGroup!: THREE.Group;
  private snowPlowEntities = new Map<string, SnowPlowEntity>();
  private snowNodeEntities = new Map<string, SnowNodeEntity>();
  private bossEntity: BossEntity | null = null;
  private cargoProjectiles: CargoProjectileEntity[] = [];
  private floraHarvestCooldowns = new WeakMap<PlacedObjectEntity, number>();
  private selfPlayerId: string | null = null;
  private multiplayerDrivingEnabled = false;
  private followSelfPlow = false;
  private virtualDriveInput = { forward: 0, turn: 0, boost: false };
  private lastRamAt = 0;
  private lastReportedCargoMass = -1;
  private lastReportedCargoType: CargoType = 'snow';
  private onLocalPlowMove?: (
    dir: [number, number, number],
    yaw: number,
    speed: number,
    plowActive: boolean,
    boostActive: boolean,
    cargoMass: number,
    cargoType: CargoType,
  ) => void;
  private onLocalPlowToggle?: (plowActive: boolean) => void;
  private onLocalBossAttack?: (
    mode: 'throw' | 'ram',
    cargoMass: number,
    cargoType: CargoType,
    originDir: [number, number, number],
  ) => void;
  private onLocalCargoChange?: (
    cargoMass: number,
    cargoType: CargoType,
  ) => void;

  private wellDirection = new THREE.Vector3(-0.16, 0.22, 0.96).normalize();
  private pastureCenter = new THREE.Vector3(-0.20, -0.15, 0.97).normalize();
  private pastureRadius = 0.098;
  private houseCounter = 0;
  private villagerCounter = 0;
  private boatCounter = 0;
  private balloonCounter = 0;
  private shootingStarGazeTimer = 0;

  // Hover indicator on spherical surface
  private cursorRing!: THREE.Mesh;

  // Interaction & Inertia state
  private activeTool: ToolId = 'tree';
  private activeView: CameraViewId = 'orb';
  private celestialFocus: CelestialFocusTarget = 'earth';
  private interactionMode: InteractionMode = 'spin';
  private autoRotate = false;
  private timeMode: TimeMode = 'auto';
  private timeOfDay = 0.24; // Starts in warm sunlit afternoon
  private dayCount = 1;

  private isPointerDown = false;
  private isDraggingSpin = false;
  private isDraggingOrbit = false;
  private pointerDownPos = new THREE.Vector2();
  private lastPointerPos = new THREE.Vector2();
  private angularVelocity = new THREE.Vector2(0.0, 0.0);
  private targetPlanetQuat: THREE.Quaternion | null = null;
  private lastReportedZoomPercent = 100;
  private lastReportedDeg = { yaw: 0, pitch: 0, roll: 0 };
  private pressedKeys = new Set<string>();
  private activePointers = new Map<number, { x: number; y: number }>();
  private prevPinchDist: number | null = null;
  private prevPinchMid: { x: number; y: number } | null = null;

  // Initial 3-second 360-degree intro spin state
  private introSpinActive = true;
  private introSpinElapsed = 0;

  // Camera choreography
  private camCurrentPos = DEFAULT_ORB_POS.clone();
  private camCurrentLook = DEFAULT_ORB_LOOK.clone();
  private camTargetPos = DEFAULT_ORB_POS.clone();
  private camTargetLook = DEFAULT_ORB_LOOK.clone();

  // 30-Second Choreographed Demo Tour state
  private tourActive = false;
  private tourElapsed = 0;
  private tourStartTimeMs = 0;
  private lastReportedTourRemaining = -1;
  private tourStepTriggered = new Set<number>();
  private tourCursorDir = new THREE.Vector3(-0.16, 0.22, 0.96).normalize();
  private tourSpawnedCleanups: (() => void)[] = [];

  constructor(
    container: HTMLElement,
    onStateChange: (updater: (prev: WorldState) => WorldState) => void,
    /** Game9K: `localSpacePlanets: false` keeps space planets out of localStorage (the group's are saved on the server). */
    options: { localSpacePlanets?: boolean } = {},
  ) {
    this.localSpacePlanets = options.localSpacePlanets !== false;
    this.container = container;
    this.onStateChange = onStateChange;
    this.initScene();
    this.populateInitialWorld();
    this.bindEvents();
    this.syncWorldStats();
    this.animate();
    this.loadSurfaceTextures();
  }

  /** Game9K: vân bề mặt nạp riêng một chunk sau khung hình đầu, không vào tải đầu của trang. */
  private loadSurfaceTextures() {
    requestAnimationFrame(() => {
      import('./SurfaceTextures')
        .then(({ attachSurfaceTextures }) => {
          if (this.disposed) return;
          this.surfaceTex = attachSurfaceTextures(
            {
              terrainMaterial: this.terrain.terrainMesh.material as THREE.Material,
              waterMaterial: this.terrain.waterMesh.material as THREE.Material,
              objectGroups: [this.objectsGroup, this.inhabitantsGroup, this.snowPlowGroup],
            },
            terrainTexturesAllowed(this.activeThemeId),
          );
        })
        .catch(() => {
          /* không có vân thì vẫn là cảnh màu phẳng như cũ */
        });
    });
  }

  private initScene() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      logarithmicDepthBuffer: true,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    while (this.container.firstChild) {
      this.container.removeChild(this.container.firstChild);
    }
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    // Far plane accommodates the full 1 AU solar system scale (SUN_EARTH_DISTANCE ≈ 17,610.8)
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.08, 65000);
    this.applyCameraPreset('orb', true);

    const envMap = createRoomEnvTexture();
    this.scene.environment = envMap;

    // 1. Open 360° Cosmic Sky Dome (Preserves Day / Twilight / Night colors & theme tints)
    this.roomEnv = createRoomEnvironment(envMap);
    this.scene.add(this.roomEnv.group);

    // 2. Earth System Root placed at exact 1 AU distance from the Sun at (0, 0, 0)
    this.earthSystemGroup = new THREE.Group();
    this.earthSystemGroup.position.copy(EARTH_ORIGIN);
    this.scene.add(this.earthSystemGroup);

    // 3. Cosmic Day / Twilight / Night Lighting (local to Earth system so shadows stay razor sharp)
    this.roomAmbientLight = new THREE.AmbientLight('#f2e6dc', 0.55);
    this.scene.add(this.roomAmbientLight);

    this.roomHemiLight = new THREE.HemisphereLight('#dcd0f0', '#5e4b3e', 0.52);
    this.scene.add(this.roomHemiLight);

    this.roomWindowLight = new THREE.DirectionalLight('#ffdfb8', 1.35);
    this.roomWindowLight.position.set(-3.2, 3.8, 3.4);
    this.roomWindowLight.castShadow = true;
    this.roomWindowLight.shadow.mapSize.set(2048, 2048);
    this.roomWindowLight.shadow.camera.near = 1.0;
    this.roomWindowLight.shadow.camera.far = 12.0;
    const d = 1.65;
    this.roomWindowLight.shadow.camera.left = -d;
    this.roomWindowLight.shadow.camera.right = d;
    this.roomWindowLight.shadow.camera.top = d;
    this.roomWindowLight.shadow.camera.bottom = -d;
    this.roomWindowLight.shadow.bias = -0.0005;
    this.earthSystemGroup.add(this.roomWindowLight);
    this.earthSystemGroup.add(this.roomWindowLight.target);

    // Subtle atmospheric rim halo around Earth (replaces indoor glass orb tinting)
    this.earthAtmoMat = new THREE.MeshBasicMaterial({
      color: '#a8d8ff',
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    this.earthAtmosphereMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 32, 24),
      this.earthAtmoMat,
    );
    this.earthSystemGroup.add(this.earthAtmosphereMesh);

    // 4. Faceted Terrarium Earth Planet Root
    this.planetRoot = new THREE.Group();
    this.earthSystemGroup.add(this.planetRoot);

    this.terrain = createPlanetTerrain();
    this.planetRoot.add(this.terrain.group);

    this.objectsGroup = new THREE.Group();
    this.planetRoot.add(this.objectsGroup);

    this.inhabitantsGroup = new THREE.Group();
    this.planetRoot.add(this.inhabitantsGroup);

    this.atmosphereGroup = new THREE.Group();
    this.planetRoot.add(this.atmosphereGroup);

    this.effectsGroup = new THREE.Group();
    this.planetRoot.add(this.effectsGroup);

    this.snowPlowGroup = new THREE.Group();
    this.planetRoot.add(this.snowPlowGroup);

    // 5. True-Scale Sun at (0, 0, 0) & True-Scale Moon Orbiting Earth's Axis
    this.initSolarSystemSunAndMoon();

    // 6. Drifting Fireflies in Earth's atmosphere (for Twilight / Night mode)
    this.initFireflies();

    // 6b. Theme 3D Rings & Atmosphere Particles
    this.initThemeAtmosphere();

    // 7. Surface Placement Cursor Ring
    const ringGeo = new THREE.RingGeometry(0.028, 0.036, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#fff8d6',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.cursorRing = new THREE.Mesh(ringGeo, ringMat);
    this.cursorRing.visible = false;
    this.planetRoot.add(this.cursorRing);

    // 8. 3D X,Y,Z Cosmic Coordinate Grid & Multi-Planet Space Group (centered at Earth)
    this.spaceGroup = new THREE.Group();
    this.spaceGroup.position.copy(EARTH_ORIGIN);
    this.scene.add(this.spaceGroup);

    const spaceRimLight = new THREE.DirectionalLight('#d8e8ff', 0.65);
    spaceRimLight.position.set(6.5, 7.0, -5.5);
    this.earthSystemGroup.add(spaceRimLight);
    this.earthSystemGroup.add(spaceRimLight.target);

    this.coordinateGrid = createCoordinateSpaceGrid();
    this.coordinateGrid.group.visible = this.showCoordinateAxes;
    this.spaceGroup.add(this.coordinateGrid.group);

    this.loadSavedSpacePlanets();
  }

  private createSolarCoronaTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
    grad.addColorStop(0.0, 'rgba(255, 253, 232, 1.0)');
    grad.addColorStop(0.18, 'rgba(255, 232, 148, 0.88)');
    grad.addColorStop(0.42, 'rgba(255, 174, 62, 0.42)');
    grad.addColorStop(0.72, 'rgba(255, 108, 30, 0.12)');
    grad.addColorStop(1.0, 'rgba(255, 80, 10, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private initSolarSystemSunAndMoon() {
    // 1. Monumental True-Scale Sun centered strictly at (0, 0, 0)
    this.solarSunGroup = new THREE.Group();
    this.solarSunGroup.position.set(0, 0, 0);
    this.scene.add(this.solarSunGroup);

    this.solarSunShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormalPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vNormalPos = normalize(position);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormalPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          vec3 p = vNormalPos * 7.5;
          float n1 = sin(p.x * 2.1 + uTime * 0.45) * cos(p.y * 2.3 - uTime * 0.35) * sin(p.z * 2.0 + uTime * 0.4);
          float n2 = sin(p.x * 5.2 - uTime * 0.7) * cos(p.y * 4.8 + uTime * 0.6) * sin(p.z * 5.4 - uTime * 0.5);
          float plasma = clamp(0.55 + n1 * 0.28 + n2 * 0.16, 0.0, 1.0);

          vec3 sunDeep = vec3(1.0, 0.48, 0.08);
          vec3 sunMid = vec3(1.0, 0.78, 0.22);
          vec3 sunHot = vec3(1.0, 0.97, 0.84);

          vec3 col = mix(sunDeep, sunMid, smoothstep(0.15, 0.65, plasma));
          col = mix(col, sunHot, smoothstep(0.62, 0.98, plasma));

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float limb = max(dot(normalize(vWorldNormal), viewDir), 0.0);
          float limbGlow = pow(limb, 0.35);
          col = mix(vec3(1.0, 0.42, 0.08), col, 0.35 + limbGlow * 0.65);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const sunPhotosphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(SUN_RADIUS, 4),
      this.solarSunShaderMat,
    );
    this.solarSunGroup.add(sunPhotosphere);

    const sunChromosphere = new THREE.Mesh(
      new THREE.SphereGeometry(SUN_RADIUS * 1.055, 48, 32),
      new THREE.MeshBasicMaterial({
        color: '#ff9d2e',
        transparent: true,
        opacity: 0.34,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.solarSunGroup.add(sunChromosphere);

    const coronaSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.createSolarCoronaTexture(),
        color: '#fff4d2',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    coronaSprite.scale.setScalar(SUN_RADIUS * 5.6);
    this.solarSunGroup.add(coronaSprite);

    // 1 AU ecliptic orbit around (0, 0, 0) through Earth: a 1-pixel line (a wide ring would cut
    // across the view as a pale band near Earth). It fades out when the camera is close to Earth.
    const orbitPts: THREE.Vector3[] = [];
    const ORBIT_SEGMENTS = 1024;
    for (let i = 0; i < ORBIT_SEGMENTS; i++) {
      const a = (i / ORBIT_SEGMENTS) * Math.PI * 2;
      orbitPts.push(new THREE.Vector3(Math.cos(a) * SUN_EARTH_DISTANCE, 0, Math.sin(a) * SUN_EARTH_DISTANCE));
    }
    this.earthOrbitLineMat = new THREE.LineBasicMaterial({
      color: '#9fc8ff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const earthOrbitLine = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(orbitPts),
      this.earthOrbitLineMat,
    );
    earthOrbitLine.frustumCulled = false;
    this.solarSunGroup.add(earthOrbitLine);

    // Layer-1 PointLight at (0,0,0) (decay = 0) illuminates the Moon's true lunar phases from the Sun
    this.solarPointLight = new THREE.PointLight('#fff6dc', 2.25, 0, 0);
    this.solarPointLight.layers.set(1);
    this.scene.add(this.solarPointLight);

    // Shadow-casting Sunlight focused locally on Earth from the Sun's direction (-X)
    this.sunLight = new THREE.DirectionalLight('#fff0c2', 1.9);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 0.2;
    this.sunLight.shadow.camera.far = 5.5;
    const sd = 1.05;
    this.sunLight.shadow.camera.left = -sd;
    this.sunLight.shadow.camera.right = sd;
    this.sunLight.shadow.camera.top = sd;
    this.sunLight.shadow.camera.bottom = -sd;
    this.sunLight.shadow.bias = -0.0008;
    this.earthSystemGroup.add(this.sunLight);
    this.earthSystemGroup.add(this.sunLight.target);

    // 2. True-Scale Moon (R = 0.20453) orbiting Earth's axis at exact distance (45.252)
    this.moonOrbitTiltGroup = new THREE.Group();
    this.moonOrbitTiltGroup.rotation.x = 0.09; // 5.14° real lunar orbital inclination
    this.earthSystemGroup.add(this.moonOrbitTiltGroup);

    // Moon orbit (r = 384,400 km, 5.14° tilt) as a 1-pixel line; it fades when the camera is
    // right next to the Moon so it does not cut through the lunar disc.
    const moonOrbitPts: THREE.Vector3[] = [];
    for (let i = 0; i < 512; i++) {
      const a = (i / 512) * Math.PI * 2;
      moonOrbitPts.push(new THREE.Vector3(Math.cos(a) * EARTH_MOON_DISTANCE, 0, Math.sin(a) * EARTH_MOON_DISTANCE));
    }
    this.moonOrbitLineMat = new THREE.LineBasicMaterial({
      color: '#b8d2ff',
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    const moonOrbitLine = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(moonOrbitPts),
      this.moonOrbitLineMat,
    );
    moonOrbitLine.frustumCulled = false;
    this.moonOrbitTiltGroup.add(moonOrbitLine);

    this.moonOrbitGroup = new THREE.Group();
    this.moonOrbitGroup.rotation.y = this.moonOrbitAngle;
    this.moonOrbitTiltGroup.add(this.moonOrbitGroup);

    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(EARTH_MOON_DISTANCE, 0, 0);
    this.moonOrbitGroup.add(this.moonGroup);

    const moonMat = new THREE.MeshStandardMaterial({
      color: '#dfe6f2',
      emissive: new THREE.Color('#2c3a54'),
      emissiveIntensity: 0.24,
      roughness: 0.86,
      flatShading: true,
    });
    const craterMat = new THREE.MeshStandardMaterial({
      color: '#aeb9cc',
      emissive: new THREE.Color('#1f2a3f'),
      emissiveIntensity: 0.22,
      roughness: 0.92,
      flatShading: true,
    });

    const moonBody = new THREE.Group();
    moonBody.name = 'moonBody';

    const moonMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(MOON_RADIUS, 3),
      moonMat,
    );
    moonMesh.layers.enable(1); // Receives true solar phase lighting from Sun at (0,0,0)
    moonBody.add(moonMesh);

    // Scaled rimmed craters & mare basins proportional to MOON_RADIUS (0.20453)
    const craterScale = MOON_RADIUS / 0.052;
    const craterSpecs: [number, number, number, number][] = [
      [0.35, 0.25, 0.9, 0.013],
      [-0.48, 0.38, 0.79, 0.0105],
      [0.18, -0.52, 0.83, 0.0115],
      [-0.65, -0.25, 0.71, 0.009],
      [0.58, 0.42, -0.69, 0.012],
      [-0.25, 0.68, -0.69, 0.01],
      [0.12, -0.74, -0.66, 0.011],
      [-0.78, 0.12, 0.61, 0.0095],
      [0.64, -0.35, 0.68, 0.0108],
    ];
    for (const [cx, cy, cz, crRaw] of craterSpecs) {
      const cr = crRaw * craterScale;
      const dir = new THREE.Vector3(cx, cy, cz).normalize();
      const craterGroup = new THREE.Group();
      craterGroup.position.copy(dir.clone().multiplyScalar(MOON_RADIUS * 0.975));
      craterGroup.lookAt(dir.clone().multiplyScalar(MOON_RADIUS * 2.5));

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(cr, cr * 0.24, 6, 14),
        craterMat,
      );
      rim.layers.enable(1);
      const basin = new THREE.Mesh(
        new THREE.CircleGeometry(cr * 0.85, 12),
        craterMat,
      );
      basin.position.z = -0.002;
      basin.layers.enable(1);
      craterGroup.add(rim, basin);
      moonBody.add(craterGroup);
    }
    this.moonGroup.add(moonBody);

    const moonHalo = new THREE.Mesh(
      new THREE.IcosahedronGeometry(MOON_RADIUS * 1.15, 2),
      new THREE.MeshBasicMaterial({
        color: '#b8d2ff',
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    this.moonGroup.add(moonHalo);

    this.moonGroup.updateMatrixWorld(true);
    this.moonGroup.getWorldPosition(this.prevMoonWorldPos);

    // Moon directional light to illuminate silver edges on Earth's terrain at night
    this.moonLight = new THREE.DirectionalLight('#b8d4ff', 0.0);
    this.earthSystemGroup.add(this.moonLight);
    this.earthSystemGroup.add(this.moonLight.target);
  }

  private initFireflies() {
    const count = 38;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Distributed in the atmosphere shell between planet (0.82) and inner glass orb (1.36)
      const dir = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5,
      ).normalize();
      const r = 0.84 + Math.random() * 0.48;
      const pos = dir.multiplyScalar(r);
      this.firefliesBasePositions.push(pos);
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Soft circular glow sprite texture
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 248, 150, 1)');
    grad.addColorStop(0.4, 'rgba(215, 245, 110, 0.65)');
    grad.addColorStop(1, 'rgba(180, 230, 80, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const spriteTex = new THREE.CanvasTexture(canvas);

    this.firefliesMat = new THREE.PointsMaterial({
      map: spriteTex,
      size: 0.065,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.firefliesPoints = new THREE.Points(geo, this.firefliesMat);
    this.planetRoot.add(this.firefliesPoints);
  }

  private initThemeAtmosphere() {
    this.themeDecorGroup = new THREE.Group();
    this.planetRoot.add(this.themeDecorGroup);

    this.themeRingPivot = new THREE.Group();
    this.themeDecorGroup.add(this.themeRingPivot);

    const count = 64;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const dir = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5,
      ).normalize();
      const r = 0.86 + Math.random() * 0.46;
      const pos = dir.multiplyScalar(r);
      this.themeParticleMeta.push({
        basePos: pos,
        speed: 0.6 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
      });
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.75)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    this.themeParticlesMat = new THREE.PointsMaterial({
      map: tex,
      color: new THREE.Color('#ffffff'),
      size: 0.045,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    this.themeParticlesPoints = new THREE.Points(geo, this.themeParticlesMat);
    this.themeParticlesPoints.visible = false;
    this.planetRoot.add(this.themeParticlesPoints);
  }

  private rebuildThemeRing(
    style: ThemeRingStyle,
    ringColorHex: string,
    zodiacIndex?: number,
  ) {
    while (this.themeRingPivot.children.length > 0) {
      const child = this.themeRingPivot.children[0];
      this.themeRingPivot.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
    }

    this.activeRingStyle = style;
    this.themeRingPivot.rotation.set(0, 0, 0);

    if (style === 'none') return;

    if (style === 'saturn') {
      this.themeRingPivot.rotation.set(1.26, 0.24, 0.16);
      const innerGeo = new THREE.RingGeometry(0.95, 1.04, 72);
      const innerMat = new THREE.MeshBasicMaterial({
        color: ringColorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
      });
      const innerRing = new THREE.Mesh(innerGeo, innerMat);

      const mainGeo = new THREE.RingGeometry(1.07, 1.32, 72);
      const mainMat = new THREE.MeshBasicMaterial({
        color: ringColorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      const mainRing = new THREE.Mesh(mainGeo, mainMat);

      const outerGeo = new THREE.RingGeometry(1.34, 1.4, 72);
      const outerMat = new THREE.MeshBasicMaterial({
        color: '#fff6db',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      });
      const outerRing = new THREE.Mesh(outerGeo, outerMat);

      this.themeRingPivot.add(innerRing, mainRing, outerRing);
    } else if (style === 'ice') {
      this.themeRingPivot.rotation.set(0.22, 0.18, 1.36);
      const iceGeo = new THREE.RingGeometry(1.04, 1.24, 64);
      const iceMat = new THREE.MeshBasicMaterial({
        color: ringColorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      });
      const iceRing = new THREE.Mesh(iceGeo, iceMat);

      const thinTorus = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.004, 8, 64),
        new THREE.MeshBasicMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.55,
        }),
      );
      this.themeRingPivot.add(iceRing, thinTorus);
    } else if (style === 'gold') {
      this.themeRingPivot.rotation.set(1.18, -0.3, 0.25);
      const goldMat = new THREE.MeshStandardMaterial({
        color: ringColorHex,
        emissive: new THREE.Color(ringColorHex),
        emissiveIntensity: 0.35,
        metalness: 0.85,
        roughness: 0.22,
      });
      const primary = new THREE.Mesh(
        new THREE.TorusGeometry(1.12, 0.0085, 10, 72),
        goldMat,
      );
      const secondary = new THREE.Mesh(
        new THREE.TorusGeometry(1.22, 0.0045, 8, 72),
        new THREE.MeshBasicMaterial({
          color: '#fff3ba',
          transparent: true,
          opacity: 0.55,
        }),
      );
      secondary.rotation.x = 0.28;
      this.themeRingPivot.add(primary, secondary);
    } else if (style === 'zodiac') {
      this.themeRingPivot.rotation.set(1.22, 0.18, -0.18);
      const astrolabeMat = new THREE.MeshStandardMaterial({
        color: ringColorHex,
        emissive: new THREE.Color(ringColorHex),
        emissiveIntensity: 0.3,
        metalness: 0.82,
        roughness: 0.25,
      });
      const mainRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.13, 0.0065, 10, 72),
        astrolabeMat,
      );
      this.themeRingPivot.add(mainRing);

      // 12 Zodiac star-nodes around the celestial ring; active zodiac node glows brightly
      const starGeoNormal = new THREE.OctahedronGeometry(0.015, 0);
      const starGeoActive = new THREE.OctahedronGeometry(0.032, 0);
      const starMatNormal = new THREE.MeshBasicMaterial({
        color: '#ffe89c',
        transparent: true,
        opacity: 0.72,
      });
      const starMatActive = new THREE.MeshBasicMaterial({
        color: '#ffffff',
      });

      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const isActive = zodiacIndex === i;
        const node = new THREE.Mesh(
          isActive ? starGeoActive.clone() : starGeoNormal.clone(),
          isActive ? starMatActive.clone() : starMatNormal.clone(),
        );
        node.position.set(Math.cos(angle) * 1.13, Math.sin(angle) * 1.13, 0);
        this.themeRingPivot.add(node);
      }
      starGeoNormal.dispose();
      starGeoActive.dispose();
      starMatNormal.dispose();
      starMatActive.dispose();
    }
  }

  private populateInitialWorld() {
    // 1. Stone Well at the center of "Little Meadow"
    this.placeStaticObject('well', this.wellDirection, 0, false, false);

    // 2. Ten Pastel Houses distributed across the globe in four distinct neighborhoods
    const westSquare = new THREE.Vector3(-0.80, 0.24, 0.54).normalize();
    const eastBackSquare = new THREE.Vector3(0.54, -0.24, -0.80).normalize();
    const southSquare = new THREE.Vector3(-0.04, -0.66, -0.75).normalize();

    const houseConfigs: { dir: THREE.Vector3; hub: THREE.Vector3 }[] = [
      // Front Meadow Village (+Z) — spaced generously around the stone well
      { dir: new THREE.Vector3(-0.36, 0.30, 0.88).normalize(), hub: this.wellDirection },
      { dir: new THREE.Vector3(-0.01, 0.38, 0.92).normalize(), hub: this.wellDirection },
      { dir: new THREE.Vector3(-0.38, 0.08, 0.92).normalize(), hub: this.wellDirection },
      { dir: new THREE.Vector3(0.08, 0.12, 0.99).normalize(), hub: this.wellDirection },
      // Western Sunset Ridge (-X)
      { dir: new THREE.Vector3(-0.74, 0.36, 0.56).normalize(), hub: westSquare },
      { dir: new THREE.Vector3(-0.88, 0.16, 0.44).normalize(), hub: westSquare },
      // Back-Eastern Highland Hamlet (+X / -Z)
      { dir: new THREE.Vector3(0.64, -0.14, -0.75).normalize(), hub: eastBackSquare },
      { dir: new THREE.Vector3(0.38, -0.36, -0.85).normalize(), hub: eastBackSquare },
      { dir: new THREE.Vector3(0.82, 0.14, -0.55).normalize(), hub: eastBackSquare },
      // Southern Valley Overlook (-Y / -Z)
      { dir: new THREE.Vector3(-0.14, -0.64, -0.76).normalize(), hub: southSquare },
    ];

    const initialHouses: PlacedObjectEntity[] = [];
    houseConfigs.forEach(({ dir, hub }, idx) => {
      const houseYaw = this.computeYawFacingTarget(dir, hub);
      const hObj = this.placeStaticObject('house', dir, houseYaw, true, false);
      initialHouses.push(hObj);

      // Add stepping stone path outside each cottage's front doorstep toward its neighborhood square
      const doorDir = this.getBuildingEntranceDir(hObj, 0);
      const midDir = doorDir.clone().lerp(hub, 0.42).normalize();
      const pathYaw = this.computeYawFacingTarget(midDir, hub);
      this.placeStaticObject('path', midDir, pathYaw + idx * 0.1, true, false);
    });

    // 3. White Windmill on the breezy western knoll overlooking the meadow
    const windmillDir = new THREE.Vector3(-0.52, 0.36, 0.77).normalize();
    const windmillYaw = this.computeYawFacingTarget(windmillDir, this.wellDirection);
    this.placeStaticObject('windmill', windmillDir, windmillYaw, true, false);

    // 4. Striped Cliff-Top Lighthouse on the eastern coastal promontory overlooking Sea 1
    const lighthouseDir = new THREE.Vector3(0.62, 0.34, 0.71).normalize();
    this.placeStaticObject('lighthouse', lighthouseDir, -0.4, true, false);

    // 5. Continuous 10-Segment Tangential Wooden Fence Corral enclosing the Sheep Pasture
    const pRight = new THREE.Vector3()
      .crossVectors(UP_VEC, this.pastureCenter)
      .normalize();
    const pUp = new THREE.Vector3()
      .crossVectors(this.pastureCenter, pRight)
      .normalize();
    const fenceSegments = 10;
    for (let i = 0; i < fenceSegments; i++) {
      const angle = (i / fenceSegments) * Math.PI * 2;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const fDir = this.pastureCenter
        .clone()
        .addScaledVector(pRight, cosA * this.pastureRadius)
        .addScaledVector(pUp, sinA * this.pastureRadius)
        .normalize();
      const outwardDir = this.pastureCenter
        .clone()
        .addScaledVector(pRight, cosA * (this.pastureRadius + 0.08))
        .addScaledVector(pUp, sinA * (this.pastureRadius + 0.08))
        .normalize();
      // Align local +Z outward so the fence's local X rails run strictly tangent to the pasture perimeter
      const fenceYaw = this.computeYawFacingTarget(fDir, outwardDir);
      this.placeStaticObject('fence', fDir, fenceYaw, true, false);
    }

    // 6. Rounded Oaks across the grassy hills around the globe
    const oakDirs = [
      new THREE.Vector3(-0.48, 0.48, 0.73).normalize(),
      new THREE.Vector3(-0.22, 0.52, 0.82).normalize(),
      new THREE.Vector3(0.24, 0.46, 0.85).normalize(),
      new THREE.Vector3(-0.66, 0.18, 0.73).normalize(),
      new THREE.Vector3(-0.58, -0.28, 0.76).normalize(),
      new THREE.Vector3(0.15, -0.56, 0.81).normalize(),
      new THREE.Vector3(0.45, 0.58, -0.68).normalize(),
      new THREE.Vector3(-0.32, 0.42, -0.85).normalize(),
      new THREE.Vector3(0.76, 0.32, -0.56).normalize(),
      new THREE.Vector3(-0.86, -0.18, 0.48).normalize(),
      new THREE.Vector3(0.22, -0.62, -0.75).normalize(),
    ];
    oakDirs.forEach((d, i) => {
      this.placeStaticObject('oak', d, i * 1.7, true, false);
    });

    // 7. Narrow Pines near the northern snowy mountain & high ridges
    const pineDirs = [
      new THREE.Vector3(0.05, 0.78, 0.62).normalize(),
      new THREE.Vector3(-0.18, 0.82, 0.54).normalize(),
      new THREE.Vector3(0.28, 0.79, 0.54).normalize(),
      new THREE.Vector3(0.35, 0.84, -0.41).normalize(),
      new THREE.Vector3(-0.26, 0.86, -0.44).normalize(),
      new THREE.Vector3(0.02, 0.88, -0.47).normalize(),
      new THREE.Vector3(-0.42, 0.74, 0.52).normalize(),
    ];
    pineDirs.forEach((d, i) => {
      this.placeStaticObject('pine', d, i * 2.1, true, false);
    });

    // 8. Palms beside the coast (along sandy beaches of both turquoise seas)
    const palmDirs = [
      new THREE.Vector3(0.32, -0.08, 0.94).normalize(),
      new THREE.Vector3(0.38, -0.26, 0.88).normalize(),
      new THREE.Vector3(0.52, 0.14, 0.84).normalize(),
      new THREE.Vector3(0.84, -0.05, 0.54).normalize(),
      new THREE.Vector3(-0.38, -0.18, -0.91).normalize(),
      new THREE.Vector3(-0.88, 0.12, -0.46).normalize(),
    ];
    palmDirs.forEach((d, i) => {
      this.placeStaticObject('palm', d, i * 1.4, true, false);
    });

    // 9. Meadow Flowers across the neighborhoods
    const flowerDirs = [
      new THREE.Vector3(-0.26, 0.34, 0.90).normalize(),
      new THREE.Vector3(0.06, 0.28, 0.96).normalize(),
      new THREE.Vector3(-0.82, 0.28, 0.50).normalize(),
      new THREE.Vector3(0.48, -0.18, -0.86).normalize(),
      new THREE.Vector3(-0.04, -0.58, -0.81).normalize(),
    ];
    flowerDirs.forEach((d, i) => {
      this.placeStaticObject('flower', d, i * 0.9, true, false);
    });

    // 10. Cozy Village & Global Landmarks (Campfires, Beehives, Lanterns away from the well, Watchtower, Dock)
    this.placeStaticObject(
      'campfire',
      new THREE.Vector3(-0.18, 0.05, 0.98).normalize(),
      0.4,
      true,
      false,
    );
    this.placeStaticObject(
      'campfire',
      eastBackSquare,
      1.1,
      true,
      false,
    );
    this.placeStaticObject(
      'beehive',
      new THREE.Vector3(-0.15, 0.44, 0.88).normalize(),
      0.8,
      true,
      false,
    );
    this.placeStaticObject(
      'beehive',
      new THREE.Vector3(-0.82, 0.04, 0.57).normalize(),
      -0.6,
      true,
      false,
    );
    // Streetlamps positioned along outer avenues across the globe, far clear of the stone well plaza
    const lanternDirs = [
      new THREE.Vector3(-0.28, 0.44, 0.85).normalize(),
      new THREE.Vector3(0.18, 0.26, 0.95).normalize(),
      new THREE.Vector3(-0.78, 0.22, 0.58).normalize(),
      new THREE.Vector3(0.48, -0.28, -0.83).normalize(),
    ];
    lanternDirs.forEach((lDir, idx) => {
      this.placeStaticObject('lantern', lDir, idx * 0.9 - 0.4, true, false);
    });
    const watchtowerDir = new THREE.Vector3(-0.34, 0.65, 0.68).normalize();
    const watchtowerYaw = this.computeYawFacingTarget(
      watchtowerDir,
      this.wellDirection,
    );
    this.placeStaticObject(
      'watchtower',
      watchtowerDir,
      watchtowerYaw,
      true,
      false,
    );
    const dockDir = new THREE.Vector3(0.285, -0.04, 0.958).normalize();
    this.placeStaticObject(
      'dock',
      dockDir,
      1.50,
      true,
      false,
    );
    const dockShorePathDir = new THREE.Vector3(0.19, -0.02, 0.981).normalize();
    const dockShorePathYaw = this.computeYawFacingTarget(dockShorePathDir, dockDir);
    this.placeStaticObject('path', dockShorePathDir, dockShorePathYaw, true, false);

    // 11. Water Life: Sailboats & Paddling Swans/Ducks on the turquoise seas
    this.spawnSailboat(new THREE.Vector3(0.62, -0.14, 0.77).normalize(), false);
    this.spawnSailboat(new THREE.Vector3(-0.66, -0.14, -0.73).normalize(), false);
    this.spawnDuckFlock(new THREE.Vector3(0.52, -0.22, 0.82).normalize(), false);

    // 12. Hot Air Balloon drifting gently in the upper atmosphere
    this.spawnBalloon(new THREE.Vector3(0.35, 0.52, 0.78).normalize(), false);

    // 13. Twelve Villagers distributed across the 10 houses around the entire globe
    for (let i = 0; i < 12; i++) {
      const homeObj = initialHouses[i % initialHouses.length];
      const lateral = ((i % 3) - 1) * 0.016;
      const startDir = this.getBuildingEntranceDir(homeObj, lateral);
      this.spawnVillager(startDir, false);
    }

    // 14. Eight White Sheep grazing safely inside the fenced sheep pasture corral
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + (i % 2) * 0.2;
      const radialDist = i < 3 ? 0.028 : 0.056;
      const sDir = this.pastureCenter
        .clone()
        .addScaledVector(pRight, Math.cos(angle) * radialDist)
        .addScaledVector(pUp, Math.sin(angle) * radialDist)
        .normalize();
      this.spawnSheep(sDir, false, true);
    }

    // 15. Three Puffy Clouds following curved paths around the world
    const cloudDirs = [
      new THREE.Vector3(-0.28, 0.38, 0.88).normalize(),
      new THREE.Vector3(0.68, 0.25, -0.68).normalize(),
      new THREE.Vector3(-0.55, -0.48, -0.68).normalize(),
    ];
    cloudDirs.forEach((d, idx) => {
      this.spawnCloud(d, false, idx === 0 ? 3.5 : 8.0 + idx * 4.0, false);
    });
  }

  private getObjectCollisionRadius(type: PlacedObjectType): number {
    switch (type) {
      case 'house':
        return 0.054;
      case 'windmill':
        return 0.056;
      case 'lighthouse':
        return 0.056;
      case 'watchtower':
        return 0.054;
      case 'well':
        return 0.035;
      case 'campfire':
        return 0.032;
      case 'beehive':
        return 0.025;
      case 'oak':
        return 0.022;
      case 'pine':
        return 0.019;
      case 'palm':
        return 0.019;
      case 'lantern':
        return 0.011;
      default:
        return 0;
    }
  }

  private computeYawFacingTarget(
    dir: THREE.Vector3,
    targetDir: THREE.Vector3,
  ): number {
    const surface = this.terrain.getSurfacePointAndNormal(dir);
    const tangent = targetDir
      .clone()
      .sub(dir)
      .projectOnPlane(surface.normal)
      .normalize();
    if (tangent.lengthSq() < 1e-6) return 0;
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(
      UP_VEC,
      surface.normal,
    );
    const localTangent = tangent
      .clone()
      .applyQuaternion(alignQuat.clone().invert());
    return Math.atan2(localTangent.x, localTangent.z);
  }

  private getBuildingEntranceDir(
    obj: PlacedObjectEntity,
    lateralOffset = 0,
  ): THREE.Vector3 {
    const surface = this.terrain.getSurfacePointAndNormal(obj.dir);
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(
      UP_VEC,
      surface.normal,
    );
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_VEC, obj.yaw);
    const fullQuat = alignQuat.multiply(yawQuat);

    if (obj.type === 'dock' || obj.type === 'bridge') {
      // Approach the landward end of the dock or bridge
      const reach = obj.type === 'dock' ? 0.068 : 0.038;
      const axisZ = new THREE.Vector3(0, 0, 1)
        .applyQuaternion(fullQuat)
        .normalize();
      const endA = obj.dir.clone().addScaledVector(axisZ, -reach).normalize();
      const endB = obj.dir.clone().addScaledVector(axisZ, reach).normalize();
      const surfA = this.terrain.getSurfacePointAndNormal(endA);
      return !surfA.isWater ? endA : endB;
    }

    const frontTangent = new THREE.Vector3(0, 0, 1)
      .applyQuaternion(fullQuat)
      .normalize();
    const rightTangent = new THREE.Vector3(1, 0, 0)
      .applyQuaternion(fullQuat)
      .normalize();
    const clearance = this.getObjectCollisionRadius(obj.type) + 0.022;

    const candidate = obj.dir
      .clone()
      .addScaledVector(frontTangent, clearance)
      .addScaledVector(rightTangent, lateralOffset)
      .normalize();

    // Ensure the entrance point itself isn't underwater
    const candSurf = this.terrain.getSurfacePointAndNormal(candidate);
    if (!candSurf.isWater) {
      return candidate;
    }
    return obj.dir
      .clone()
      .addScaledVector(frontTangent, -clearance)
      .normalize();
  }

  private getFenceSegmentOnSphere(fenceObj: PlacedObjectEntity): {
    segA: THREE.Vector3;
    segB: THREE.Vector3;
    railAxis: THREE.Vector3;
  } {
    const surface = this.terrain.getSurfacePointAndNormal(fenceObj.dir);
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(
      UP_VEC,
      surface.normal,
    );
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(
      UP_VEC,
      fenceObj.yaw,
    );
    const fullQuat = alignQuat.multiply(yawQuat);
    const railAxis = new THREE.Vector3(1, 0, 0)
      .applyQuaternion(fullQuat)
      .normalize();
    const halfSpan = 0.035;
    const segA = fenceObj.dir
      .clone()
      .addScaledVector(railAxis, -halfSpan)
      .normalize();
    const segB = fenceObj.dir
      .clone()
      .addScaledVector(railAxis, halfSpan)
      .normalize();
    return { segA, segB, railAxis };
  }

  private closestPointOnSphereSegment(
    pt: THREE.Vector3,
    segA: THREE.Vector3,
    segB: THREE.Vector3,
  ): THREE.Vector3 {
    const ab = segB.clone().sub(segA);
    const lenSq = ab.lengthSq();
    if (lenSq < 1e-8) return segA.clone();
    const ap = pt.clone().sub(segA);
    const t = THREE.MathUtils.clamp(ap.dot(ab) / lenSq, 0, 1);
    return segA.clone().addScaledVector(ab, t).normalize();
  }

  private getRainbowFootDirs(
    dir: THREE.Vector3,
    yaw: number,
  ): [THREE.Vector3, THREE.Vector3] {
    const surface = this.terrain.getSurfacePointAndNormal(dir);
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(
      UP_VEC,
      surface.normal,
    );
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_VEC, yaw);
    const fullQuat = alignQuat.multiply(yawQuat);
    const xAxis = new THREE.Vector3(1, 0, 0).applyQuaternion(fullQuat);
    const footA = surface.point.clone().addScaledVector(xAxis, -0.058).normalize();
    const footB = surface.point.clone().addScaledVector(xAxis, 0.058).normalize();
    return [footA, footB];
  }

  private findCollisionFreeRainbowYaw(dir: THREE.Vector3): number {
    let bestYaw = -0.25;
    let bestScore = -999;
    const surf = this.terrain.getSurfacePointAndNormal(dir);
    const alignQuat = new THREE.Quaternion().setFromUnitVectors(
      UP_VEC,
      surf.normal,
    );

    for (let step = 0; step < 24; step++) {
      const candidateYaw = (step / 24) * Math.PI;
      const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_VEC, candidateYaw);
      const q = alignQuat.clone().multiply(yawQuat);
      let minClear = 999;

      for (let aStep = 0; aStep <= 8; aStep++) {
        const a = (aStep / 8) * Math.PI;
        const lx = Math.cos(a) * 0.068;
        const ly = 0.016 + Math.sin(a) * 0.068;
        const pt = new THREE.Vector3(lx, ly, 0).applyQuaternion(q).add(surf.point);
        const ptDir = pt.clone().normalize();

        for (const obj of this.placedObjects) {
          const r = this.getObjectCollisionRadius(obj.type);
          if (r <= 0) continue;
          const d = ptDir.distanceTo(obj.dir) * 0.75 - (r + 0.024);
          if (d < minClear) minClear = d;
        }
      }

      if (minClear > bestScore) {
        bestScore = minClear;
        bestYaw = candidateYaw;
      }
    }
    return bestYaw;
  }

  private isPositionClearOfObstacles(
    dir: THREE.Vector3,
    extraMargin = 0.012,
    allowInsidePasture = false,
  ): boolean {
    const surf = this.terrain.getSurfacePointAndNormal(dir);
    if (surf.isWater || surf.isMountain) return false;
    if (surf.normal.dot(dir) < 0.75) return false;

    if (
      !allowInsidePasture &&
      dir.distanceTo(this.pastureCenter) < this.pastureRadius + extraMargin
    ) {
      return false;
    }

    for (const obj of this.placedObjects) {
      if (obj.type === 'fence') {
        const { segA, segB } = this.getFenceSegmentOnSphere(obj);
        const closest = this.closestPointOnSphereSegment(dir, segA, segB);
        if (dir.distanceTo(closest) < 0.015 + extraMargin) {
          return false;
        }
        continue;
      }
      if (obj.type === 'rainbow') {
        const [footA, footB] = this.getRainbowFootDirs(obj.dir, obj.yaw);
        if (
          dir.distanceTo(footA) < 0.026 + extraMargin ||
          dir.distanceTo(footB) < 0.026 + extraMargin
        ) {
          return false;
        }
        continue;
      }
      const r = this.getObjectCollisionRadius(obj.type);
      if (r > 0 && dir.distanceTo(obj.dir) < r + extraMargin) {
        return false;
      }
    }
    return true;
  }

  private orientObjectOnSurface(
    obj: THREE.Object3D,
    dir: THREE.Vector3,
    yaw: number,
    normalOffset = 0,
    stickToSeaLevel = false,
    useRadialUp = false,
  ) {
    const surface = this.terrain.getSurfacePointAndNormal(dir);
    const normDir = dir.clone().normalize();
    const basePoint = stickToSeaLevel
      ? normDir.clone().multiplyScalar(this.terrain.seaLevel)
      : surface.point;
    const upNormal = stickToSeaLevel || useRadialUp ? normDir : surface.normal;

    const pos = basePoint.clone().addScaledVector(upNormal, normalOffset);
    obj.position.copy(pos);

    const alignQuat = new THREE.Quaternion().setFromUnitVectors(UP_VEC, upNormal);
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_VEC, yaw);
    obj.quaternion.copy(alignQuat).multiply(yawQuat);
  }

  public placeStaticObject(
    type: PlacedObjectType,
    dir: THREE.Vector3,
    yaw = Math.random() * Math.PI * 2,
    removable = true,
    withSparkles = true,
  ): PlacedObjectEntity {
    const normDir = dir.clone().normalize();
    let meshGroup: THREE.Group;
    let windmillRotor: THREE.Object3D | undefined;
    let lighthouseBeamPivot: THREE.Object3D | undefined;
    let lighthouseConeMats: THREE.MeshBasicMaterial[] | undefined;
    let lighthousePointLight: THREE.PointLight | undefined;
    let windowMaterials: THREE.MeshStandardMaterial[] | undefined;
    let campfireFlameGroup: THREE.Group | undefined;
    let campfireEmbers: THREE.Points | undefined;
    let campfireLight: THREE.PointLight | undefined;
    let watchtowerFlag: THREE.Mesh | undefined;
    let butterflySwarm: THREE.Group | undefined;

    if (type === 'house') {
      const res = createPastelHouseMesh(this.houseCounter++);
      meshGroup = res.group;
      windowMaterials = res.windowMaterials;
    } else if (type === 'windmill') {
      const res = createWhiteWindmillMesh();
      meshGroup = res.group;
      windmillRotor = res.rotor;
      windowMaterials = res.windowMaterials;
    } else if (type === 'lighthouse') {
      const res = createStripedLighthouseMesh();
      meshGroup = res.group;
      lighthouseBeamPivot = res.beamPivot;
      lighthouseConeMats = res.coneMats;
      lighthousePointLight = res.pointLight;
      windowMaterials = res.windowMaterials;
    } else if (type === 'well') {
      meshGroup = createStoneWellMesh();
    } else if (type === 'fence') {
      meshGroup = createWoodenFenceMesh();
    } else if (type === 'path') {
      meshGroup = createSteppingPathMesh();
    } else if (type === 'oak') {
      meshGroup = createOakTreeMesh();
    } else if (type === 'pine') {
      const surface = this.terrain.getSurfacePointAndNormal(normDir);
      meshGroup = createPineTreeMesh(surface.isMountain || normDir.y > 0.65);
    } else if (type === 'palm') {
      meshGroup = createPalmTreeMesh();
    } else if (type === 'dock' || type === 'bridge') {
      const res = createWoodenDockMesh(type === 'bridge');
      meshGroup = res.group;
      windowMaterials = res.windowMaterials;
    } else if (type === 'campfire') {
      const res = createCampfireMesh();
      meshGroup = res.group;
      campfireFlameGroup = res.flameGroup;
      campfireEmbers = res.embers;
      campfireLight = res.light;
    } else if (type === 'watchtower') {
      const res = createStoneWatchtowerMesh();
      meshGroup = res.group;
      watchtowerFlag = res.flagMesh;
      windowMaterials = res.windowMaterials;
    } else if (type === 'beehive') {
      const res = createBeehiveMesh();
      meshGroup = res.group;
      butterflySwarm = res.butterflySwarm;
    } else if (type === 'lantern') {
      const res = createLanternPostMesh();
      meshGroup = res.group;
      windowMaterials = res.windowMaterials;
    } else if (type === 'rainbow') {
      meshGroup = createRainbowArchMesh();
    } else {
      meshGroup = createFlowerClusterMesh();
    }

    const stickToSea = type === 'dock' || type === 'bridge';
    const useRadialUp = stickToSea || type === 'lighthouse';
    this.orientObjectOnSurface(meshGroup, normDir, yaw, 0, stickToSea, useRadialUp);
    this.objectsGroup.add(meshGroup);

    const isTree = type === 'oak' || type === 'pine' || type === 'palm';
    const initialGrowth = isTree ? 0.82 + Math.random() * 0.22 : 1.0;

    const entity: PlacedObjectEntity = {
      id: `${type}_${Date.now()}_${Math.random()}`,
      type,
      dir: normDir,
      yaw,
      mesh: meshGroup,
      baseScale: 1.0,
      growth: initialGrowth,
      targetGrowth: initialGrowth,
      bounceTime: withSparkles ? 0.0 : 10.0,
      bounceActive: withSparkles,
      windmillRotor,
      lighthouseBeamPivot,
      lighthouseConeMats,
      lighthousePointLight,
      windowMaterials,
      campfireFlameGroup,
      campfireEmbers,
      campfireLight,
      watchtowerFlag,
      butterflySwarm,
      removable,
    };

    if (withSparkles) {
      meshGroup.scale.setScalar(0.01);
      this.emitSparklesAtDir(normDir, '#ffe484');
    } else {
      meshGroup.scale.setScalar(initialGrowth);
    }

    this.placedObjects.push(entity);
    return entity;
  }

  private spawnSailboat(dir: THREE.Vector3, withSparkles = true) {
    let waterDir = dir.clone().normalize();
    const surf = this.terrain.getSurfacePointAndNormal(waterDir);
    if (!surf.isWater) {
      const nearestWater = this.terrain.findNearestWaterDirection(waterDir, 0.95);
      if (nearestWater) {
        waterDir = nearestWater;
      } else {
        this.terrain.sculptAtDirection(waterDir, 'lake');
        this.realignAllObjectsToTerrain();
      }
    }

    const { group, hullGroup, lanternMat } = createSailboatMesh(this.boatCounter++);
    const yaw = Math.random() * Math.PI * 2;
    this.orientObjectOnSurface(group, waterDir, yaw, 0, true);
    this.inhabitantsGroup.add(group);

    const targetDir = this.pickRandomWaterTarget(waterDir);
    const entity: SailboatEntity = {
      id: `sailboat_${Date.now()}_${Math.random()}`,
      mesh: group,
      hullGroup,
      lanternMat,
      dir: waterDir,
      targetDir,
      speed: 0.048 + Math.random() * 0.02,
      bobPhase: Math.random() * Math.PI * 2,
      yaw,
    };

    if (withSparkles) {
      this.emitSparklesAtDir(waterDir, '#7ef2e6', this.terrain.seaLevel);
    }

    this.sailboats.push(entity);
  }

  private spawnDuckFlock(dir: THREE.Vector3, withSparkles = true) {
    let waterDir = dir.clone().normalize();
    const surf = this.terrain.getSurfacePointAndNormal(waterDir);
    if (!surf.isWater) {
      const nearestWater = this.terrain.findNearestWaterDirection(waterDir, 0.95);
      if (nearestWater) {
        waterDir = nearestWater;
      } else {
        this.terrain.sculptAtDirection(waterDir, 'lake');
        this.realignAllObjectsToTerrain();
      }
    }

    const { group, rippleRings } = createSwanDuckFlockMesh();
    const yaw = Math.random() * Math.PI * 2;
    this.orientObjectOnSurface(group, waterDir, yaw, 0, true);
    this.inhabitantsGroup.add(group);

    const targetDir = this.pickRandomWaterTarget(waterDir);
    const entity: DuckEntity = {
      id: `duck_${Date.now()}_${Math.random()}`,
      mesh: group,
      rippleRings,
      dir: waterDir,
      targetDir,
      speed: 0.028 + Math.random() * 0.015,
      bobPhase: Math.random() * Math.PI * 2,
      yaw,
    };

    if (withSparkles) {
      this.emitSparklesAtDir(waterDir, '#ffffff', this.terrain.seaLevel);
    }

    this.ducks.push(entity);
  }

  private pickRandomWaterTarget(fromDir: THREE.Vector3): THREE.Vector3 {
    for (let attempt = 0; attempt < 24; attempt++) {
      const offset = new THREE.Vector3(
        (Math.random() - 0.5) * 0.36,
        (Math.random() - 0.5) * 0.36,
        (Math.random() - 0.5) * 0.36,
      );
      const candidate = fromDir.clone().add(offset).normalize();
      const surf = this.terrain.getSurfacePointAndNormal(candidate);
      if (surf.isWater) {
        return candidate;
      }
    }
    return this.terrain.findNearestWaterDirection(fromDir, 0.8) || fromDir.clone();
  }

  private spawnBalloon(dir: THREE.Vector3, withSparkles = true) {
    const normDir = dir.clone().normalize();
    const { group, burnerMat } = createHotAirBalloonMesh(this.balloonCounter++);

    const randVec = new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() + 0.5,
      Math.random() - 0.5,
    ).normalize();
    const orbitAxis = new THREE.Vector3()
      .crossVectors(normDir, randVec)
      .normalize();

    const baseAltitude = 1.02 + Math.random() * 0.1;
    group.position.copy(normDir).multiplyScalar(baseAltitude);
    group.quaternion.setFromUnitVectors(UP_VEC, normDir);
    this.atmosphereGroup.add(group);

    const entity: BalloonEntity = {
      id: `balloon_${Date.now()}_${Math.random()}`,
      mesh: group,
      burnerMat,
      orbitAxis,
      currentDir: normDir,
      orbitSpeed: 0.065 + Math.random() * 0.03,
      baseAltitude,
      phase: Math.random() * Math.PI * 2,
    };

    if (withSparkles) {
      this.emitSparklesAtDir(normDir, '#ffb8d1', baseAltitude);
    }

    this.balloons.push(entity);
  }

  private spawnShootingStar(dir: THREE.Vector3) {
    const normDir = dir.clone().normalize();
    const mesh = createShootingStarMesh();

    const randVec = new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() - 0.5,
      Math.random() - 0.5,
    ).normalize();
    const orbitAxis = new THREE.Vector3()
      .crossVectors(normDir, randVec)
      .normalize();

    const altitude = 1.22;
    mesh.position.copy(normDir).multiplyScalar(altitude);
    this.atmosphereGroup.add(mesh);

    const entity: ShootingStarEntity = {
      id: `star_${Date.now()}_${Math.random()}`,
      mesh,
      orbitAxis,
      currentDir: normDir,
      speed: 1.35,
      altitude,
      age: 0,
      maxAge: 1.65,
      sparkleTimer: 0,
    };

    this.shootingStars.push(entity);
    this.shootingStarGazeTimer = 2.4;
    this.emitSparklesAtDir(normDir, '#fff3a1', altitude);
  }

  private spawnVillager(dir: THREE.Vector3, withSparkles = true) {
    const normDir = dir.clone().normalize();
    const vIdx = this.villagerCounter++;
    const { group, bodyMesh, headGroup, leftLeg, rightLeg, leftArm, rightArm } =
      createVillagerMesh(vIdx);
    const yaw = Math.random() * Math.PI * 2;
    this.orientObjectOnSurface(group, normDir, yaw);
    this.inhabitantsGroup.add(group);

    const headingToWell = vIdx % 4 === 0;
    const targetDir = this.pickNextVillagerTarget(headingToWell, normDir);
    const entity: VillagerEntity = {
      id: `villager_${Date.now()}_${Math.random()}`,
      mesh: group,
      bodyMesh,
      headGroup,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      dir: normDir,
      targetDir,
      speed: 0.082 + Math.random() * 0.032,
      walkPhase: Math.random() * Math.PI * 2,
      pauseTimer: Math.random() * 1.2,
      headingToWell,
      bounceTime: withSparkles ? 0.0 : 10.0,
      yaw,
      stuckTimer: 0,
      steerSign: vIdx % 2 === 0 ? 1 : -1,
    };

    // Immediately resolve any spawn overlap with buildings or fences
    this.resolveVillagerCollisions(entity, []);
    this.orientObjectOnSurface(entity.mesh, entity.dir, entity.yaw);

    if (withSparkles) {
      this.emitSparklesAtDir(entity.dir, '#ffd180');
    }

    this.villagers.push(entity);
  }

  private sampleClearRingAroundHub(
    hubDir: THREE.Vector3,
    minRingRadius: number,
    maxRingRadius: number,
  ): THREE.Vector3 | null {
    const refUp = Math.abs(hubDir.y) < 0.9 ? UP_VEC : new THREE.Vector3(1, 0, 0);
    const ringRight = new THREE.Vector3().crossVectors(refUp, hubDir).normalize();
    const ringUp = new THREE.Vector3().crossVectors(hubDir, ringRight).normalize();

    for (let attempt = 0; attempt < 14; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const r =
        minRingRadius + Math.random() * Math.max(0.005, maxRingRadius - minRingRadius);
      const candidate = hubDir
        .clone()
        .addScaledVector(ringRight, Math.cos(angle) * r)
        .addScaledVector(ringUp, Math.sin(angle) * r)
        .normalize();
      if (this.isPositionClearOfObstacles(candidate, 0.018)) {
        return candidate;
      }
    }
    return null;
  }

  private pickNextVillagerTarget(
    headingToSocialHub: boolean,
    fromDir?: THREE.Vector3,
  ): THREE.Vector3 {
    const isEveningOrNight = this.timeOfDay > 0.42 && this.timeOfDay < 0.9;
    const campfires = this.placedObjects.filter((o) => o.type === 'campfire');

    // Count how many villagers are already near or heading toward the stone well
    const wellVisitorCount = this.villagers.filter(
      (v) =>
        v.dir.distanceTo(this.wellDirection) < 0.14 ||
        v.targetDir.distanceTo(this.wellDirection) < 0.14,
    ).length;

    if (headingToSocialHub) {
      // 1. At dusk and night, villagers gather around the outside ring of cozy campfires
      if (isEveningOrNight && campfires.length > 0 && Math.random() < 0.75) {
        const sortedFires = fromDir
          ? [...campfires].sort(
              (a, b) => a.dir.distanceTo(fromDir) - b.dir.distanceTo(fromDir),
            )
          : campfires;
        const cf = sortedFires[0];
        const baseR = this.getObjectCollisionRadius('campfire');
        const spot = this.sampleClearRingAroundHub(cf.dir, baseR + 0.026, baseR + 0.044);
        if (spot) return spot;
      }

      // 2. Only allow at most 2 villagers at a time to head to the Stone Well, and only if reasonably nearby
      const nearWellHemisphere = !fromDir || fromDir.distanceTo(this.wellDirection) < 0.85;
      if (wellVisitorCount < 2 && nearWellHemisphere && Math.random() < 0.45) {
        const wellBaseR = this.getObjectCollisionRadius('well');
        const wellSpot = this.sampleClearRingAroundHub(
          this.wellDirection,
          wellBaseR + 0.028,
          wellBaseR + 0.048,
        );
        if (wellSpot) return wellSpot;
      }

      // 3. Otherwise visit one of the other scenic community landmarks across the globe
      const communityHubs = this.placedObjects.filter(
        (o) =>
          o.type === 'campfire' ||
          o.type === 'windmill' ||
          o.type === 'watchtower' ||
          o.type === 'beehive' ||
          o.type === 'dock',
      );
      if (communityHubs.length > 0) {
        const filteredHubs = fromDir
          ? communityHubs.filter((h) => h.dir.distanceTo(fromDir) > 0.08)
          : communityHubs;
        const pool = filteredHubs.length > 0 ? filteredHubs : communityHubs;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        if (
          chosen.type === 'windmill' ||
          chosen.type === 'watchtower' ||
          chosen.type === 'dock'
        ) {
          return this.getBuildingEntranceDir(
            chosen,
            (Math.random() - 0.5) * 0.022,
          );
        }
        const hubR = this.getObjectCollisionRadius(chosen.type);
        const hubSpot = this.sampleClearRingAroundHub(
          chosen.dir,
          hubR + 0.026,
          hubR + 0.044,
        );
        if (hubSpot) return hubSpot;
      }
    }

    // Visit a cottage, watchtower, windmill, or dock around the globe
    const destinations = this.placedObjects.filter(
      (o) =>
        o.type === 'house' ||
        o.type === 'watchtower' ||
        o.type === 'windmill' ||
        o.type === 'dock',
    );
    if (destinations.length > 0) {
      // Exclude the building the villager is currently standing right in front of
      const candidates = fromDir
        ? destinations.filter((d) => d.dir.distanceTo(fromDir) > 0.09)
        : destinations;
      const pool = candidates.length > 0 ? candidates : destinations;

      // 70% of the time pick one of the 4 closest destinations in the villager's region; 30% trek across the globe
      let chosen: PlacedObjectEntity;
      if (fromDir && Math.random() < 0.7 && pool.length > 4) {
        const sorted = [...pool].sort(
          (a, b) => a.dir.distanceTo(fromDir) - b.dir.distanceTo(fromDir),
        );
        const localSlice = sorted.slice(0, 4);
        chosen = localSlice[Math.floor(Math.random() * localSlice.length)];
      } else {
        chosen = pool[Math.floor(Math.random() * pool.length)];
      }

      const lateral = (Math.random() - 0.5) * 0.022;
      // Target the front door threshold / porch outside the building, NEVER the building center!
      return this.getBuildingEntranceDir(chosen, lateral);
    }

    for (let attempt = 0; attempt < 16; attempt++) {
      const candidate = this.wellDirection
        .clone()
        .add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.34,
            (Math.random() - 0.5) * 0.34,
            0,
          ),
        )
        .normalize();
      if (this.isPositionClearOfObstacles(candidate, 0.014)) {
        return candidate;
      }
    }
    return this.wellDirection
      .clone()
      .add(new THREE.Vector3(0, 0.068, 0))
      .normalize();
  }

  private spawnSheep(
    dir: THREE.Vector3,
    withSparkles = true,
    forceInPasture?: boolean,
  ) {
    const normDir = dir.clone().normalize();
    const { group, headGroup, legs, tailMesh } = createSheepMesh();
    const yaw = Math.random() * Math.PI * 2;
    this.orientObjectOnSurface(group, normDir, yaw);
    this.inhabitantsGroup.add(group);

    const isInsideCorral =
      forceInPasture !== undefined
        ? forceInPasture
        : normDir.distanceTo(this.pastureCenter) < this.pastureRadius - 0.01;

    const entity: SheepEntity = {
      id: `sheep_${Date.now()}_${Math.random()}`,
      mesh: group,
      headGroup,
      legs,
      tailMesh,
      dir: normDir,
      targetDir: normDir.clone(),
      speed: 0.04 + Math.random() * 0.018,
      walkPhase: Math.random() * Math.PI * 2,
      grazeTimer: 0.8 + Math.random() * 2.4,
      isGrazing: true,
      bounceTime: withSparkles ? 0.0 : 10.0,
      yaw,
      inPasture: isInsideCorral,
    };

    this.resolveSheepCollisions(entity);
    this.orientObjectOnSurface(entity.mesh, entity.dir, entity.yaw);

    if (withSparkles) {
      this.emitSparklesAtDir(entity.dir, '#ffffff');
    }

    this.sheepList.push(entity);
  }

  private spawnCloud(
    dir: THREE.Vector3,
    withSparkles = true,
    initialRainTimer = 4.0,
    isSnow = false,
  ) {
    const normDir = dir.clone().normalize();
    const { group, rainLines, rainMat, snowPoints, snowMat } =
      createPuffyCloudMesh(isSnow);

    // Pick an orbital axis perpendicular to initial direction
    const randVec = new THREE.Vector3(
      Math.random() - 0.5,
      Math.random() + 0.4,
      Math.random() - 0.5,
    ).normalize();
    const orbitAxis = new THREE.Vector3()
      .crossVectors(normDir, randVec)
      .normalize();

    const altitude = 1.09 + Math.random() * 0.07; // Suspended inside the 1.50 glass orb above 0.75 planet
    group.position.copy(normDir).multiplyScalar(altitude);
    group.quaternion.setFromUnitVectors(UP_VEC, normDir);
    this.atmosphereGroup.add(group);

    const entity: CloudEntity = {
      id: `cloud_${Date.now()}_${Math.random()}`,
      isSnow,
      mesh: group,
      rainLines,
      rainMat,
      snowPoints,
      snowMat,
      orbitAxis,
      currentDir: normDir,
      orbitSpeed: 0.11 + Math.random() * 0.05,
      altitude,
      rainTimer: initialRainTimer,
      isRaining: isSnow, // Snow clouds begin gently snowing right away
      bounceTime: withSparkles ? 0.0 : 10.0,
    };

    if (withSparkles) {
      this.emitSparklesAtDir(normDir, isSnow ? '#ffffff' : '#cce8ff', altitude);
    }

    this.clouds.push(entity);
  }

  public emitSparklesAtDir(
    dir: THREE.Vector3,
    hexColor = '#ffe57f',
    customRadius?: number,
  ) {
    const surface = this.terrain.getSurfacePointAndNormal(dir);
    const origin = customRadius
      ? dir.clone().normalize().multiplyScalar(customRadius)
      : surface.point.clone().addScaledVector(surface.normal, 0.025);

    const count = 18;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities: THREE.Vector3[] = [];
    const baseCol = new THREE.Color(hexColor);
    const altCol = new THREE.Color('#ffffff');

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      const c = i % 2 === 0 ? baseCol : altCol;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      const spread = new THREE.Vector3(
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 1.4,
      );
      const vel = surface.normal
        .clone()
        .multiplyScalar(0.12 + Math.random() * 0.14)
        .addScaledVector(spread, 0.09);
      velocities.push(vel);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.032,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    this.effectsGroup.add(points);
    this.sparkles.push({
      points,
      velocities,
      age: 0,
      maxAge: 0.75,
    });
  }

  private realignAllObjectsToTerrain() {
    for (const obj of this.placedObjects) {
      const stickToSea = obj.type === 'dock' || obj.type === 'bridge';
      const useRadialUp = stickToSea || obj.type === 'lighthouse';
      this.orientObjectOnSurface(obj.mesh, obj.dir, obj.yaw, 0, stickToSea, useRadialUp);
    }
  }

  /** Game9K: a planet shown on a group page can be turned and zoomed, never edited. */
  private readOnly = false;
  public setReadOnly(readOnly: boolean) {
    this.readOnly = readOnly;
  }

  /** Game9K (Xưởng hành tinh): whether space planets are kept in localStorage. */
  private localSpacePlanets = true;
  /** Game9K: true while saved taps are replayed, so they are neither gated nor reported again. */
  private replaying = false;
  private toolGate?: (tool: ToolId) => boolean;
  private surfaceListener?: (tool: ToolId | 'grow', dir: [number, number, number] | null) => void;

  /**
   * Game9K: `gate` decides whether a tap with the active tool may change the planet (a locked
   * tool, a full world); `listener` hears every tap that did, so the page can save it.
   */
  public setSurfaceActionHooks(
    gate?: (tool: ToolId) => boolean,
    listener?: (tool: ToolId | 'grow', dir: [number, number, number] | null) => void,
  ) {
    this.toolGate = gate;
    this.surfaceListener = listener;
  }

  /** Game9K: replay a group's saved taps in order (tool + direction on the planet, or "grow"). */
  public replaySurfaceActions(actions: readonly ({ t: ToolId; d: [number, number, number] } | { t: 'grow' })[]) {
    const tool = this.activeTool;
    this.replaying = true;
    try {
      for (const a of actions) {
        if (a.t === 'grow') {
          this.triggerGrowVillage();
          continue;
        }
        this.activeTool = a.t;
        this.handleSurfaceAction(new THREE.Vector3(a.d[0], a.d[1], a.d[2]).normalize());
      }
    } finally {
      this.replaying = false;
      this.activeTool = tool;
    }
  }

  public handleSurfaceAction(localDir: THREE.Vector3) {
    if (this.readOnly && !this.replaying) return;
    if (!this.replaying) {
      if (this.toolGate && !this.toolGate(this.activeTool)) return;
      this.surfaceListener?.(this.activeTool, [localDir.x, localDir.y, localDir.z]);
    }
    const surface = this.terrain.getSurfacePointAndNormal(localDir);
    const tool = this.activeTool;

    if (tool === 'raise' || tool === 'lower' || tool === 'mountain' || tool === 'lake') {
      this.terrain.sculptAtDirection(localDir, tool);
      this.realignAllObjectsToTerrain();
      this.emitSparklesAtDir(
        localDir,
        tool === 'lake' || tool === 'lower' ? '#7ef2e6' : '#c9f29b',
      );
      this.syncWorldStats();
      return;
    }

    if (tool === 'remove') {
      // Find closest removable placed object, sailboat, duck, balloon, or cloud
      let bestIdx = -1;
      let bestDist = 0.16;
      for (let i = 0; i < this.placedObjects.length; i++) {
        const o = this.placedObjects[i];
        if (!o.removable) continue;
        const d = o.dir.distanceTo(localDir);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx !== -1) {
        const removed = this.placedObjects.splice(bestIdx, 1)[0];
        this.objectsGroup.remove(removed.mesh);
        this.emitSparklesAtDir(removed.dir, '#ffb8b8');
        this.syncWorldStats();
        return;
      }

      // Check sailboats
      for (let i = 0; i < this.sailboats.length; i++) {
        if (this.sailboats[i].dir.distanceTo(localDir) < 0.18) {
          const removed = this.sailboats.splice(i, 1)[0];
          this.inhabitantsGroup.remove(removed.mesh);
          this.emitSparklesAtDir(removed.dir, '#ffb8b8', this.terrain.seaLevel);
          this.syncWorldStats();
          return;
        }
      }

      // Check ducks
      for (let i = 0; i < this.ducks.length; i++) {
        if (this.ducks[i].dir.distanceTo(localDir) < 0.18) {
          const removed = this.ducks.splice(i, 1)[0];
          this.inhabitantsGroup.remove(removed.mesh);
          this.emitSparklesAtDir(removed.dir, '#ffb8b8', this.terrain.seaLevel);
          this.syncWorldStats();
          return;
        }
      }

      // Check balloons
      for (let i = 0; i < this.balloons.length; i++) {
        if (this.balloons[i].currentDir.distanceTo(localDir) < 0.24) {
          const removed = this.balloons.splice(i, 1)[0];
          this.atmosphereGroup.remove(removed.mesh);
          this.emitSparklesAtDir(removed.currentDir, '#ffb8b8', removed.baseAltitude);
          this.syncWorldStats();
          return;
        }
      }
      return;
    }

    // Weather & Sky tools
    if (tool === 'cloud') {
      this.spawnCloud(localDir, true, 1.0, false);
      this.syncWorldStats();
      return;
    }
    if (tool === 'snowcloud') {
      this.spawnCloud(localDir, true, 0.2, true);
      this.syncWorldStats();
      return;
    }
    if (tool === 'balloon') {
      this.spawnBalloon(localDir, true);
      this.syncWorldStats();
      return;
    }
    if (tool === 'shootingstar') {
      this.spawnShootingStar(localDir);
      this.syncWorldStats();
      return;
    }
    if (tool === 'rainbow') {
      const yaw = this.findCollisionFreeRainbowYaw(localDir);
      this.placeStaticObject(
        'rainbow',
        localDir,
        yaw,
        true,
        true,
      );
      this.syncWorldStats();
      return;
    }

    // Water & Coastal tools
    if (tool === 'sailboat') {
      this.spawnSailboat(localDir, true);
      this.syncWorldStats();
      return;
    }
    if (tool === 'duck') {
      this.spawnDuckFlock(localDir, true);
      this.syncWorldStats();
      return;
    }
    if (tool === 'dock') {
      if (surface.isWater) {
        // Clicking on water spans an arched wooden footbridge across the channel
        this.placeStaticObject(
          'bridge',
          localDir,
          Math.random() * Math.PI * 2,
          true,
          true,
        );
      } else {
        // Clicking near shoreline builds a timber pier extending toward the nearest water
        const nearestWater = this.terrain.findNearestWaterDirection(localDir, 0.55);
        let yaw = Math.random() * Math.PI * 2;
        if (nearestWater) {
          const tangent = nearestWater
            .clone()
            .sub(localDir)
            .projectOnPlane(surface.normal)
            .normalize();
          yaw = Math.atan2(tangent.x, tangent.z);
        }
        this.placeStaticObject('dock', localDir, yaw, true, true);
      }
      this.syncWorldStats();
      return;
    }

    // Ensure dry land for land-based items (if underwater, gently raise a small island patch!)
    if (surface.isWater) {
      this.terrain.sculptAtDirection(localDir, 'raise');
      this.realignAllObjectsToTerrain();
    }

    if (tool === 'tree') {
      const updated = this.terrain.getSurfacePointAndNormal(localDir);
      let treeType: PlacedObjectType = 'oak';
      if (updated.isBeach) {
        treeType = 'palm';
      } else if (updated.isMountain || localDir.y > 0.58) {
        treeType = 'pine';
      }
      this.placeStaticObject(treeType, localDir, Math.random() * Math.PI * 2, true, true);
    } else if (tool === 'house') {
      const houseYaw = this.computeYawFacingTarget(localDir, this.wellDirection);
      const newHouse = this.placeStaticObject('house', localDir, houseYaw, true, true);
      // Connect with a stepping stone path from the front door toward the well if nearby
      const doorDir = this.getBuildingEntranceDir(newHouse, 0);
      if (localDir.distanceTo(this.wellDirection) < 0.55) {
        const pathDir = doorDir.clone().lerp(this.wellDirection, 0.5).normalize();
        const pathYaw = this.computeYawFacingTarget(pathDir, this.wellDirection);
        this.placeStaticObject('path', pathDir, pathYaw, true, false);
      }
      // Every new house welcomes 2 new villagers at its front doorstep!
      this.spawnVillager(this.getBuildingEntranceDir(newHouse, -0.014), false);
      this.spawnVillager(this.getBuildingEntranceDir(newHouse, 0.014), false);
    } else if (tool === 'windmill') {
      const yaw = this.computeYawFacingTarget(localDir, this.wellDirection);
      this.placeStaticObject('windmill', localDir, yaw, true, true);
    } else if (tool === 'lighthouse') {
      this.placeStaticObject('lighthouse', localDir, Math.random() * Math.PI * 2, true, true);
    } else if (tool === 'watchtower') {
      const yaw = this.computeYawFacingTarget(localDir, this.wellDirection);
      this.placeStaticObject('watchtower', localDir, yaw, true, true);
    } else if (tool === 'campfire') {
      this.placeStaticObject('campfire', localDir, Math.random() * Math.PI * 2, true, true);
    } else if (tool === 'beehive') {
      this.placeStaticObject('beehive', localDir, Math.random() * Math.PI * 2, true, true);
      // Also scatter a nearby meadow blossom cluster for the bees & butterflies
      const blossomDir = localDir
        .clone()
        .add(new THREE.Vector3(0.035, 0.02, -0.02))
        .normalize();
      if (!this.terrain.getSurfacePointAndNormal(blossomDir).isWater) {
        this.placeStaticObject('flower', blossomDir, Math.random() * Math.PI * 2, true, false);
      }
    } else if (tool === 'lantern') {
      this.placeStaticObject('lantern', localDir, Math.random() * Math.PI * 2, true, true);
    } else if (tool === 'flower') {
      this.placeStaticObject('flower', localDir, Math.random() * Math.PI * 2, true, true);
    } else if (tool === 'villager') {
      this.spawnVillager(localDir, true);
    } else if (tool === 'sheep') {
      this.spawnSheep(localDir, true);
    }

    // Displace any villagers or sheep standing inside a newly placed structure's footprint
    const bridgesAndDocks = this.placedObjects.filter(
      (o) => o.type === 'bridge' || o.type === 'dock',
    );
    for (const v of this.villagers) {
      this.resolveVillagerCollisions(v, bridgesAndDocks);
    }
    for (const s of this.sheepList) {
      this.resolveSheepCollisions(s);
    }

    this.syncWorldStats();
  }

  /**
   * "Grow" button advances village development through new homes, paths, and trees,
   * and visibly advances existing trees' growth!
   */
  public triggerGrowVillage() {
    if (this.readOnly && !this.replaying) return;
    if (!this.replaying) this.surfaceListener?.('grow', null);
    // 1. Mature existing trees with a joyful bounce
    for (const obj of this.placedObjects) {
      if (obj.type === 'oak' || obj.type === 'pine' || obj.type === 'palm') {
        obj.targetGrowth = Math.min(1.42, obj.targetGrowth + 0.18);
        obj.bounceTime = 0;
        obj.bounceActive = true;
      }
    }

    // 2. Find an open meadow spot near the village well for a new pastel cottage + path
    for (let attempt = 0; attempt < 28; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.19 + Math.random() * 0.26;
      const candidate = new THREE.Vector3(
        this.wellDirection.x + Math.cos(angle) * dist,
        this.wellDirection.y + Math.sin(angle) * dist,
        this.wellDirection.z + (Math.random() - 0.5) * 0.2,
      ).normalize();

      if (this.isPositionClearOfObstacles(candidate, 0.068, false)) {
        const houseYaw = this.computeYawFacingTarget(candidate, this.wellDirection);
        const newHouse = this.placeStaticObject('house', candidate, houseYaw, true, true);
        const doorDir = this.getBuildingEntranceDir(newHouse, 0);
        const pathDir = doorDir.clone().lerp(this.wellDirection, 0.5).normalize();
        const pathYaw = this.computeYawFacingTarget(pathDir, this.wellDirection);
        this.placeStaticObject('path', pathDir, pathYaw, true, true);
        this.spawnVillager(this.getBuildingEntranceDir(newHouse, -0.014), false);
        this.spawnVillager(this.getBuildingEntranceDir(newHouse, 0.014), false);
        break;
      }
    }

    // 3. Plant 2 new trees and 1 flower cluster on open land
    for (let t = 0; t < 3; t++) {
      const randDir = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() + 0.2,
      ).normalize();
      const surf = this.terrain.getSurfacePointAndNormal(randDir);
      if (!surf.isWater) {
        const kind: PlacedObjectType =
          t === 2
            ? 'flower'
            : surf.isBeach
              ? 'palm'
              : surf.isMountain
                ? 'pine'
                : 'oak';
        this.placeStaticObject(kind, randDir, Math.random() * Math.PI * 2, true, true);
      }
    }

    this.dayCount += 1;
    this.syncWorldStats();
  }

  public setTool(tool: ToolId) {
    this.activeTool = tool;
    this.onStateChange((prev) => ({ ...prev, activeTool: tool }));
  }

  public setTimeMode(mode: TimeMode) {
    this.timeMode = mode;
    if (mode === 'day') {
      this.timeOfDay = 0.22;
    } else if (mode === 'twilight') {
      this.timeOfDay = 0.52;
    } else if (mode === 'night') {
      this.timeOfDay = 0.78;
    }
    this.onStateChange((prev) => ({
      ...prev,
      timeMode: mode,
      timeOfDay: this.timeOfDay,
    }));
  }

  public setTimeOfDayManual(val: number) {
    this.timeMode = 'auto';
    this.timeOfDay = ((val % 1) + 1) % 1;
    this.onStateChange((prev) => ({
      ...prev,
      timeOfDay: this.timeOfDay,
    }));
  }

  public setInteractionMode(mode: InteractionMode) {
    this.interactionMode = mode;
    if (mode === 'orbit') {
      this.cursorRing.visible = false;
    }
    this.onStateChange((prev) => ({ ...prev, interactionMode: mode }));
  }

  public setAutoRotate(enabled: boolean) {
    this.autoRotate = enabled;
    if (enabled) {
      this.introSpinActive = false;
      this.targetPlanetQuat = null;
    }
    this.onStateChange((prev) => ({ ...prev, autoRotate: enabled }));
  }

  private getMinZoomDist(): number {
    if (this.celestialFocus === 'moon') return 0.42;
    if (this.celestialFocus === 'sun') return SUN_RADIUS * 1.38;
    return MIN_ZOOM_DIST;
  }

  private syncZoomState() {
    const dist = this.camTargetPos.distanceTo(this.camTargetLook);
    const pct = THREE.MathUtils.clamp(
      Math.round((DEFAULT_ZOOM_DIST / Math.max(0.1, dist)) * 100),
      1,
      400,
    );
    if (pct !== this.lastReportedZoomPercent) {
      this.lastReportedZoomPercent = pct;
      this.onStateChange((prev) => ({ ...prev, zoomPercent: pct }));
    }
  }

  private syncRotationState() {
    _euler.setFromQuaternion(this.planetRoot.quaternion, 'YXZ');
    const yaw = Math.round(THREE.MathUtils.radToDeg(_euler.y));
    const pitch = Math.round(THREE.MathUtils.radToDeg(_euler.x));
    const roll = Math.round(THREE.MathUtils.radToDeg(_euler.z));
    if (
      yaw !== this.lastReportedDeg.yaw ||
      pitch !== this.lastReportedDeg.pitch ||
      roll !== this.lastReportedDeg.roll
    ) {
      this.lastReportedDeg = { yaw, pitch, roll };
      this.onStateChange((prev) => ({
        ...prev,
        rotationDeg: { yaw, pitch, roll },
      }));
    }
  }

  public zoomBy(factor: number) {
    if (this.tourActive) return;
    this.introSpinActive = false;
    const zoomDir = _offsetVec
      .copy(this.camTargetPos)
      .sub(this.camTargetLook)
      .normalize();
    const dist = this.camTargetPos.distanceTo(this.camTargetLook);
    const nextDist = THREE.MathUtils.clamp(
      dist / factor,
      this.getMinZoomDist(),
      MAX_ZOOM_DIST,
    );
    this.camTargetPos
      .copy(this.camTargetLook)
      .addScaledVector(zoomDir, nextDist);
    this.syncZoomState();
  }

  public setZoomPercent(percent: number) {
    if (this.tourActive) return;
    this.introSpinActive = false;
    const clampedPct = THREE.MathUtils.clamp(percent, 1, 400);
    const zoomDir = _offsetVec
      .copy(this.camTargetPos)
      .sub(this.camTargetLook)
      .normalize();
    const nextDist = THREE.MathUtils.clamp(
      DEFAULT_ZOOM_DIST / (clampedPct / 100),
      this.getMinZoomDist(),
      MAX_ZOOM_DIST,
    );
    this.camTargetPos
      .copy(this.camTargetLook)
      .addScaledVector(zoomDir, nextDist);
    this.syncZoomState();
  }

  public orbitCameraBy(deltaAzimuth: number, deltaPolar: number) {
    if (this.tourActive) return;
    this.introSpinActive = false;
    _offsetVec.copy(this.camTargetPos).sub(this.camTargetLook);
    _spherical.setFromVector3(_offsetVec);
    _spherical.theta -= deltaAzimuth;
    _spherical.phi = THREE.MathUtils.clamp(
      _spherical.phi - deltaPolar,
      0.1,
      Math.PI - 0.1,
    );
    _offsetVec.setFromSpherical(_spherical);
    this.camTargetPos.copy(this.camTargetLook).add(_offsetVec);
  }

  public rotateWorldBy(
    deltaYaw: number,
    deltaPitch: number,
    deltaRoll = 0,
    smoothStep = false,
  ) {
    if (this.tourActive) return;
    this.introSpinActive = false;
    this.angularVelocity.set(0, 0);

    if (smoothStep) {
      const baseQuat = this.targetPlanetQuat
        ? this.targetPlanetQuat.clone()
        : this.planetRoot.quaternion.clone();
      this.getCameraBasisAxes();
      _qYaw.setFromAxisAngle(_camUp, deltaYaw);
      _qPitch.setFromAxisAngle(_camRight, deltaPitch);
      _qRoll.setFromAxisAngle(_camForward, -deltaRoll);
      baseQuat.premultiply(_qYaw).premultiply(_qPitch).premultiply(_qRoll).normalize();
      this.targetPlanetQuat = baseQuat;
    } else {
      this.targetPlanetQuat = null;
      this.applyPlanetSpin(deltaYaw, deltaPitch, deltaRoll);
    }
  }

  public snapPlanetOrientation(preset: PlanetOrientationPreset) {
    if (this.tourActive) this.stopTour();
    this.introSpinActive = false;
    this.angularVelocity.set(0, 0);
    const target = new THREE.Quaternion();
    switch (preset) {
      case 'front':
        target.identity();
        break;
      case 'back':
        target.setFromAxisAngle(UP_VEC, Math.PI);
        break;
      case 'left':
        target.setFromAxisAngle(UP_VEC, Math.PI / 2);
        break;
      case 'right':
        target.setFromAxisAngle(UP_VEC, -Math.PI / 2);
        break;
      case 'top':
        target.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
        break;
      case 'bottom':
        target.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
        break;
    }
    this.targetPlanetQuat = target;
  }

  public setWorldTheme(themeId: WorldThemeId, syncPlanetName = true) {
    const theme = WORLD_THEMES.find((t) => t.id === themeId);
    if (!theme) return;

    this.activeThemeId = theme.id;
    this.terrain.setThemePalette(theme.terrain);
    this.surfaceTex?.setTerrainAllowed(terrainTexturesAllowed(theme.id));
    this.roomEnv.setThemeAtmosphere(
      theme.skyTint,
      theme.skyTintStrength,
      theme.starBoost,
      theme.glassTint,
    );
    if (this.earthAtmoMat) {
      this.earthAtmoMat.color.set(theme.glassTint);
    }
    this.rebuildThemeRing(theme.ringStyle, theme.ringColor, theme.zodiacIndex);

    this.activeParticleType = theme.particleType;
    if (theme.particleType === 'none') {
      this.themeParticlesPoints.visible = false;
      this.themeParticlesMat.opacity = 0;
    } else {
      this.themeParticlesPoints.visible = true;
      this.themeParticlesMat.color.set(theme.particleColor);
      const isAdditive =
        theme.particleType === 'embers' ||
        theme.particleType === 'gold' ||
        theme.particleType === 'stars';
      this.themeParticlesMat.blending = isAdditive
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;
      this.themeParticlesMat.size =
        theme.particleType === 'snow'
          ? 0.042
          : theme.particleType === 'petals' || theme.particleType === 'leaves'
            ? 0.052
            : 0.046;
      this.themeParticlesMat.opacity =
        theme.particleType === 'snow' ? 0.85 : 0.82;
      this.themeParticlesMat.needsUpdate = true;
    }

    this.onStateChange((prev) => ({
      ...prev,
      activeTheme: theme.id,
      planetName: syncPlanetName ? theme.planetName : prev.planetName,
    }));
  }

  // =========================================================================
  // X,Y,Z MULTI-PLANET SPACE COORDINATE SYSTEM
  // =========================================================================

  private loadSavedSpacePlanets() {
    if (!this.localSpacePlanets) return;
    try {
      const raw = window.localStorage.getItem(SPACE_PLANETS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      for (const item of parsed) {
        if (
          item &&
          typeof item.id === 'string' &&
          typeof item.x === 'number' &&
          typeof item.y === 'number' &&
          typeof item.z === 'number'
        ) {
          const entity = createSpacePlanetEntity({
            id: item.id,
            name: String(item.name || 'Hành tinh mới'),
            x: THREE.MathUtils.clamp(item.x, -12, 12),
            y: THREE.MathUtils.clamp(item.y, -8, 8),
            z: THREE.MathUtils.clamp(item.z, -12, 12),
            radius: THREE.MathUtils.clamp(Number(item.radius) || 0.65, 0.25, 1.5),
            themeId: item.themeId || 'saturn',
            ringOverride: item.ringOverride || 'auto',
            seed: Number(item.seed) || 1,
            spinSpeed: Number(item.spinSpeed ?? 0.35),
            orbitOrigin: Boolean(item.orbitOrigin),
            createdAt: Number(item.createdAt) || Date.now(),
          });
          this.spacePlanets.push(entity);
          this.spaceGroup.add(entity.rootGroup);
        }
      }
      if (this.spacePlanets.length > 0) {
        this.syncSpacePlanetsState();
      }
    } catch {
      // Ignore invalid localStorage payload
    }
  }

  private persistSpacePlanets() {
    if (!this.localSpacePlanets) return;
    try {
      const list = this.spacePlanets.map((e) => e.state);
      window.localStorage.setItem(
        SPACE_PLANETS_STORAGE_KEY,
        JSON.stringify(list),
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  private syncSpacePlanetsState() {
    const list = this.spacePlanets.map((e) => ({ ...e.state }));
    this.onStateChange((prev) => ({
      ...prev,
      spacePlanets: list,
      focusedPlanetId: this.focusedPlanetId,
      showCoordinateAxes: this.showCoordinateAxes,
      coordinatePlacementMode: this.coordinatePlacementMode,
      placementHeightY: this.placementHeightY,
    }));
  }

  public setCoordinateCallbacks(
    onPick?: (x: number, y: number, z: number) => void,
    onHover?: (coord: { x: number; y: number; z: number } | null) => void,
  ) {
    this.onCoordinatePick = onPick;
    this.onCoordinateHover = onHover;
  }

  public setShowCoordinateAxes(visible: boolean) {
    this.showCoordinateAxes = visible;
    this.coordinateGrid.group.visible = visible;
    if (!visible) {
      this.coordinateGrid.updatePlacementPreview(false, 0, 0, 0, 0.5, '#ffffff');
    }
    this.syncSpacePlanetsState();
  }

  public setCoordinatePlacementMode(
    enabled: boolean,
    heightY = this.placementHeightY,
    previewRadius = this.placementPreviewRadius,
    previewColor = this.placementPreviewColor,
  ) {
    this.coordinatePlacementMode = enabled;
    this.placementHeightY = THREE.MathUtils.clamp(heightY, -8, 8);
    this.placementPreviewRadius = previewRadius;
    this.placementPreviewColor = previewColor;
    if (enabled && !this.showCoordinateAxes) {
      this.showCoordinateAxes = true;
      this.coordinateGrid.group.visible = true;
    }
    if (!enabled) {
      this.coordinateGrid.updatePlacementPreview(false, 0, 0, 0, 0.5, '#ffffff');
      this.onCoordinateHover?.(null);
    }
    this.syncSpacePlanetsState();
  }

  public createSpacePlanet(
    config: SpacePlanetConfig,
    autoFocus = true,
  ): SpacePlanetState {
    const state: SpacePlanetState = {
      ...config,
      id: `sp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      x: Number(THREE.MathUtils.clamp(config.x, -12, 12).toFixed(2)),
      y: Number(THREE.MathUtils.clamp(config.y, -8, 8).toFixed(2)),
      z: Number(THREE.MathUtils.clamp(config.z, -12, 12).toFixed(2)),
      radius: Number(THREE.MathUtils.clamp(config.radius, 0.25, 1.5).toFixed(2)),
      createdAt: Date.now(),
    };

    const entity = createSpacePlanetEntity(state);
    this.spacePlanets.push(entity);
    this.spaceGroup.add(entity.rootGroup);

    if (!this.showCoordinateAxes) {
      this.showCoordinateAxes = true;
      this.coordinateGrid.group.visible = true;
    }

    this.persistSpacePlanets();
    if (autoFocus) {
      this.focusSpacePlanet(state.id);
    } else {
      this.syncSpacePlanetsState();
    }
    return state;
  }

  public updateSpacePlanet(id: string, patch: Partial<SpacePlanetConfig>) {
    const entity = this.spacePlanets.find((e) => e.state.id === id);
    if (!entity) return;

    const prevX = entity.state.x;
    const prevY = entity.state.y;
    const prevZ = entity.state.z;

    const nextState: SpacePlanetState = {
      ...entity.state,
      ...patch,
      x:
        patch.x !== undefined
          ? Number(THREE.MathUtils.clamp(patch.x, -12, 12).toFixed(2))
          : entity.state.x,
      y:
        patch.y !== undefined
          ? Number(THREE.MathUtils.clamp(patch.y, -8, 8).toFixed(2))
          : entity.state.y,
      z:
        patch.z !== undefined
          ? Number(THREE.MathUtils.clamp(patch.z, -12, 12).toFixed(2))
          : entity.state.z,
      radius:
        patch.radius !== undefined
          ? Number(THREE.MathUtils.clamp(patch.radius, 0.25, 1.5).toFixed(2))
          : entity.state.radius,
    };

    const needsRebuild =
      patch.themeId !== undefined ||
      patch.ringOverride !== undefined ||
      patch.seed !== undefined;

    if (needsRebuild) {
      entity.rebuildVisuals(nextState);
    } else {
      entity.updateTransform(nextState);
    }

    if (this.focusedPlanetId === id) {
      const dx = nextState.x - prevX;
      const dy = nextState.y - prevY;
      const dz = nextState.z - prevZ;
      this.camTargetLook.set(
        EARTH_ORIGIN.x + nextState.x,
        EARTH_ORIGIN.y + nextState.y,
        EARTH_ORIGIN.z + nextState.z,
      );
      this.camTargetPos.x += dx;
      this.camTargetPos.y += dy;
      this.camTargetPos.z += dz;
    }

    this.persistSpacePlanets();
    this.syncSpacePlanetsState();
  }

  public removeSpacePlanet(id: string) {
    const idx = this.spacePlanets.findIndex((e) => e.state.id === id);
    if (idx === -1) return;
    const [removed] = this.spacePlanets.splice(idx, 1);
    this.spaceGroup.remove(removed.rootGroup);
    disposeHierarchy(removed.rootGroup);

    if (this.focusedPlanetId === id) {
      this.focusSpacePlanet(null);
    }
    this.persistSpacePlanets();
    this.syncSpacePlanetsState();
  }

  public focusSpacePlanet(id: string | null) {
    if (this.tourActive) this.stopTour();
    this.introSpinActive = false;
    this.celestialFocus = 'earth';

    for (const p of this.spacePlanets) {
      p.setFocused(p.state.id === id);
    }

    if (id === null) {
      this.focusedPlanetId = null;
      this.applyCameraPreset('orb', false);
      this.syncSpacePlanetsState();
      return;
    }

    const target = this.spacePlanets.find((e) => e.state.id === id);
    if (!target) {
      this.focusedPlanetId = null;
      this.syncSpacePlanetsState();
      return;
    }

    this.focusedPlanetId = id;
    const { x, y, z, radius } = target.state;
    const frameDist = Math.max(1.85, radius * 2.85);
    this.snapFromFarJump(
      EARTH_ORIGIN.x + x,
      EARTH_ORIGIN.y + y,
      EARTH_ORIGIN.z + z,
    );
    this.camTargetLook.set(
      EARTH_ORIGIN.x + x,
      EARTH_ORIGIN.y + y,
      EARTH_ORIGIN.z + z,
    );
    this.camTargetPos.set(
      EARTH_ORIGIN.x + x - frameDist * 0.42,
      EARTH_ORIGIN.y + y + frameDist * 0.36,
      EARTH_ORIGIN.z + z + frameDist,
    );
    this.syncZoomState();
    this.syncSpacePlanetsState();
    this.onStateChange((prev) => ({ ...prev, celestialFocus: 'earth' }));
  }

  public frameWholeCoordinateSystem() {
    if (this.tourActive) this.stopTour();
    this.introSpinActive = false;
    this.focusedPlanetId = null;
    this.celestialFocus = 'earth';
    for (const p of this.spacePlanets) {
      p.setFocused(false);
    }

    let maxExtent = 3.6;
    for (const p of this.spacePlanets) {
      const dist = Math.hypot(p.state.x, p.state.y, p.state.z) + p.state.radius;
      if (dist > maxExtent) maxExtent = dist;
    }
    const camDist = THREE.MathUtils.clamp(maxExtent * 1.48, 7.2, 23.5);
    this.snapFromFarJump(EARTH_ORIGIN.x, EARTH_ORIGIN.y, EARTH_ORIGIN.z);
    this.camTargetLook.copy(EARTH_ORIGIN);
    this.camTargetPos.set(
      EARTH_ORIGIN.x - camDist * 0.48,
      EARTH_ORIGIN.y + camDist * 0.44,
      EARTH_ORIGIN.z + camDist * 0.88,
    );
    if (!this.showCoordinateAxes) {
      this.showCoordinateAxes = true;
      this.coordinateGrid.group.visible = true;
    }
    this.syncZoomState();
    this.syncSpacePlanetsState();
    this.onStateChange((prev) => ({ ...prev, celestialFocus: 'earth' }));
  }

  // ==================== MULTIPLAYER COZY SNOW PLOW ====================

  public setMultiplayerCallbacks(
    onMove?: (
      dir: [number, number, number],
      yaw: number,
      speed: number,
      plowActive: boolean,
      boostActive: boolean,
      cargoMass: number,
      cargoType: CargoType,
    ) => void,
    onPlowToggle?: (plowActive: boolean) => void,
    onBossAttack?: (
      mode: 'throw' | 'ram',
      cargoMass: number,
      cargoType: CargoType,
      originDir: [number, number, number],
    ) => void,
    onCargoChange?: (cargoMass: number, cargoType: CargoType) => void,
  ) {
    this.onLocalPlowMove = onMove;
    this.onLocalPlowToggle = onPlowToggle;
    this.onLocalBossAttack = onBossAttack;
    this.onLocalCargoChange = onCargoChange;
  }

  public setMultiplayerDrivingEnabled(enabled: boolean) {
    this.multiplayerDrivingEnabled = enabled;
    if (enabled) {
      this.introSpinActive = false;
    }
  }

  public setMultiplayerFollowSelf(enabled: boolean) {
    this.followSelfPlow = enabled;
  }

  public setLocalPlowActive(active: boolean) {
    if (!this.selfPlayerId) return;
    const selfEntity = this.snowPlowEntities.get(this.selfPlayerId);
    if (!selfEntity) return;
    selfEntity.plowActive = active;
    this.onLocalPlowMove?.(
      [
        Number(selfEntity.dir.x.toFixed(5)),
        Number(selfEntity.dir.y.toFixed(5)),
        Number(selfEntity.dir.z.toFixed(5)),
      ],
      Number(selfEntity.yaw.toFixed(4)),
      selfEntity.speed,
      selfEntity.plowActive,
      selfEntity.boostActive,
      Math.round(selfEntity.cargoMass),
      selfEntity.cargoType,
    );
  }

  public setVirtualDriveInput(forward: number, turn: number, boost = false) {
    this.virtualDriveInput.forward = THREE.MathUtils.clamp(forward, -1, 1);
    this.virtualDriveInput.turn = THREE.MathUtils.clamp(turn, -1, 1);
    this.virtualDriveInput.boost = boost;
  }

  public dustPlanetWithSnow() {
    this.terrain.dustPlanetWithSnow(0.92);
  }

  public syncMultiplayerRoom(
    selfId: string | null,
    players: MultiplayerPlayerState[],
    snowNodes: SnowNodeState[],
    boss?: BossState,
  ) {
    this.selfPlayerId = selfId;

    const incomingPlayerIds = new Set(players.map((p) => p.id));
    for (const [pid, entity] of this.snowPlowEntities.entries()) {
      if (!incomingPlayerIds.has(pid)) {
        this.snowPlowGroup.remove(entity.mesh);
        entity.dispose();
        this.snowPlowEntities.delete(pid);
      }
    }

    for (const p of players) {
      this.upsertMultiplayerPlayer(p);
    }

    const incomingNodeIds = new Set(snowNodes.map((n) => n.id));
    for (const [nid, nodeEntity] of this.snowNodeEntities.entries()) {
      if (!incomingNodeIds.has(nid)) {
        this.snowPlowGroup.remove(nodeEntity.mesh);
        disposeHierarchy(nodeEntity.mesh);
        this.snowNodeEntities.delete(nid);
      }
    }

    for (const node of snowNodes) {
      const existing = this.snowNodeEntities.get(node.id);
      if (existing) {
        existing.state = { ...node };
        existing.dir.set(node.dir[0], node.dir[1], node.dir[2]).normalize();
        existing.mesh.visible = node.active || existing.scaleFactor > 0.05;
      } else {
        const entity = createSnowNodeEntity(node);
        this.snowNodeEntities.set(node.id, entity);
        this.snowPlowGroup.add(entity.mesh);
        this.orientObjectOnSurface(entity.mesh, entity.dir, entity.phase);
      }
    }

    if (boss) {
      this.applyBossUpdated(boss);
    }
  }

  public upsertMultiplayerPlayer(player: MultiplayerPlayerState) {
    const isSelf = player.id === this.selfPlayerId;
    const existing = this.snowPlowEntities.get(player.id);
    if (!existing) {
      const entity = createSnowPlowCharacterEntity(
        player.id,
        player.characterId,
        player.name,
        player.snowCleared,
        isSelf,
        player.dir,
        player.yaw,
      );
      entity.plowActive = player.plowActive;
      entity.boostActive = player.boostActive;
      entity.cargoMass = player.cargoMass ?? 0;
      entity.cargoType = player.cargoType ?? 'snow';
      if (player.emote && player.emoteUntil > Date.now()) {
        entity.setEmote(player.emote, player.emoteUntil);
      }
      this.snowPlowEntities.set(player.id, entity);
      this.snowPlowGroup.add(entity.mesh);
      const surf = this.terrain.getSurfacePointAndNormal(entity.dir);
      this.orientObjectOnSurface(
        entity.mesh,
        entity.dir,
        entity.yaw,
        0.002,
        surf.isWater,
      );
      if (isSelf) {
        this.lastReportedCargoMass = Math.round(entity.cargoMass);
        this.lastReportedCargoType = entity.cargoType;
        this.onLocalCargoChange?.(this.lastReportedCargoMass, entity.cargoType);
      }
      return;
    }

    if (existing.characterId !== player.characterId) {
      existing.rebuildSkin(
        player.characterId,
        player.name,
        player.snowCleared,
        isSelf,
      );
    } else if (
      existing.name !== player.name ||
      existing.snowCleared !== player.snowCleared ||
      existing.isSelf !== isSelf
    ) {
      existing.updateLabel(player.name, player.snowCleared, isSelf);
    }

    if (!isSelf) {
      existing.targetDir
        .set(player.dir[0], player.dir[1], player.dir[2])
        .normalize();
      existing.targetYaw = player.yaw;
      existing.speed = player.speed;
      existing.plowActive = player.plowActive;
      existing.boostActive = player.boostActive;
      existing.cargoMass = player.cargoMass ?? existing.cargoMass;
      existing.cargoType = player.cargoType ?? existing.cargoType;
    }
  }

  public removeMultiplayerPlayer(playerId: string) {
    const entity = this.snowPlowEntities.get(playerId);
    if (!entity) return;
    this.snowPlowGroup.remove(entity.mesh);
    entity.dispose();
    this.snowPlowEntities.delete(playerId);
  }

  public applyMultiplayerEmote(
    playerId: string,
    emote: PlowEmoteType,
    emoteUntil: number,
  ) {
    const entity = this.snowPlowEntities.get(playerId);
    if (!entity) return;
    entity.setEmote(emote, emoteUntil);
    if (emote === 'sparkle') {
      this.emitSparklesAtDir(entity.dir, '#ffe484');
    }
  }

  public applySnowCollected(
    nodeId: string,
    playerId: string,
    snowCleared: number,
  ) {
    const nodeEntity = this.snowNodeEntities.get(nodeId);
    if (nodeEntity) {
      nodeEntity.state.active = false;
      this.emitSparklesAtDir(nodeEntity.dir, '#ffffff');
    }
    const playerEntity = this.snowPlowEntities.get(playerId);
    if (playerEntity) {
      playerEntity.updateLabel(
        playerEntity.name,
        snowCleared,
        playerEntity.id === this.selfPlayerId,
      );
      if (playerId === this.selfPlayerId) {
        const hasSnow = this.terrain.hasSnowAtDirection(playerEntity.dir);
        playerEntity.cargoType = hasSnow ? 'snow' : playerEntity.cargoType;
        playerEntity.cargoMass = Math.min(100, playerEntity.cargoMass + 22);
        const rounded = Math.round(playerEntity.cargoMass);
        this.lastReportedCargoMass = rounded;
        this.lastReportedCargoType = playerEntity.cargoType;
        this.onLocalCargoChange?.(rounded, playerEntity.cargoType);
      }
      this.emitSparklesAtDir(playerEntity.dir, '#bfe8ff');
    }
  }

  public applySnowRespawned(nodes: SnowNodeState[]) {
    for (const node of nodes) {
      const entity = this.snowNodeEntities.get(node.id);
      if (entity) {
        entity.state = { ...node };
        entity.mesh.visible = true;
        entity.scaleFactor = 0.05;
        this.emitSparklesAtDir(entity.dir, '#e3f4ff');
      }
    }
  }

  public applyBossUpdated(boss: BossState) {
    if (!this.bossEntity) {
      const entity = createFrostTitanBossEntity(boss);
      this.bossEntity = entity;
      this.snowPlowGroup.add(entity.mesh);
      const surf = this.terrain.getSurfacePointAndNormal(entity.dir);
      this.orientObjectOnSurface(
        entity.mesh,
        entity.dir,
        entity.yaw,
        0.002,
        surf.isWater,
      );
    } else {
      const wasActive = this.bossEntity.state.active;
      this.bossEntity.updateHpBar(boss);
      if (!wasActive && boss.active) {
        this.emitSparklesAtDir(this.bossEntity.dir, '#7ee8ff');
      }
    }
  }

  public applyBossHit(data: {
    boss: BossState;
    attackerId: string;
    mode: 'throw' | 'ram';
    cargoType: CargoType;
    originDir: [number, number, number];
    attackerSnowCleared: number;
    attackerCargoMass: number;
  }) {
    this.applyBossUpdated(data.boss);
    if (this.bossEntity) {
      this.bossEntity.hitFlashTimer = 0.28;
    }
    const attacker = this.snowPlowEntities.get(data.attackerId);
    if (attacker) {
      attacker.updateLabel(
        attacker.name,
        data.attackerSnowCleared,
        attacker.id === this.selfPlayerId,
      );
      attacker.cargoMass = data.attackerCargoMass;
      if (attacker.id === this.selfPlayerId) {
        this.lastReportedCargoMass = data.attackerCargoMass;
        this.lastReportedCargoType = attacker.cargoType;
        this.onLocalCargoChange?.(data.attackerCargoMass, attacker.cargoType);
      }
    }

    const bossDir = new THREE.Vector3(
      data.boss.dir[0],
      data.boss.dir[1],
      data.boss.dir[2],
    ).normalize();

    if (data.mode === 'throw') {
      const projMesh = createCargoProjectileMesh(data.cargoType);
      const fromDir = new THREE.Vector3(
        data.originDir[0],
        data.originDir[1],
        data.originDir[2],
      ).normalize();
      this.snowPlowGroup.add(projMesh);
      this.cargoProjectiles.push({
        mesh: projMesh,
        fromDir,
        toDir: bossDir.clone(),
        age: 0,
        duration: 0.36,
        cargoType: data.cargoType,
      });
    } else {
      this.emitSparklesAtDir(
        bossDir,
        data.cargoType === 'grass' ? '#9be36b' : '#7ee8ff',
      );
    }
  }

  public applyBossDefeated(
    boss: BossState,
    killerId: string,
    killerSnowCleared: number,
  ) {
    this.applyBossUpdated(boss);
    const bossDir = new THREE.Vector3(
      boss.dir[0],
      boss.dir[1],
      boss.dir[2],
    ).normalize();
    this.emitSparklesAtDir(bossDir, '#ffd966');
    this.emitSparklesAtDir(bossDir, '#7ee8ff');
    const killer = this.snowPlowEntities.get(killerId);
    if (killer) {
      killer.updateLabel(
        killer.name,
        killerSnowCleared,
        killer.id === this.selfPlayerId,
      );
    }
  }

  public triggerLaunchCargoAtBoss() {
    if (!this.selfPlayerId || !this.bossEntity || !this.bossEntity.state.active) {
      return;
    }
    const selfEntity = this.snowPlowEntities.get(this.selfPlayerId);
    if (!selfEntity) return;
    this.onLocalBossAttack?.(
      'throw',
      Math.round(selfEntity.cargoMass),
      selfEntity.cargoType,
      [
        Number(selfEntity.dir.x.toFixed(5)),
        Number(selfEntity.dir.y.toFixed(5)),
        Number(selfEntity.dir.z.toFixed(5)),
      ],
    );
  }

  private snapFromFarJump(targetX: number, targetY: number, targetZ: number) {
    const dest = _offsetVec.set(targetX, targetY, targetZ);
    if (this.camCurrentLook.distanceTo(dest) > 45) {
      const offset = this.camCurrentPos.clone().sub(this.camCurrentLook);
      if (offset.length() > 80) {
        offset.set(-16, 8, 32);
      }
      this.camCurrentLook.copy(dest);
      this.camCurrentPos.copy(dest).add(offset);
    }
  }

  public focusCelestialBody(target: CelestialFocusTarget) {
    if (this.tourActive) this.stopTour();
    this.introSpinActive = false;
    this.focusedPlanetId = null;
    for (const p of this.spacePlanets) {
      p.setFocused(false);
    }
    this.celestialFocus = target;

    if (target === 'earth') {
      this.applyCameraPreset(this.activeView, false);
      this.onStateChange((prev) => ({ ...prev, celestialFocus: 'earth' }));
      return;
    }

    if (target === 'moon') {
      this.moonGroup.updateMatrixWorld(true);
      const moonPos = new THREE.Vector3();
      this.moonGroup.getWorldPosition(moonPos);
      this.prevMoonWorldPos.copy(moonPos);
      this.snapFromFarJump(moonPos.x, moonPos.y, moonPos.z);
      this.camTargetLook.copy(moonPos);
      this.camTargetPos.copy(moonPos).add(new THREE.Vector3(-0.62, 0.26, 0.92));
    } else if (target === 'sun') {
      this.snapFromFarJump(0, 0, 0);
      this.camTargetLook.set(0, 0, 0);
      this.camTargetPos.set(160, 110, 290);
    } else if (target === 'earth_moon') {
      this.moonGroup.updateMatrixWorld(true);
      const moonPos = new THREE.Vector3();
      this.moonGroup.getWorldPosition(moonPos);
      const mid = EARTH_ORIGIN.clone().add(moonPos).multiplyScalar(0.5);
      const axis = moonPos.clone().sub(EARTH_ORIGIN).normalize();
      const perp = new THREE.Vector3().crossVectors(axis, UP_VEC).normalize();
      if (perp.lengthSq() < 1e-4) perp.set(0, 0, 1);
      this.snapFromFarJump(mid.x, mid.y, mid.z);
      this.camTargetLook.copy(mid);
      this.camTargetPos
        .copy(mid)
        .addScaledVector(perp, 88)
        .add(new THREE.Vector3(0, 32, 0));
    } else if (target === 'solar_system') {
      const center = new THREE.Vector3(SUN_EARTH_DISTANCE * 0.45, 0, 0);
      this.camTargetLook.copy(center);
      this.camTargetPos.set(
        SUN_EARTH_DISTANCE * 0.48,
        11800,
        28500,
      );
      if (this.camCurrentLook.distanceTo(center) < 1000) {
        this.camCurrentLook.copy(center);
        this.camCurrentPos.set(SUN_EARTH_DISTANCE * 0.48, 4200, 11000);
      }
    }

    this.syncZoomState();
    this.onStateChange((prev) => ({
      ...prev,
      celestialFocus: target,
      focusedPlanetId: null,
    }));
  }

  public focusBoss() {
    if (!this.bossEntity) return;
    if (this.tourActive) this.stopTour();
    this.introSpinActive = false;
    this.focusedPlanetId = null;
    if (this.celestialFocus !== 'earth') {
      this.focusCelestialBody('earth');
    }

    const camDir = this.camTargetPos
      .clone()
      .sub(this.camTargetLook)
      .normalize();
    const targetFacing = camDir
      .clone()
      .lerp(new THREE.Vector3(0, 0.35, 0.94), 0.35)
      .normalize();
    this.targetPlanetQuat = new THREE.Quaternion().setFromUnitVectors(
      this.bossEntity.dir.clone().normalize(),
      targetFacing,
    );
    this.angularVelocity.set(0, 0);
  }

  public focusMultiplayerPlayer(playerId: string) {
    const entity = this.snowPlowEntities.get(playerId);
    if (!entity) return;
    if (this.tourActive) this.stopTour();
    this.introSpinActive = false;
    this.focusedPlanetId = null;
    if (this.celestialFocus !== 'earth') {
      this.focusCelestialBody('earth');
    }

    // Orient the planet so the selected snow plow faces the camera
    const camDir = this.camTargetPos
      .clone()
      .sub(this.camTargetLook)
      .normalize();
    const targetFacing = camDir.clone().lerp(new THREE.Vector3(0, 0.35, 0.94), 0.35).normalize();
    this.targetPlanetQuat = new THREE.Quaternion().setFromUnitVectors(
      entity.dir.clone().normalize(),
      targetFacing,
    );
    this.angularVelocity.set(0, 0);
  }

  public clearMultiplayerEntities() {
    this.selfPlayerId = null;
    this.multiplayerDrivingEnabled = false;
    this.lastReportedCargoMass = -1;
    for (const entity of this.snowPlowEntities.values()) {
      this.snowPlowGroup.remove(entity.mesh);
      entity.dispose();
    }
    this.snowPlowEntities.clear();

    for (const nodeEntity of this.snowNodeEntities.values()) {
      this.snowPlowGroup.remove(nodeEntity.mesh);
      disposeHierarchy(nodeEntity.mesh);
    }
    this.snowNodeEntities.clear();

    if (this.bossEntity) {
      this.snowPlowGroup.remove(this.bossEntity.mesh);
      this.bossEntity.dispose();
      this.bossEntity = null;
    }

    for (const proj of this.cargoProjectiles) {
      this.snowPlowGroup.remove(proj.mesh);
      disposeHierarchy(proj.mesh);
    }
    this.cargoProjectiles = [];
  }

  public resetWorldView() {
    if (this.tourActive) this.stopTour();
    this.introSpinActive = false;
    this.focusedPlanetId = null;
    this.celestialFocus = 'earth';
    for (const p of this.spacePlanets) {
      p.setFocused(false);
    }
    this.angularVelocity.set(0, 0);
    this.targetPlanetQuat = new THREE.Quaternion();
    this.applyCameraPreset('orb', false);
    this.syncSpacePlanetsState();
    this.onStateChange((prev) => ({ ...prev, celestialFocus: 'earth' }));
  }

  public applyCameraPreset(view: CameraViewId, immediate = false) {
    this.activeView = view;
    this.celestialFocus = 'earth';
    if (!immediate) {
      this.snapFromFarJump(EARTH_ORIGIN.x, EARTH_ORIGIN.y, EARTH_ORIGIN.z);
    }

    if (view === 'orb') {
      this.camTargetPos.copy(DEFAULT_ORB_POS);
      this.camTargetLook.copy(DEFAULT_ORB_LOOK);
    } else if (view === 'surface') {
      this.camTargetPos.set(
        EARTH_ORIGIN.x + 0.62,
        EARTH_ORIGIN.y + 0.22,
        EARTH_ORIGIN.z + 1.44,
      );
      this.camTargetLook.set(
        EARTH_ORIGIN.x - 0.12,
        EARTH_ORIGIN.y + 0.24,
        EARTH_ORIGIN.z + 0.62,
      );
    } else if (view === 'orbit') {
      this.camTargetPos.set(
        EARTH_ORIGIN.x,
        EARTH_ORIGIN.y + 0.32,
        EARTH_ORIGIN.z + 2.58,
      );
      this.camTargetLook.copy(EARTH_ORIGIN);
    } else if (view === 'village') {
      this.camTargetPos.set(
        EARTH_ORIGIN.x - 0.26,
        EARTH_ORIGIN.y + 0.34,
        EARTH_ORIGIN.z + 1.42,
      );
      this.camTargetLook.set(
        EARTH_ORIGIN.x - 0.16,
        EARTH_ORIGIN.y + 0.18,
        EARTH_ORIGIN.z + 0.74,
      );
    }

    if (immediate) {
      this.camCurrentPos.copy(this.camTargetPos);
      this.camCurrentLook.copy(this.camTargetLook);
      this.camera.position.copy(this.camCurrentPos);
      this.camera.lookAt(this.camCurrentLook);
    }

    this.syncZoomState();
    this.onStateChange((prev) => ({
      ...prev,
      activeView: view,
      celestialFocus: 'earth',
    }));
  }

  private clearPreviousTourSpawns() {
    while (this.tourSpawnedCleanups.length > 0) {
      const fn = this.tourSpawnedCleanups.pop();
      if (fn) fn();
    }
  }

  private trackTourPlacedObject(entity: PlacedObjectEntity) {
    this.tourSpawnedCleanups.push(() => {
      const idx = this.placedObjects.indexOf(entity);
      if (idx !== -1) this.placedObjects.splice(idx, 1);
      this.objectsGroup.remove(entity.mesh);
    });
  }

  public startTour() {
    this.clearPreviousTourSpawns();
    this.tourActive = true;
    this.introSpinActive = false;
    this.celestialFocus = 'earth';
    this.tourElapsed = 0;
    this.tourStartTimeMs = performance.now();
    this.lastReportedTourRemaining = 30;
    this.tourStepTriggered.clear();
    this.cursorRing.visible = false;
    this.cursorRing.scale.setScalar(1.0);
    (this.cursorRing.material as THREE.MeshBasicMaterial).color.set('#fff8d6');

    // Reset planet orientation & camera to crisp morning establishing frame
    this.angularVelocity.set(0, 0);
    this.planetRoot.quaternion.identity();
    this.timeMode = 'auto';
    this.timeOfDay = 0.22;
    this.tourCursorDir.set(-0.16, 0.22, 0.96).normalize();

    this.camTargetPos.set(
      EARTH_ORIGIN.x - 0.85,
      EARTH_ORIGIN.y + 0.65,
      EARTH_ORIGIN.z + 4.15,
    );
    this.camTargetLook.set(
      EARTH_ORIGIN.x,
      EARTH_ORIGIN.y - 0.1,
      EARTH_ORIGIN.z,
    );
    this.camCurrentPos.copy(this.camTargetPos);
    this.camCurrentLook.copy(this.camTargetLook);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);

    this.syncWorldStats();
    this.onStateChange((prev) => ({
      ...prev,
      tourActive: true,
      tourElapsed: 0,
      tourPhase: 'Act I: Full Globe Orbit',
      celestialFocus: 'earth',
    }));
  }

  public stopTour() {
    if (!this.tourActive) return;
    this.tourActive = false;
    this.cursorRing.visible = false;
    this.cursorRing.scale.setScalar(1.0);
    (this.cursorRing.material as THREE.MeshBasicMaterial).color.set('#fff8d6');
    this.applyCameraPreset(this.activeView, false);
    this.onStateChange((prev) => ({
      ...prev,
      tourActive: false,
      tourElapsed: 0,
      tourPhase: '',
    }));
  }

  private updateSimulatedTourCursor(
    t: number,
    fromTime: number,
    clickTime: number,
    fromDir: THREE.Vector3,
    targetDir: THREE.Vector3,
    isWaterTarget = false,
  ) {
    this.cursorRing.visible = true;
    const moveDuration = Math.max(0.15, clickTime - fromTime - 0.12);
    const moveProgress = THREE.MathUtils.clamp(
      (t - fromTime) / moveDuration,
      0,
      1,
    );
    const smoothMove = moveProgress * moveProgress * (3 - 2 * moveProgress);
    this.tourCursorDir.copy(fromDir).lerp(targetDir, smoothMove).normalize();

    this.orientObjectOnSurface(
      this.cursorRing,
      this.tourCursorDir,
      0,
      0.006,
      isWaterTarget,
    );

    // Visual click pulse right around clickTime
    const timeToClick = Math.abs(t - clickTime);
    const ringMat = this.cursorRing.material as THREE.MeshBasicMaterial;
    if (timeToClick < 0.18) {
      const pulse = 1.0 - timeToClick / 0.18;
      this.cursorRing.scale.setScalar(1.35 - pulse * 0.55);
      ringMat.color.set('#ffe066');
      ringMat.opacity = 0.98;
    } else {
      this.cursorRing.scale.setScalar(1.25 + Math.sin(t * 8.0) * 0.08);
      ringMat.color.set('#fff8d6');
      ringMat.opacity = 0.88;
    }
  }

  private updateTour(dt: number) {
    // Use exact wall-clock elapsed time so the tour lasts an exact 30.0 seconds
    this.tourElapsed = (performance.now() - this.tourStartTimeMs) / 1000;
    if (this.tourElapsed >= 30.0) {
      this.tourActive = false;
      this.cursorRing.visible = false;
      this.cursorRing.scale.setScalar(1.0);
      (this.cursorRing.material as THREE.MeshBasicMaterial).color.set('#fff8d6');
      this.applyCameraPreset('orb', false);
      this.onStateChange((prev) => ({
        ...prev,
        tourActive: false,
        tourElapsed: 30,
        tourPhase: '',
      }));
      return;
    }

    const t = this.tourElapsed;
    const remainingSec = Math.max(1, Math.ceil(30.0 - t));
    if (remainingSec !== this.lastReportedTourRemaining) {
      this.lastReportedTourRemaining = remainingSec;
      this.onStateChange((prev) => ({
        ...prev,
        tourElapsed: t,
      }));
    }

    const smoothstep = (val: number) => {
      const c = THREE.MathUtils.clamp(val, 0, 1);
      return c * c * (3 - 2 * c);
    };

    // Waypoint directions for Act III simulated clicks
    const startCursorSpot = new THREE.Vector3(-0.16, 0.22, 0.96).normalize();
    const windmillSpot = new THREE.Vector3(-0.22, 0.44, 0.87).normalize();
    const cottageSpot = new THREE.Vector3(-0.04, -0.02, 0.998).normalize();
    const lighthouseSpot = new THREE.Vector3(0.18, 0.52, 0.835).normalize();
    const sailboatSpot = new THREE.Vector3(0.42, 0.14, 0.896).normalize();
    const villagerSpot = new THREE.Vector3(-0.24, 0.16, 0.957).normalize();
    const sheepSpot = new THREE.Vector3(-0.18, -0.14, 0.974).normalize();
    const campfireSpot = new THREE.Vector3(-0.12, 0.08, 0.99).normalize();
    const snowCloudSpot = new THREE.Vector3(-0.26, 0.42, 0.87).normalize();
    const rainbowSpot = new THREE.Vector3(-0.37, 0.19, 0.95).normalize();
    const balloonSpot = new THREE.Vector3(-0.05, 0.18, 0.98).normalize();

    // =========================================================================
    // ACT I (0.0s – 8.0s): Grand Reveal & Full 360° Globe Orbit
    // =========================================================================
    if (t < 2.0) {
      // 0:00 – 0:02 | Morning Establishing Shot
      const p = smoothstep(t / 2.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.22, 0.24, p);
      this.planetRoot.quaternion.identity();
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.85, -0.45, p),
        THREE.MathUtils.lerp(0.65, 0.52, p),
        THREE.MathUtils.lerp(4.15, 3.85, p),
      );
      this.camTargetLook.set(0.0, -0.10, 0.0);
    } else if (t < 7.0) {
      // 0:02 – 0:07 | Full 360° Planetary Rotation showcasing all 4 neighborhoods & seas
      const p = smoothstep((t - 2.0) / 5.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.24, 0.27, p);
      const spinAngle = p * Math.PI * 2;
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, spinAngle);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.45, 0.0, p),
        THREE.MathUtils.lerp(0.52, 0.42, p),
        THREE.MathUtils.lerp(3.85, 3.45, p),
      );
      this.camTargetLook.set(0.0, -0.06, 0.0);
    } else if (t < 8.0) {
      // 0:07 – 0:08 | Settle Rotation & Zoom-In Transition toward Village
      const p = smoothstep((t - 7.0) / 1.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.27, 0.28, p);
      this.planetRoot.quaternion.identity();
      this.camTargetPos.set(
        THREE.MathUtils.lerp(0.0, -0.28, p),
        THREE.MathUtils.lerp(0.42, 0.36, p),
        THREE.MathUtils.lerp(3.45, 1.52, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(0.0, -0.16, p),
        THREE.MathUtils.lerp(-0.06, 0.22, p),
        THREE.MathUtils.lerp(0.0, 0.72, p),
      );
    }
    // =========================================================================
    // ACT II (8.0s – 15.0s): Close-Up Living World Inspection
    // =========================================================================
    else if (t < 10.5) {
      // 0:08 – 0:10.5 | Focus 1 — Pastel Cottages, Multi-Layered Trees & Walking Villagers
      const p = smoothstep((t - 8.0) / 2.5);
      this.timeOfDay = THREE.MathUtils.lerp(0.28, 0.30, p);
      const yaw = THREE.MathUtils.lerp(0.0, 0.12, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.28, -0.12, p),
        THREE.MathUtils.lerp(0.36, 0.30, p),
        THREE.MathUtils.lerp(1.52, 1.44, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.16, -0.14, p),
        THREE.MathUtils.lerp(0.22, 0.18, p),
        THREE.MathUtils.lerp(0.72, 0.74, p),
      );
    } else if (t < 13.0) {
      // 0:10.5 – 0:13.0 | Focus 2 — Fenced Sheep Pasture & Beehive Meadow
      const p = smoothstep((t - 10.5) / 2.5);
      this.timeOfDay = THREE.MathUtils.lerp(0.30, 0.32, p);
      const yaw = THREE.MathUtils.lerp(0.12, 0.18, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.12, -0.22, p),
        THREE.MathUtils.lerp(0.30, -0.14, p),
        THREE.MathUtils.lerp(1.44, 1.46, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.14, -0.16, p),
        THREE.MathUtils.lerp(0.18, -0.12, p),
        THREE.MathUtils.lerp(0.74, 0.74, p),
      );
    } else if (t < 15.0) {
      // 0:13.0 – 0:15.0 | Focus 3 — Striped Coastal Lighthouse, Timber Pier, Sailboats & Ducks
      const p = smoothstep((t - 13.0) / 2.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.32, 0.34, p);
      const yaw = THREE.MathUtils.lerp(0.18, -0.48, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.22, 0.22, p),
        THREE.MathUtils.lerp(-0.14, 0.26, p),
        THREE.MathUtils.lerp(1.46, 1.56, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.16, 0.12, p),
        THREE.MathUtils.lerp(-0.12, 0.16, p),
        THREE.MathUtils.lerp(0.74, 0.72, p),
      );
    }
    // =========================================================================
    // ACT III (15.0s – 23.0s): Simulated Live Building & Interactive Spawning
    // =========================================================================
    else if (t < 17.0) {
      // 0:15.0 – 0:17.0 | Simulated Click 1 — Adding New Windmill & Pastel Cottage
      const p = smoothstep((t - 15.0) / 2.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.34, 0.36, p);
      const yaw = THREE.MathUtils.lerp(-0.48, 0.08, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(0.22, -0.18, p),
        THREE.MathUtils.lerp(0.26, 0.32, p),
        THREE.MathUtils.lerp(1.56, 1.68, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(0.12, -0.10, p),
        THREE.MathUtils.lerp(0.16, 0.16, p),
        THREE.MathUtils.lerp(0.72, 0.72, p),
      );

      if (t < 15.7) {
        this.updateSimulatedTourCursor(
          t,
          15.0,
          15.6,
          startCursorSpot,
          windmillSpot,
          false,
        );
      } else {
        this.updateSimulatedTourCursor(
          t,
          15.7,
          16.4,
          windmillSpot,
          cottageSpot,
          false,
        );
      }

      if (t >= 15.6 && !this.tourStepTriggered.has(1)) {
        this.tourStepTriggered.add(1);
        const wmYaw = this.computeYawFacingTarget(windmillSpot, this.wellDirection);
        const wm = this.placeStaticObject('windmill', windmillSpot, wmYaw, true, true);
        this.trackTourPlacedObject(wm);
        this.syncWorldStats();
      }

      if (t >= 16.4 && !this.tourStepTriggered.has(2)) {
        this.tourStepTriggered.add(2);
        const hYaw = this.computeYawFacingTarget(cottageSpot, this.wellDirection);
        const newHouse = this.placeStaticObject('house', cottageSpot, hYaw, true, true);
        this.trackTourPlacedObject(newHouse);
        const doorDir = this.getBuildingEntranceDir(newHouse, 0);
        const pathDir = doorDir.clone().lerp(this.wellDirection, 0.45).normalize();
        const pathYaw = this.computeYawFacingTarget(pathDir, this.wellDirection);
        const newPath = this.placeStaticObject('path', pathDir, pathYaw, true, true);
        this.trackTourPlacedObject(newPath);
        this.spawnVillager(this.getBuildingEntranceDir(newHouse, -0.014), true);
        const v1 = this.villagers[this.villagers.length - 1];
        this.spawnVillager(this.getBuildingEntranceDir(newHouse, 0.014), true);
        const v2 = this.villagers[this.villagers.length - 1];
        this.tourSpawnedCleanups.push(() => {
          for (const v of [v1, v2]) {
            const idx = this.villagers.indexOf(v);
            if (idx !== -1) this.villagers.splice(idx, 1);
            this.inhabitantsGroup.remove(v.mesh);
          }
        });
        this.syncWorldStats();
      }
    } else if (t < 19.0) {
      // 0:17.0 – 0:19.0 | Simulated Click 2 — Adding Second Cliffside Lighthouse & Sailboat
      const p = smoothstep((t - 17.0) / 2.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.36, 0.38, p);
      const yaw = THREE.MathUtils.lerp(0.08, -0.35, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.18, 0.24, p),
        THREE.MathUtils.lerp(0.32, 0.34, p),
        THREE.MathUtils.lerp(1.68, 1.72, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.10, 0.10, p),
        THREE.MathUtils.lerp(0.16, 0.22, p),
        THREE.MathUtils.lerp(0.72, 0.72, p),
      );

      if (t < 17.7) {
        this.updateSimulatedTourCursor(
          t,
          17.0,
          17.6,
          cottageSpot,
          lighthouseSpot,
          false,
        );
      } else {
        this.updateSimulatedTourCursor(
          t,
          17.7,
          18.4,
          lighthouseSpot,
          sailboatSpot,
          true,
        );
      }

      if (t >= 17.6 && !this.tourStepTriggered.has(3)) {
        this.tourStepTriggered.add(3);
        const lh = this.placeStaticObject('lighthouse', lighthouseSpot, -0.3, true, true);
        this.trackTourPlacedObject(lh);
        this.syncWorldStats();
      }

      if (t >= 18.4 && !this.tourStepTriggered.has(4)) {
        this.tourStepTriggered.add(4);
        this.spawnSailboat(sailboatSpot, true);
        const boat = this.sailboats[this.sailboats.length - 1];
        this.tourSpawnedCleanups.push(() => {
          const idx = this.sailboats.indexOf(boat);
          if (idx !== -1) this.sailboats.splice(idx, 1);
          this.inhabitantsGroup.remove(boat.mesh);
        });
        this.syncWorldStats();
      }
    } else if (t < 21.0) {
      // 0:19.0 – 0:21.0 | Simulated Click 3 — Spawning Villagers, Sheep, Campfire & Lantern
      const p = smoothstep((t - 19.0) / 2.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.38, 0.41, p);
      const yaw = THREE.MathUtils.lerp(-0.35, 0.05, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(0.24, -0.20, p),
        THREE.MathUtils.lerp(0.34, 0.20, p),
        THREE.MathUtils.lerp(1.72, 1.66, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(0.10, -0.14, p),
        THREE.MathUtils.lerp(0.22, 0.10, p),
        THREE.MathUtils.lerp(0.72, 0.74, p),
      );

      if (t < 19.5) {
        this.updateSimulatedTourCursor(
          t,
          19.0,
          19.4,
          sailboatSpot,
          villagerSpot,
          false,
        );
      } else if (t < 20.2) {
        this.updateSimulatedTourCursor(
          t,
          19.5,
          20.1,
          villagerSpot,
          sheepSpot,
          false,
        );
      } else {
        this.updateSimulatedTourCursor(
          t,
          20.2,
          20.7,
          sheepSpot,
          campfireSpot,
          false,
        );
      }

      if (t >= 19.4 && !this.tourStepTriggered.has(5)) {
        this.tourStepTriggered.add(5);
        this.spawnVillager(villagerSpot, true);
        const vA = this.villagers[this.villagers.length - 1];
        this.spawnVillager(
          new THREE.Vector3(-0.10, 0.14, 0.985).normalize(),
          true,
        );
        const vB = this.villagers[this.villagers.length - 1];
        this.tourSpawnedCleanups.push(() => {
          for (const v of [vA, vB]) {
            const idx = this.villagers.indexOf(v);
            if (idx !== -1) this.villagers.splice(idx, 1);
            this.inhabitantsGroup.remove(v.mesh);
          }
        });
        this.syncWorldStats();
      }

      if (t >= 20.1 && !this.tourStepTriggered.has(6)) {
        this.tourStepTriggered.add(6);
        this.spawnSheep(sheepSpot, true, true);
        const sA = this.sheepList[this.sheepList.length - 1];
        this.spawnSheep(
          new THREE.Vector3(-0.28, 0.02, 0.96).normalize(),
          true,
          false,
        );
        const sB = this.sheepList[this.sheepList.length - 1];
        this.tourSpawnedCleanups.push(() => {
          for (const s of [sA, sB]) {
            const idx = this.sheepList.indexOf(s);
            if (idx !== -1) this.sheepList.splice(idx, 1);
            this.inhabitantsGroup.remove(s.mesh);
          }
        });
        this.syncWorldStats();
      }

      if (t >= 20.7 && !this.tourStepTriggered.has(7)) {
        this.tourStepTriggered.add(7);
        const cf = this.placeStaticObject('campfire', campfireSpot, 0.4, true, true);
        this.trackTourPlacedObject(cf);
        const lp = this.placeStaticObject(
          'lantern',
          new THREE.Vector3(-0.24, 0.28, 0.93).normalize(),
          0.0,
          true,
          true,
        );
        this.trackTourPlacedObject(lp);
        this.syncWorldStats();
      }
    } else if (t < 23.0) {
      // 0:21.0 – 0:23.0 | Simulated Click 4 — Weather Magic: Snow/Rain Cloud, Rainbow Arch & Hot Air Balloon
      const p = smoothstep((t - 21.0) / 2.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.41, 0.45, p);
      const yaw = THREE.MathUtils.lerp(0.05, 0.0, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.20, -0.16, p),
        THREE.MathUtils.lerp(0.20, 0.34, p),
        THREE.MathUtils.lerp(1.66, 2.15, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.14, -0.08, p),
        THREE.MathUtils.lerp(0.10, 0.18, p),
        THREE.MathUtils.lerp(0.74, 0.55, p),
      );

      if (t < 21.4) {
        this.updateSimulatedTourCursor(
          t,
          21.0,
          21.3,
          campfireSpot,
          snowCloudSpot,
          false,
        );
      } else if (t < 22.0) {
        this.updateSimulatedTourCursor(
          t,
          21.4,
          21.9,
          snowCloudSpot,
          rainbowSpot,
          false,
        );
      } else if (t < 22.75) {
        this.updateSimulatedTourCursor(
          t,
          22.0,
          22.5,
          rainbowSpot,
          balloonSpot,
          false,
        );
      } else {
        this.cursorRing.visible = false;
      }

      if (t >= 21.3 && !this.tourStepTriggered.has(8)) {
        this.tourStepTriggered.add(8);
        this.spawnCloud(snowCloudSpot, true, 5.5, true);
        const snowCloud = this.clouds[this.clouds.length - 1];
        this.tourSpawnedCleanups.push(() => {
          const idx = this.clouds.indexOf(snowCloud);
          if (idx !== -1) this.clouds.splice(idx, 1);
          this.atmosphereGroup.remove(snowCloud.mesh);
        });
        if (this.clouds.length > 0) {
          this.clouds[0].currentDir.set(-0.12, 0.24, 0.96).normalize();
          this.clouds[0].isRaining = true;
          this.clouds[0].rainTimer = 4.5;
        }
        // Nourish existing trees with a joyful growth bounce
        for (const obj of this.placedObjects) {
          if (obj.type === 'oak' || obj.type === 'pine' || obj.type === 'palm') {
            obj.targetGrowth = Math.min(1.38, obj.targetGrowth + 0.16);
            obj.bounceTime = 0;
            obj.bounceActive = true;
          }
        }
        this.syncWorldStats();
      }

      if (t >= 21.9 && !this.tourStepTriggered.has(9)) {
        this.tourStepTriggered.add(9);
        const rb = this.placeStaticObject('rainbow', rainbowSpot, -0.25, true, true);
        this.trackTourPlacedObject(rb);
        this.syncWorldStats();
      }

      if (t >= 22.5 && !this.tourStepTriggered.has(10)) {
        this.tourStepTriggered.add(10);
        this.spawnBalloon(balloonSpot, true);
        const bal = this.balloons[this.balloons.length - 1];
        this.tourSpawnedCleanups.push(() => {
          const idx = this.balloons.indexOf(bal);
          if (idx !== -1) this.balloons.splice(idx, 1);
          this.atmosphereGroup.remove(bal.mesh);
        });
        this.syncWorldStats();
      }
    }
    // =========================================================================
    // ACT IV (23.0s – 30.0s): Golden Twilight, Nighttime Glow & Finale Pull-Back
    // =========================================================================
    else if (t < 26.5) {
      // 0:23.0 – 0:26.5 | Sunset to Blue Twilight & Night Transition (Windows, Campfires, Lighthouses & Fireflies ignite)
      this.cursorRing.visible = false;
      const p = smoothstep((t - 23.0) / 3.5);
      this.timeOfDay = THREE.MathUtils.lerp(0.45, 0.76, p);
      const yaw = THREE.MathUtils.lerp(0.0, -0.18, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.16, 0.18, p),
        THREE.MathUtils.lerp(0.34, 0.32, p),
        THREE.MathUtils.lerp(2.15, 2.35, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.08, -0.04, p),
        THREE.MathUtils.lerp(0.18, 0.12, p),
        THREE.MathUtils.lerp(0.55, 0.42, p),
      );
    } else if (t < 28.5) {
      // 0:26.5 – 0:28.5 | Shooting Star Wonder Moment across the Starry Night Orb
      this.cursorRing.visible = false;
      const p = smoothstep((t - 26.5) / 2.0);
      this.timeOfDay = THREE.MathUtils.lerp(0.76, 0.80, p);
      const yaw = THREE.MathUtils.lerp(-0.18, -0.06, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(0.18, -0.35, p),
        THREE.MathUtils.lerp(0.32, 0.48, p),
        THREE.MathUtils.lerp(2.35, 2.95, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.04, -0.02, p),
        THREE.MathUtils.lerp(0.12, 0.05, p),
        THREE.MathUtils.lerp(0.42, 0.25, p),
      );

      if (t >= 26.6 && !this.tourStepTriggered.has(11)) {
        this.tourStepTriggered.add(11);
        this.spawnShootingStar(new THREE.Vector3(-0.22, 0.52, 0.82).normalize());
      }
      if (t >= 27.4 && !this.tourStepTriggered.has(12)) {
        this.tourStepTriggered.add(12);
        this.spawnShootingStar(new THREE.Vector3(0.25, 0.48, 0.84).normalize());
      }
    } else {
      // 0:28.5 – 0:30.0 | Grand Finale Pull-Back to Full Hero Framing
      this.cursorRing.visible = false;
      const p = smoothstep((t - 28.5) / 1.5);
      this.timeOfDay = THREE.MathUtils.lerp(0.80, 0.82, p);
      const yaw = THREE.MathUtils.lerp(-0.06, 0.0, p);
      this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, yaw);
      this.camTargetPos.set(
        THREE.MathUtils.lerp(-0.35, DEFAULT_ORB_OFFSET.x, p),
        THREE.MathUtils.lerp(0.48, DEFAULT_ORB_OFFSET.y, p),
        THREE.MathUtils.lerp(2.95, DEFAULT_ORB_OFFSET.z, p),
      );
      this.camTargetLook.set(
        THREE.MathUtils.lerp(-0.02, DEFAULT_ORB_LOOK_OFFSET.x, p),
        THREE.MathUtils.lerp(0.05, DEFAULT_ORB_LOOK_OFFSET.y, p),
        THREE.MathUtils.lerp(0.25, DEFAULT_ORB_LOOK_OFFSET.z, p),
      );
    }

    // Anchor tour camera coordinates around Earth's 1 AU origin
    this.camTargetPos.add(EARTH_ORIGIN);
    this.camTargetLook.add(EARTH_ORIGIN);
  }

  private syncWorldStats() {
    const houses = this.placedObjects.filter((o) => o.type === 'house').length;
    const trees = this.placedObjects.filter(
      (o) => o.type === 'oak' || o.type === 'pine' || o.type === 'palm',
    ).length;
    const windmills = this.placedObjects.filter((o) => o.type === 'windmill').length;
    const lighthouses = this.placedObjects.filter(
      (o) => o.type === 'lighthouse' || o.type === 'watchtower',
    ).length;
    const flowers = this.placedObjects.filter(
      (o) => o.type === 'flower' || o.type === 'beehive',
    ).length;
    const rainbows = this.placedObjects.filter((o) => o.type === 'rainbow').length;
    const campfires = this.placedObjects.filter((o) => o.type === 'campfire').length;
    const villagers = this.villagers.length;
    const sheep = this.sheepList.length;
    const clouds = this.clouds.length;
    const boats = this.sailboats.length + this.ducks.length;

    const happiness = Math.min(
      100,
      Math.round(
        78 +
          houses * 2 +
          trees * 0.6 +
          flowers * 1.2 +
          windmills * 3 +
          lighthouses * 2 +
          rainbows * 4 +
          campfires * 2 +
          boats * 1.5,
      ),
    );

    this.onStateChange((prev) => ({
      ...prev,
      population: villagers,
      happiness,
      dayCount: this.dayCount,
      objectCounts: {
        houses,
        trees,
        windmills,
        lighthouses,
        villagers,
        sheep,
        clouds,
        flowers,
        boats,
      },
    }));
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    const updateNDC = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const getTerrainHit = (e: PointerEvent) => {
      updateNDC(e);
      raycaster.setFromCamera(pointerNDC, this.camera);
      const hits = raycaster.intersectObjects(
        [this.terrain.terrainMesh, this.terrain.waterMesh],
        false,
      );
      if (hits.length > 0) {
        const worldPt = hits[0].point.clone();
        const localPt = this.planetRoot.worldToLocal(worldPt);
        return localPt.normalize();
      }
      return null;
    };

    const getSpacePlanetHit = (e: PointerEvent): string | null => {
      if (this.spacePlanets.length === 0) return null;
      updateNDC(e);
      raycaster.setFromCamera(pointerNDC, this.camera);
      const targets = this.spacePlanets.flatMap((p) => p.hitMeshes);
      if (targets.length === 0) return null;
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const pid = hits[0].object.userData.spacePlanetId;
        if (typeof pid === 'string') return pid;
      }
      return null;
    };

    const placementPlane = new THREE.Plane(UP_VEC, 0);
    const planeIntersectPt = new THREE.Vector3();
    const getGridPlaneHit = (
      e: PointerEvent,
    ): { x: number; y: number; z: number } | null => {
      updateNDC(e);
      raycaster.setFromCamera(pointerNDC, this.camera);
      placementPlane.constant = -(EARTH_ORIGIN.y + this.placementHeightY);
      const hit = raycaster.ray.intersectPlane(placementPlane, planeIntersectPt);
      if (!hit) return null;
      const localX = hit.x - EARTH_ORIGIN.x;
      const localZ = hit.z - EARTH_ORIGIN.z;
      if (Math.abs(localX) > 12.2 || Math.abs(localZ) > 12.2) return null;
      return {
        x: Number(THREE.MathUtils.clamp(localX, -12, 12).toFixed(2)),
        y: Number(this.placementHeightY.toFixed(2)),
        z: Number(THREE.MathUtils.clamp(localZ, -12, 12).toFixed(2)),
      };
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2 && e.pointerType === 'mouse') return;
      if (this.tourActive) return;

      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        this.prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.prevPinchMid = {
          x: (pts[0].x + pts[1].x) * 0.5,
          y: (pts[0].y + pts[1].y) * 0.5,
        };
        this.isDraggingSpin = false;
        this.isDraggingOrbit = true;
        this.cursorRing.visible = false;
        return;
      }

      this.isPointerDown = true;
      this.isDraggingSpin = false;
      this.isDraggingOrbit =
        this.interactionMode === 'orbit' ||
        e.button === 2 ||
        e.shiftKey ||
        e.altKey;
      this.targetPlanetQuat = null;
      this.pointerDownPos.set(e.clientX, e.clientY);
      this.lastPointerPos.set(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (this.tourActive) {
        return;
      }

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // Two-finger pinch-to-zoom & 3D orbit
      if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const mid = {
          x: (pts[0].x + pts[1].x) * 0.5,
          y: (pts[0].y + pts[1].y) * 0.5,
        };
        if (this.prevPinchDist !== null && this.prevPinchDist > 8) {
          const ratio = dist / this.prevPinchDist;
          if (Math.abs(ratio - 1) > 0.002) {
            this.zoomBy(ratio);
          }
        }
        if (this.prevPinchMid !== null) {
          const mdx = mid.x - this.prevPinchMid.x;
          const mdy = mid.y - this.prevPinchMid.y;
          this.orbitCameraBy(mdx * 0.0055, mdy * 0.0055);
        }
        this.prevPinchDist = dist;
        this.prevPinchMid = mid;
        this.cursorRing.visible = false;
        return;
      }

      if (this.coordinatePlacementMode && !this.isDraggingOrbit) {
        const gridPt = getGridPlaneHit(e);
        if (gridPt && !this.isDraggingSpin) {
          this.coordinateGrid.updatePlacementPreview(
            true,
            gridPt.x,
            gridPt.y,
            gridPt.z,
            this.placementPreviewRadius,
            this.placementPreviewColor,
          );
          this.onCoordinateHover?.(gridPt);
        } else {
          this.coordinateGrid.updatePlacementPreview(
            false,
            0,
            0,
            0,
            this.placementPreviewRadius,
            this.placementPreviewColor,
          );
          this.onCoordinateHover?.(null);
        }
        this.cursorRing.visible = false;
      } else if (this.interactionMode === 'spin' && !this.isDraggingOrbit) {
        const hitDir = getTerrainHit(e);
        if (hitDir && !this.isDraggingSpin) {
          this.cursorRing.visible = true;
          const surf = this.terrain.getSurfacePointAndNormal(hitDir);
          this.orientObjectOnSurface(
            this.cursorRing,
            hitDir,
            0,
            0.004,
            surf.isWater,
          );
        } else {
          this.cursorRing.visible = false;
        }
      } else {
        this.cursorRing.visible = false;
      }

      if (!this.isPointerDown) return;

      const dx = e.clientX - this.lastPointerPos.x;
      const dy = e.clientY - this.lastPointerPos.y;
      const totalDist = Math.hypot(
        e.clientX - this.pointerDownPos.x,
        e.clientY - this.pointerDownPos.y,
      );

      if (totalDist > 5) {
        this.isDraggingSpin = true;
        this.cursorRing.visible = false;
      }

      if (this.isDraggingSpin) {
        if (this.isDraggingOrbit) {
          this.orbitCameraBy(dx * 0.006, dy * 0.006);
        } else {
          // Spin the 3D planet with gentle inertia relative to camera view
          this.angularVelocity.x = dx * 0.0055;
          this.angularVelocity.y = dy * 0.0055;
          this.applyPlanetSpin(this.angularVelocity.x, this.angularVelocity.y);
        }
      }

      this.lastPointerPos.set(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.prevPinchDist = null;
        this.prevPinchMid = null;
      }

      if (!this.isPointerDown) return;
      this.isPointerDown = false;

      if (!this.isDraggingSpin && !this.isDraggingOrbit && e.button === 0) {
        if (this.coordinatePlacementMode) {
          const gridPt = getGridPlaneHit(e);
          if (gridPt) {
            this.onCoordinatePick?.(gridPt.x, gridPt.y, gridPt.z);
          }
        } else {
          const spaceHitId = getSpacePlanetHit(e);
          if (spaceHitId) {
            this.focusSpacePlanet(spaceHitId);
          } else if (this.interactionMode === 'spin') {
            const hitDir = getTerrainHit(e);
            if (hitDir) {
              this.handleSurfaceAction(hitDir);
            }
          }
        }
      }
      this.isDraggingSpin = false;
      this.isDraggingOrbit = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (this.tourActive) return;
      this.introSpinActive = false;
      const zoomDir = _offsetVec
        .copy(this.camTargetPos)
        .sub(this.camTargetLook)
        .normalize();
      const dist = this.camTargetPos.distanceTo(this.camTargetLook);
      const scaleFactor = Math.exp(e.deltaY * 0.0011);
      const nextDist = THREE.MathUtils.clamp(
        dist * scaleFactor,
        this.getMinZoomDist(),
        MAX_ZOOM_DIST,
      );
      this.camTargetPos
        .copy(this.camTargetLook)
        .addScaledVector(zoomDir, nextDist);
      this.syncZoomState();
    };

    const onResize = () => {
      if (!this.container) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => {
      onResize();
    });
    resizeObserver.observe(this.container);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && this.tourActive) {
        this.stopTour();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (this.tourActive) return;

      this.pressedKeys.add(e.code);

      if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        e.preventDefault();
        this.zoomBy(1.18);
      } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        this.zoomBy(1 / 1.18);
      } else if (e.key === '0' || e.code === 'KeyR') {
        this.resetWorldView();
      } else if (e.code === 'KeyP' && this.multiplayerDrivingEnabled && this.selfPlayerId) {
        const selfEntity = this.snowPlowEntities.get(this.selfPlayerId);
        if (selfEntity) {
          selfEntity.plowActive = !selfEntity.plowActive;
          this.onLocalPlowToggle?.(selfEntity.plowActive);
          this.onLocalPlowMove?.(
            [
              Number(selfEntity.dir.x.toFixed(5)),
              Number(selfEntity.dir.y.toFixed(5)),
              Number(selfEntity.dir.z.toFixed(5)),
            ],
            Number(selfEntity.yaw.toFixed(4)),
            selfEntity.speed,
            selfEntity.plowActive,
            selfEntity.boostActive,
            Math.round(selfEntity.cargoMass),
            selfEntity.cargoType,
          );
        }
      } else if (e.code === 'KeyF' && this.multiplayerDrivingEnabled && this.selfPlayerId) {
        this.triggerLaunchCargoAtBoss();
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.setAutoRotate(!this.autoRotate);
      } else if (e.key === '1') {
        this.setInteractionMode('spin');
      } else if (e.key === '2') {
        this.setInteractionMode('orbit');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.pressedKeys.delete(e.code);
    };

    const onWindowBlur = () => {
      this.pressedKeys.clear();
      this.activePointers.clear();
      this.prevPinchDist = null;
      this.prevPinchMid = null;
      this.isPointerDown = false;
      this.isDraggingSpin = false;
      this.isDraggingOrbit = false;
    };

    dom.addEventListener('contextmenu', onContextMenu);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    // Save cleanup reference
    (this as unknown as { _cleanup: () => void })._cleanup = () => {
      resizeObserver.disconnect();
      dom.removeEventListener('contextmenu', onContextMenu);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }

  private getCameraBasisAxes() {
    _camForward
      .subVectors(this.camCurrentLook, this.camCurrentPos)
      .normalize();
    _camRight.crossVectors(_camForward, UP_VEC);
    if (_camRight.lengthSq() < 1e-5) {
      _camRight.set(1, 0, 0);
    } else {
      _camRight.normalize();
    }
    _camUp.crossVectors(_camRight, _camForward).normalize();
  }

  private applyPlanetSpin(deltaYaw: number, deltaPitch: number, deltaRoll = 0) {
    this.getCameraBasisAxes();
    _qYaw.setFromAxisAngle(_camUp, deltaYaw);
    _qPitch.setFromAxisAngle(_camRight, deltaPitch);
    _qRoll.setFromAxisAngle(_camForward, -deltaRoll);
    this.planetRoot.quaternion
      .premultiply(_qYaw)
      .premultiply(_qPitch)
      .premultiply(_qRoll)
      .normalize();
  }

  private animate = () => {
    this.animFrameId = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();
    this.surfaceTex?.frame(elapsed);

    if (this.shootingStarGazeTimer > 0) {
      this.shootingStarGazeTimer = Math.max(0, this.shootingStarGazeTimer - dt);
    }

    // Game9K: decorations follow new or removed houses (checked every 2 s).
    if (this.decorItems.length) {
      this.decorAge += dt;
      if (this.decorAge > 2) {
        this.decorAge = 0;
        if (this.placedObjects.filter((o) => o.type === 'house').length !== this.decorHouses) this.rebuildDecor();
      }
    }

    // 1. Tour or Auto Time-of-Day advancement
    if (this.tourActive) {
      this.updateTour(dt);
    } else if (this.timeMode === 'auto' && this.realSky) {
      // Game9K: real Vietnam time, sampled once a second.
      this.realSkyAge += dt;
      if (this.realSkyAge >= 1 || !this.realSkyNow) {
        this.realSkyAge = 0;
        this.realSkyNow = this.realSky();
      }
      this.timeOfDay = this.realSkyNow.timeOfDay;
      this.alignToRealSky(dt);
    } else if (this.timeMode === 'auto') {
      const prevTime = this.timeOfDay;
      this.timeOfDay = (this.timeOfDay + dt * 0.014) % 1.0;
      if (this.timeOfDay < prevTime) {
        this.dayCount += 1;
        this.syncWorldStats();
      }
    }

    // 2. Initial 3-second 360° spin on load, then pause and zoom out a bit
    if (this.introSpinActive) {
      if (this.isDraggingSpin || this.tourActive || this.pressedKeys.size > 0) {
        this.introSpinActive = false;
      } else {
        this.introSpinElapsed += dt;
        if (this.introSpinElapsed < 3.0) {
          const progress = this.introSpinElapsed / 3.0;
          const angle = progress * Math.PI * 2;
          this.planetRoot.quaternion.setFromAxisAngle(UP_VEC, angle);
        } else {
          // Complete 360° turn, pause rotation, and zoom out a bit
          this.introSpinActive = false;
          this.planetRoot.quaternion.identity();
          this.angularVelocity.set(0, 0);

          const zoomDir = this.camTargetPos
            .clone()
            .sub(this.camTargetLook)
            .normalize();
          const currentDist = this.camTargetPos.distanceTo(this.camTargetLook);
          this.camTargetPos
            .copy(this.camTargetLook)
            .addScaledVector(zoomDir, currentDist * 1.14);
          this.syncZoomState();
        }
      }
    } else if (!this.tourActive) {
      // Keyboard 3D rotation (Arrows / WASD / Q & E) — skipped for WASD/Arrows when driving Snow Plow
      if (this.pressedKeys.size > 0) {
        const rotSpeed = 1.45 * dt;
        let kYaw = 0;
        let kPitch = 0;
        let kRoll = 0;
        const drivingSelf =
          this.multiplayerDrivingEnabled && Boolean(this.selfPlayerId);
        if (!drivingSelf) {
          if (this.pressedKeys.has('ArrowLeft') || this.pressedKeys.has('KeyA')) {
            kYaw -= rotSpeed;
          }
          if (this.pressedKeys.has('ArrowRight') || this.pressedKeys.has('KeyD')) {
            kYaw += rotSpeed;
          }
          if (this.pressedKeys.has('ArrowUp') || this.pressedKeys.has('KeyW')) {
            kPitch -= rotSpeed;
          }
          if (this.pressedKeys.has('ArrowDown') || this.pressedKeys.has('KeyS')) {
            kPitch += rotSpeed;
          }
        }
        if (this.pressedKeys.has('KeyQ')) {
          kRoll -= rotSpeed;
        }
        if (this.pressedKeys.has('KeyE')) {
          kRoll += rotSpeed;
        }
        if (kYaw !== 0 || kPitch !== 0 || kRoll !== 0) {
          this.targetPlanetQuat = null;
          this.angularVelocity.set(0, 0);
          if (this.interactionMode === 'orbit') {
            this.orbitCameraBy(-kYaw * 0.85, kPitch * 0.85);
          } else {
            this.applyPlanetSpin(kYaw, kPitch, kRoll);
          }
        }
      }

      // Smooth slerp to snapped orientation / reset pose
      if (this.targetPlanetQuat) {
        const alpha = 1.0 - Math.exp(-dt * 8.0);
        this.planetRoot.quaternion.slerp(this.targetPlanetQuat, alpha).normalize();
        if (this.planetRoot.quaternion.angleTo(this.targetPlanetQuat) < 0.001) {
          this.planetRoot.quaternion.copy(this.targetPlanetQuat);
          this.targetPlanetQuat = null;
        }
      } else if (!this.isPointerDown) {
        // Planet rotational inertia when not actively dragging
        if (this.angularVelocity.lengthSq() > 1e-7) {
          this.applyPlanetSpin(this.angularVelocity.x, this.angularVelocity.y);
          this.angularVelocity.multiplyScalar(0.94); // Gentle inertia damping
        } else if (this.autoRotate) {
          // Gentle continuous 3D turntable rotation
          this.applyPlanetSpin(dt * EARTH_SPIN_RATE, 0, 0);
        }
      }
    }

    this.syncRotationState();

    // 3. Orbit True-Scale Moon around Earth's axis (r = 45.252) & animate Sun shader
    this.solarSunShaderMat.uniforms.uTime.value = elapsed;
    this.solarSunGroup.rotation.y = elapsed * 0.025;

    if (!(this.timeMode === 'auto' && this.realSky && !this.tourActive)) {
      this.moonOrbitAngle += dt * MOON_ORBIT_RATE;
    }
    this.moonOrbitGroup.rotation.y = this.moonOrbitAngle;
    this.moonOrbitGroup.updateMatrixWorld(true);
    const moonBody = this.moonGroup.getObjectByName('moonBody');
    if (moonBody) {
      // Tidally locked: the body turns with its orbit group, so it needs no spin of its own.
      moonBody.rotation.y = 0;
    }

    const moonWorldPos = new THREE.Vector3();
    this.moonGroup.getWorldPosition(moonWorldPos);
    if (this.celestialFocus === 'moon') {
      const moonDelta = moonWorldPos.clone().sub(this.prevMoonWorldPos);
      this.camTargetLook.add(moonDelta);
      this.camTargetPos.add(moonDelta);
      this.camCurrentLook.add(moonDelta);
      this.camCurrentPos.add(moonDelta);
    }
    this.prevMoonWorldPos.copy(moonWorldPos);

    // 4. Smooth Camera Interpolation
    const camLerp = 1.0 - Math.exp(-dt * 5.8);
    this.camCurrentPos.lerp(this.camTargetPos, camLerp);
    this.camCurrentLook.lerp(this.camTargetLook, camLerp);
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);

    // Earth's 1 AU orbit line shows only from far away (solar-system and Sun views).
    if (this.earthOrbitLineMat) {
      const camToEarth = this.camera.position.distanceTo(EARTH_ORIGIN);
      this.earthOrbitLineMat.opacity = 0.45 * THREE.MathUtils.smoothstep(camToEarth, 400, 2500);
    }
    if (this.moonOrbitLineMat) {
      const camToMoon = this.camera.position.distanceTo(moonWorldPos);
      // Game9K: also hidden right next to the Earth, where the orbit only shows as a stray line.
      const camToEarthM = this.camera.position.distanceTo(EARTH_ORIGIN);
      this.moonOrbitLineMat.opacity =
        0.4 * THREE.MathUtils.smoothstep(camToMoon, 2, 10) * THREE.MathUtils.smoothstep(camToEarthM, 8, 24);
    }

    // 5. Compute Day / Blue Twilight / Night factors from timeOfDay (0..1)
    const t = this.timeOfDay;
    let dayFactor = 0;
    let twilightFactor = 0;
    let nightFactor = 0;

    if (t < 0.38) {
      dayFactor = 1.0;
    } else if (t < 0.54) {
      const p = (t - 0.38) / 0.16;
      dayFactor = 1.0 - p;
      twilightFactor = p;
    } else if (t < 0.68) {
      const p = (t - 0.54) / 0.14;
      twilightFactor = 1.0 - p;
      nightFactor = p;
    } else if (t < 0.88) {
      nightFactor = 1.0;
    } else {
      const p = (t - 0.88) / 0.12;
      nightFactor = 1.0 - p;
      dayFactor = p;
    }

    // 6. Position Sun shadow light from true Sun direction (-1, 0, 0) & Moon light from orbiting Moon
    const sunElev = THREE.MathUtils.lerp(0.82, 0.28, twilightFactor);
    this.sunLight.position.set(-2.2, sunElev, 0.65);

    const moonDirFromEarth = moonWorldPos
      .clone()
      .sub(EARTH_ORIGIN)
      .normalize();
    this.moonLight.position.copy(moonDirFromEarth).multiplyScalar(2.8);

    // Update lighting intensities for Day, Blue Twilight, and Night (preserving classic cozy look)
    this.sunLight.intensity = 1.95 * dayFactor + 0.78 * twilightFactor;
    this.sunLight.color.setRGB(
      1.0,
      THREE.MathUtils.lerp(0.95, 0.68, twilightFactor),
      THREE.MathUtils.lerp(0.78, 0.45, twilightFactor),
    );

    // Moon illuminates silver edges on Earth terrain at night from its true orbital direction
    this.moonLight.intensity = 1.35 * nightFactor + 0.45 * twilightFactor;

    // Cosmic key & ambient lights preserve bright Day, golden Twilight, and starry Night readability
    this.roomWindowLight.intensity =
      1.35 * dayFactor + 0.65 * twilightFactor + 0.18 * nightFactor;
    this.roomAmbientLight.intensity =
      0.55 * dayFactor + 0.38 * twilightFactor + 0.22 * nightFactor;
    this.roomHemiLight.intensity =
      0.52 * dayFactor + 0.44 * twilightFactor + 0.28 * nightFactor;
    if (this.earthAtmoMat) {
      this.earthAtmoMat.opacity =
        0.14 * dayFactor + 0.18 * twilightFactor + 0.12 * nightFactor;
    }

    this.roomEnv.updateTimeOfDay(
      dayFactor,
      twilightFactor,
      nightFactor,
      elapsed,
      this.camera.position,
    );
    this.terrain.update(elapsed, dt, nightFactor);

    // 6. Update Placed Objects (Bounce, Windmill, Windows, Lighthouse, Campfire, Watchtower Flag, Butterflies)
    const warmGlowFactor = Math.min(1.0, twilightFactor * 0.85 + nightFactor * 1.0);

    for (const obj of this.placedObjects) {
      if (Math.abs(obj.growth - obj.targetGrowth) > 0.001) {
        obj.growth = THREE.MathUtils.lerp(obj.growth, obj.targetGrowth, dt * 3.5);
      }

      let bounceScale = 1.0;
      if (obj.bounceActive) {
        obj.bounceTime += dt;
        if (obj.bounceTime < 0.65) {
          const p = obj.bounceTime / 0.65;
          bounceScale =
            1.0 - Math.exp(-p * 6.0) * Math.cos(p * Math.PI * 3.5) * 0.65;
        } else {
          obj.bounceActive = false;
        }
      }
      obj.mesh.scale.setScalar(obj.growth * bounceScale);

      if (obj.windmillRotor) {
        obj.windmillRotor.rotation.z -= dt * 1.15;
      }

      if (obj.windowMaterials) {
        const emIntensity = 0.15 + warmGlowFactor * 2.1;
        for (const wm of obj.windowMaterials) {
          wm.emissiveIntensity = emIntensity;
        }
      }

      if (obj.lighthouseBeamPivot && obj.lighthouseConeMats && obj.lighthousePointLight) {
        if (this.tourActive && this.tourElapsed >= 27.0) {
          // Smoothly align the lighthouse beam perpendicular to the camera's view ray and tower axis
          // so the searchlight is strictly 90° perpendicular to the lighthouse in both 3D and 2D screen space at 0:29
          obj.mesh.updateMatrixWorld(true);
          const worldQuat = new THREE.Quaternion();
          obj.mesh.getWorldQuaternion(worldQuat);
          const lanternWorldPos = new THREE.Vector3(0, 0.14, 0).applyMatrix4(
            obj.mesh.matrixWorld,
          );
          const viewDir = lanternWorldPos
            .clone()
            .sub(this.camera.position)
            .normalize();
          const towerUpWorld = new THREE.Vector3(0, 1, 0)
            .applyQuaternion(worldQuat)
            .normalize();
          const perpWorld = new THREE.Vector3()
            .crossVectors(towerUpWorld, viewDir)
            .normalize();
          const perpLocal = perpWorld
            .clone()
            .applyQuaternion(worldQuat.clone().invert());
          const targetRotY = Math.atan2(perpLocal.x, perpLocal.z);

          const angleDiff =
            (((targetRotY - obj.lighthouseBeamPivot.rotation.y) % Math.PI) +
              Math.PI * 1.5) %
              Math.PI -
            Math.PI * 0.5;
          obj.lighthouseBeamPivot.rotation.y +=
            angleDiff * Math.min(1.0, dt * 6.5);
        } else {
          obj.lighthouseBeamPivot.rotation.y += dt * 1.25;
        }
        const beamOpacity = warmGlowFactor * 0.42;
        for (const cm of obj.lighthouseConeMats) {
          cm.opacity = beamOpacity;
        }
        obj.lighthousePointLight.intensity = warmGlowFactor * 0.85;
      }

      // Campfire crackling flames, rising ember particles & warm orange glow
      if (obj.campfireFlameGroup && obj.campfireEmbers && obj.campfireLight) {
        const flicker = 1.0 + Math.sin(elapsed * 18.0 + obj.yaw) * 0.16;
        obj.campfireFlameGroup.scale.set(
          1.0 + Math.cos(elapsed * 14.0) * 0.1,
          flicker,
          1.0 + Math.sin(elapsed * 16.0) * 0.1,
        );
        obj.campfireLight.intensity = (0.38 + warmGlowFactor * 0.95) * flicker;

        const emberPos = obj.campfireEmbers.geometry.attributes.position;
        for (let i = 0; i < emberPos.count; i++) {
          let y = emberPos.getY(i) + dt * 0.032;
          if (y > 0.058) y = 0.01;
          const x = Math.sin(elapsed * 5.0 + i * 2.1) * 0.006;
          const z = Math.cos(elapsed * 4.5 + i * 1.7) * 0.006;
          emberPos.setXYZ(i, x, y, z);
        }
        emberPos.needsUpdate = true;
      }

      // Stone Watchtower waving pennant flag
      if (obj.watchtowerFlag) {
        obj.watchtowerFlag.rotation.y =
          Math.sin(elapsed * 5.2 + obj.yaw) * 0.24;
      }

      // Beehive fluttering butterflies & golden bees
      if (obj.butterflySwarm) {
        obj.butterflySwarm.rotation.y = elapsed * 1.4;
        obj.butterflySwarm.children.forEach((bPivot, idx) => {
          bPivot.position.y =
            0.008 + Math.sin(elapsed * 4.2 + idx * 1.6) * 0.008;
          const flap = Math.sin(elapsed * 22.0 + idx) * 0.55;
          if (bPivot.children[0]) bPivot.children[0].rotation.y = 0.4 + flap;
          if (bPivot.children[1]) bPivot.children[1].rotation.y = -0.4 - flap;
        });
      }
    }

    // 7. Update Villagers traveling between homes, stone well, bridges & campfires
    //    with look-ahead tangent steering around buildings/fences & hard non-penetration physics
    const bridgesAndDocks = this.placedObjects.filter(
      (o) => o.type === 'bridge' || o.type === 'dock',
    );
    const villagerRadius = 0.012;

    for (const v of this.villagers) {
      if (this.shootingStarGazeTimer > 0) {
        // Stop, look up at the sky, and wave excitedly while watching the shooting star!
        v.bodyMesh.position.y = Math.abs(Math.sin(elapsed * 10.0)) * 0.0025;
        v.headGroup.rotation.x = THREE.MathUtils.lerp(
          v.headGroup.rotation.x,
          -0.42,
          dt * 6.0,
        );
        v.leftLeg.rotation.x = 0;
        v.rightLeg.rotation.x = 0;
        v.leftArm.rotation.x = 0;
        v.rightArm.rotation.x = -2.4 + Math.sin(elapsed * 14.0) * 0.35;
        continue;
      }

      if (v.pauseTimer > 0) {
        v.pauseTimer -= dt;
        v.bodyMesh.position.y = 0;
        v.leftLeg.rotation.x = THREE.MathUtils.lerp(v.leftLeg.rotation.x, 0, dt * 8);
        v.rightLeg.rotation.x = THREE.MathUtils.lerp(v.rightLeg.rotation.x, 0, dt * 8);
        v.leftArm.rotation.x = THREE.MathUtils.lerp(v.leftArm.rotation.x, 0, dt * 8);
        v.rightArm.rotation.x = THREE.MathUtils.lerp(v.rightArm.rotation.x, 0, dt * 8);
        v.headGroup.rotation.x = THREE.MathUtils.lerp(v.headGroup.rotation.x, 0, dt * 6);
        v.headGroup.rotation.y = Math.sin(elapsed * 2.2 + v.walkPhase) * 0.25;
        continue;
      }

      const distToTarget = v.dir.distanceTo(v.targetDir);
      if (distToTarget < 0.026) {
        v.headingToWell = !v.headingToWell;
        v.targetDir = this.pickNextVillagerTarget(v.headingToWell, v.dir);
        v.pauseTimer = 0.9 + Math.random() * 1.4;
        v.stuckTimer = 0;
        continue;
      }

      const prevDir = v.dir.clone();
      const surfBefore = this.terrain.getSurfacePointAndNormal(v.dir);

      // Desired tangent direction toward target on local surface plane
      const desiredTangent = v.targetDir
        .clone()
        .sub(v.dir)
        .projectOnPlane(surfBefore.normal)
        .normalize();

      // Compute smooth look-ahead obstacle avoidance steering vector around buildings, trees & fences
      const steerVec = desiredTangent.clone();
      const signHint = v.steerSign || 1;

      for (const obj of this.placedObjects) {
        if (obj.type === 'fence') {
          const { segA, segB, railAxis } = this.getFenceSegmentOnSphere(obj);
          const closest = this.closestPointOnSphereSegment(v.dir, segA, segB);
          const dFence = v.dir.distanceTo(closest);
          const minClear = 0.015 + villagerRadius;
          const avoidDist = minClear + 0.036;
          if (dFence < avoidDist && dFence > 1e-6) {
            const awayNormal = v.dir
              .clone()
              .sub(closest)
              .projectOnPlane(surfBefore.normal)
              .normalize();
            const alongRail =
              railAxis.dot(desiredTangent) >= 0
                ? railAxis.clone()
                : railAxis.clone().negate();
            const weight = Math.pow(
              1.0 - Math.max(0, dFence - minClear) / (avoidDist - minClear),
              1.35,
            );
            steerVec.addScaledVector(alongRail, weight * 1.65);
            steerVec.addScaledVector(awayNormal, weight * 1.25);
          }
          continue;
        }

        if (obj.type === 'rainbow') {
          const [footA, footB] = this.getRainbowFootDirs(obj.dir, obj.yaw);
          for (const footDir of [footA, footB]) {
            const dFoot = v.dir.distanceTo(footDir);
            const minClear = 0.026 + villagerRadius;
            const avoidDist = minClear + 0.042;
            if (dFoot < avoidDist && dFoot > 1e-6) {
              const away = v.dir
                .clone()
                .sub(footDir)
                .projectOnPlane(surfBefore.normal)
                .normalize();
              const weight = Math.pow(
                1.0 - Math.max(0, dFoot - minClear) / (avoidDist - minClear),
                1.35,
              );
              steerVec.addScaledVector(away, weight * 1.5);
            }
          }
          continue;
        }

        const obsR = this.getObjectCollisionRadius(obj.type);
        if (obsR <= 0) continue;

        const dObs = v.dir.distanceTo(obj.dir);
        const minClear = obsR + villagerRadius;
        const avoidDist = minClear + 0.048;

        if (dObs < avoidDist && dObs > 1e-6) {
          const toObs = obj.dir
            .clone()
            .sub(v.dir)
            .projectOnPlane(surfBefore.normal);
          const toObsNorm = toObs.clone().normalize();
          const approaching = toObsNorm.dot(desiredTangent);

          // Steer around the building if it lies in our forward hemisphere or we are very close
          if (approaching > -0.15 || dObs < minClear + 0.014) {
            const tangentLeft = new THREE.Vector3()
              .crossVectors(surfBefore.normal, toObsNorm)
              .normalize();
            const dotLeft = tangentLeft.dot(desiredTangent);
            const chosenTangent =
              Math.abs(dotLeft) > 0.08
                ? dotLeft >= 0
                  ? tangentLeft
                  : tangentLeft.clone().negate()
                : tangentLeft.clone().multiplyScalar(signHint);
            const awayRadial = toObsNorm.clone().negate();

            const weight = Math.pow(
              1.0 - Math.max(0, dObs - minClear) / (avoidDist - minClear),
              1.35,
            );
            steerVec.addScaledVector(chosenTangent, weight * 1.85);
            steerVec.addScaledVector(awayRadial, weight * 1.15);
          }
        }
      }

      // Also steer around the fenced sheep pasture corral
      const dPasture = v.dir.distanceTo(this.pastureCenter);
      const pastureClear = this.pastureRadius + villagerRadius + 0.008;
      const pastureAvoid = pastureClear + 0.044;
      if (dPasture < pastureAvoid && dPasture > 1e-6) {
        const toPasture = this.pastureCenter
          .clone()
          .sub(v.dir)
          .projectOnPlane(surfBefore.normal)
          .normalize();
        if (toPasture.dot(desiredTangent) > -0.1 || dPasture < pastureClear + 0.01) {
          const tangentLeft = new THREE.Vector3()
            .crossVectors(surfBefore.normal, toPasture)
            .normalize();
          const chosenTangent =
            tangentLeft.dot(desiredTangent) >= 0
              ? tangentLeft
              : tangentLeft.clone().negate();
          const weight = Math.pow(
            1.0 - Math.max(0, dPasture - pastureClear) / (pastureAvoid - pastureClear),
            1.35,
          );
          steerVec.addScaledVector(chosenTangent, weight * 1.85);
          steerVec.addScaledVector(toPasture.clone().negate(), weight * 1.25);
        }
      }

      // Personal-space steering around other villagers
      for (const other of this.villagers) {
        if (other === v) continue;
        const dOther = v.dir.distanceTo(other.dir);
        if (dOther < 0.028 && dOther > 1e-6) {
          const away = v.dir
            .clone()
            .sub(other.dir)
            .projectOnPlane(surfBefore.normal)
            .normalize();
          steerVec.addScaledVector(away, ((0.028 - dOther) / 0.028) * 0.9);
        }
      }

      steerVec.projectOnPlane(surfBefore.normal).normalize();
      if (steerVec.lengthSq() < 1e-6) {
        steerVec.copy(desiredTangent);
      }

      // Advance along steered tangent vector
      v.dir.addScaledVector(steerVec, v.speed * dt).normalize();

      // Enforce hard non-penetration constraints against all buildings, fences, water & cliffs
      this.resolveVillagerCollisions(v, bridgesAndDocks, prevDir);

      // Watchdog: if blocked from making progress for too long, choose a new clear target
      const actualStep = v.dir.distanceTo(prevDir);
      if (actualStep < v.speed * dt * 0.18) {
        v.stuckTimer = (v.stuckTimer || 0) + dt;
        if (v.stuckTimer > 1.1) {
          v.steerSign = -(v.steerSign || 1);
          v.headingToWell = !v.headingToWell;
          v.targetDir = this.pickNextVillagerTarget(v.headingToWell, v.dir);
          v.stuckTimer = 0;
        }
      } else {
        v.stuckTimer = Math.max(0, (v.stuckTimer || 0) - dt * 0.5);
      }

      const surf = this.terrain.getSurfacePointAndNormal(v.dir);
      const bridgeObj = bridgesAndDocks.find(
        (b) => b.dir.distanceTo(v.dir) < 0.056,
      );

      v.walkPhase += dt * 13.5;
      const stride = Math.sin(v.walkPhase);
      const hop = Math.abs(stride) * 0.0032;

      // Swing articulated legs & arms in opposition
      v.leftLeg.rotation.x = stride * 0.58;
      v.rightLeg.rotation.x = -stride * 0.58;
      v.leftArm.rotation.x = -stride * 0.46;
      v.rightArm.rotation.x = stride * 0.46;
      v.headGroup.rotation.x = Math.abs(stride) * 0.08;
      v.headGroup.rotation.y = 0;

      let basePt = surf.point;
      if (bridgeObj) {
        const dRatio = THREE.MathUtils.clamp(
          v.dir.distanceTo(bridgeObj.dir) / 0.048,
          0,
          1,
        );
        const deckHeight =
          bridgeObj.type === 'bridge'
            ? 0.015 + (1.0 - dRatio * dRatio) * 0.017
            : 0.019;
        basePt = v.dir
          .clone()
          .multiplyScalar(Math.max(surf.radius, this.terrain.seaLevel + deckHeight));
      }
      v.mesh.position.copy(basePt).addScaledVector(surf.normal, hop);

      const actualMoveTangent = v.dir
        .clone()
        .sub(prevDir)
        .projectOnPlane(surf.normal);
      const faceTangent =
        actualMoveTangent.lengthSq() > 1e-7
          ? actualMoveTangent.normalize()
          : steerVec;

      if (faceTangent.lengthSq() > 1e-5) {
        const alignQuat = new THREE.Quaternion().setFromUnitVectors(
          UP_VEC,
          surf.normal,
        );
        const invAlign = alignQuat.clone().invert();
        const localTangent = faceTangent.clone().applyQuaternion(invAlign);
        const targetYaw = Math.atan2(localTangent.x, localTangent.z);
        // Smooth angular turn so villagers don't snap-spin around corners
        let diff = targetYaw - v.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        v.yaw += diff * Math.min(1.0, dt * 10.0);
        const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_VEC, v.yaw);
        v.mesh.quaternion.copy(alignQuat).multiply(yawQuat);
      }
    }

    // 8. Update White Sheep grazing inside the fenced pasture & respecting all fences/structures
    const pRight = new THREE.Vector3()
      .crossVectors(UP_VEC, this.pastureCenter)
      .normalize();
    const pUp = new THREE.Vector3()
      .crossVectors(this.pastureCenter, pRight)
      .normalize();

    for (const s of this.sheepList) {
      s.grazeTimer -= dt;
      if (s.grazeTimer <= 0) {
        s.isGrazing = !s.isGrazing;
        s.grazeTimer = s.isGrazing
          ? 2.0 + Math.random() * 2.5
          : 2.2 + Math.random() * 2.0;
        if (!s.isGrazing) {
          if (s.inPasture) {
            // Pick a random grazing spot strictly inside the fenced sheep pasture corral
            const maxR = this.pastureRadius - 0.025;
            for (let attempt = 0; attempt < 12; attempt++) {
              const angle = Math.random() * Math.PI * 2;
              const r = (0.15 + Math.random() * 0.85) * maxR;
              const candidate = this.pastureCenter
                .clone()
                .addScaledVector(pRight, Math.cos(angle) * r)
                .addScaledVector(pUp, Math.sin(angle) * r)
                .normalize();
              if (this.isPositionClearOfObstacles(candidate, 0.012, true)) {
                s.targetDir.copy(candidate);
                break;
              }
            }
          } else {
            // Free-range sheep placed outside the pasture corral
            for (let attempt = 0; attempt < 12; attempt++) {
              const offset = new THREE.Vector3(
                (Math.random() - 0.5) * 0.14,
                (Math.random() - 0.5) * 0.14,
                (Math.random() - 0.5) * 0.14,
              );
              const candidate = s.dir.clone().add(offset).normalize();
              if (this.isPositionClearOfObstacles(candidate, 0.014, false)) {
                s.targetDir.copy(candidate);
                break;
              }
            }
          }
        }
      }

      // Cute wagging woolly tail
      s.tailMesh.rotation.y = Math.sin(elapsed * 8.5 + s.walkPhase) * 0.32;

      if (s.isGrazing) {
        s.headGroup.rotation.x =
          0.48 + Math.sin(elapsed * 7.0 + s.walkPhase) * 0.14;
        for (const leg of s.legs) {
          leg.rotation.x = THREE.MathUtils.lerp(leg.rotation.x, 0, dt * 8);
        }
      } else {
        s.headGroup.rotation.x = THREE.MathUtils.lerp(
          s.headGroup.rotation.x,
          0.0,
          dt * 6.0,
        );
        const dist = s.dir.distanceTo(s.targetDir);
        if (dist > 0.008) {
          const prevSheepDir = s.dir.clone();
          s.dir
            .lerp(s.targetDir, (s.speed * dt) / Math.max(dist, 0.01))
            .normalize();

          // Enforce fence rail collision, pasture containment, building collision & flock separation
          const hitBoundary = this.resolveSheepCollisions(s, prevSheepDir);
          if (hitBoundary) {
            // Pick a fresh grazing point away from the fence/obstacle
            s.targetDir.copy(
              s.inPasture ? this.pastureCenter : prevSheepDir,
            );
          }

          s.walkPhase += dt * 12.0;
          const stride = Math.sin(s.walkPhase);
          const hop = Math.abs(stride) * 0.0025;

          // Quadruped diagonal trot leg swing
          if (s.legs.length === 4) {
            s.legs[0].rotation.x = stride * 0.45;
            s.legs[1].rotation.x = -stride * 0.45;
            s.legs[2].rotation.x = -stride * 0.45;
            s.legs[3].rotation.x = stride * 0.45;
          }

          const surf = this.terrain.getSurfacePointAndNormal(s.dir);
          s.mesh.position.copy(surf.point).addScaledVector(surf.normal, hop);

          const moveTangent = s.targetDir
            .clone()
            .sub(s.dir)
            .projectOnPlane(surf.normal)
            .normalize();
          const alignQuat = new THREE.Quaternion().setFromUnitVectors(
            UP_VEC,
            surf.normal,
          );
          if (moveTangent.lengthSq() > 1e-5) {
            const invAlign = alignQuat.clone().invert();
            const localTangent = moveTangent.clone().applyQuaternion(invAlign);
            const targetYaw = Math.atan2(localTangent.x, localTangent.z);
            let diff = targetYaw - s.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            s.yaw += diff * Math.min(1.0, dt * 8.0);
          }
          const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_VEC, s.yaw);
          s.mesh.quaternion.copy(alignQuat).multiply(yawQuat);
        } else {
          s.isGrazing = true;
          s.grazeTimer = 1.8 + Math.random() * 2.2;
        }
      }
    }

    // 9. Update Sailboats bobbing & sailing across turquoise seas (avoiding docks, bridges & shorelines)
    for (const b of this.sailboats) {
      b.lanternMat.emissiveIntensity = 0.2 + warmGlowFactor * 2.3;

      const dist = b.dir.distanceTo(b.targetDir);
      if (dist < 0.03) {
        b.targetDir = this.pickRandomWaterTarget(b.dir);
      } else {
        const nextDir = b.dir
          .clone()
          .lerp(b.targetDir, (b.speed * dt) / Math.max(dist, 0.01))
          .normalize();
        const surf = this.terrain.getSurfacePointAndNormal(nextDir);
        const hitsPier = bridgesAndDocks.some(
          (pier) => pier.dir.distanceTo(nextDir) < 0.052,
        );
        const hitsOtherBoat = this.sailboats.some(
          (other) => other !== b && other.dir.distanceTo(nextDir) < 0.048,
        );

        if (surf.isWater && !hitsPier && !hitsOtherBoat) {
          const tangent = b.targetDir
            .clone()
            .sub(b.dir)
            .projectOnPlane(nextDir)
            .normalize();
          if (tangent.lengthSq() > 1e-5) {
            b.yaw = Math.atan2(tangent.x, tangent.z);
          }
          b.dir.copy(nextDir);
        } else {
          b.targetDir = this.pickRandomWaterTarget(b.dir);
        }
      }

      const bobOffset = Math.sin(elapsed * 2.6 + b.bobPhase) * 0.0022;
      this.orientObjectOnSurface(b.mesh, b.dir, b.yaw, bobOffset, true);
      b.hullGroup.rotation.z = Math.sin(elapsed * 2.1 + b.bobPhase) * 0.085;
      b.hullGroup.rotation.x = Math.cos(elapsed * 1.8 + b.bobPhase) * 0.05;
    }

    // 10. Update Paddling Swans & Ducks with expanding water ripple rings (avoiding docks & boats)
    for (const d of this.ducks) {
      const dist = d.dir.distanceTo(d.targetDir);
      if (dist < 0.025) {
        d.targetDir = this.pickRandomWaterTarget(d.dir);
      } else {
        const nextDir = d.dir
          .clone()
          .lerp(d.targetDir, (d.speed * dt) / Math.max(dist, 0.01))
          .normalize();
        const surf = this.terrain.getSurfacePointAndNormal(nextDir);
        const hitsPier = bridgesAndDocks.some(
          (pier) => pier.dir.distanceTo(nextDir) < 0.044,
        );
        const hitsBoat = this.sailboats.some(
          (boat) => boat.dir.distanceTo(nextDir) < 0.045,
        );

        if (surf.isWater && !hitsPier && !hitsBoat) {
          const tangent = d.targetDir
            .clone()
            .sub(d.dir)
            .projectOnPlane(nextDir)
            .normalize();
          if (tangent.lengthSq() > 1e-5) {
            d.yaw = Math.atan2(tangent.x, tangent.z);
          }
          d.dir.copy(nextDir);
        } else {
          d.targetDir = this.pickRandomWaterTarget(d.dir);
        }
      }

      const bobOffset = Math.sin(elapsed * 3.4 + d.bobPhase) * 0.0012;
      this.orientObjectOnSurface(d.mesh, d.dir, d.yaw, bobOffset, true);

      d.rippleRings.forEach((ring, idx) => {
        const rippleCycle = (elapsed * 0.85 + idx * 0.5 + d.bobPhase) % 1.0;
        const scale = 0.8 + rippleCycle * 1.45;
        ring.scale.setScalar(scale);
        (ring.material as THREE.MeshBasicMaterial).opacity =
          (1.0 - rippleCycle) * 0.45;
      });
    }

    // 11. Update Hot Air Balloons floating in the upper atmosphere
    for (const bal of this.balloons) {
      const qStep = new THREE.Quaternion().setFromAxisAngle(
        bal.orbitAxis,
        bal.orbitSpeed * dt,
      );
      bal.currentDir.applyQuaternion(qStep).normalize();
      const alt =
        bal.baseAltitude + Math.sin(elapsed * 1.2 + bal.phase) * 0.018;
      bal.mesh.position.copy(bal.currentDir).multiplyScalar(alt);
      bal.mesh.quaternion.setFromUnitVectors(UP_VEC, bal.currentDir);

      // Periodic golden burner flame puff
      const burnerPulse =
        Math.max(0, Math.sin(elapsed * 2.4 + bal.phase * 2.0)) * 1.8;
      bal.burnerMat.emissiveIntensity = 0.7 + burnerPulse + warmGlowFactor * 1.1;
    }

    // 12. Update Puffy Rain Clouds & Frosty Snow Clouds
    for (const c of this.clouds) {
      const qStep = new THREE.Quaternion().setFromAxisAngle(
        c.orbitAxis,
        c.orbitSpeed * dt,
      );
      c.currentDir.applyQuaternion(qStep).normalize();
      c.mesh.position.copy(c.currentDir).multiplyScalar(c.altitude);
      c.mesh.quaternion.setFromUnitVectors(UP_VEC, c.currentDir);

      c.rainTimer -= dt;
      if (c.rainTimer <= 0) {
        c.isRaining = !c.isRaining;
        c.rainTimer = c.isRaining
          ? 5.2 + Math.random() * 2.5
          : 6.5 + Math.random() * 4.5;
      }

      if (c.isSnow && c.snowPoints && c.snowMat) {
        const targetSnowOpacity = c.isRaining ? 0.88 : 0.0;
        c.snowMat.opacity = THREE.MathUtils.lerp(
          c.snowMat.opacity,
          targetSnowOpacity,
          dt * 4.0,
        );
        if (c.isRaining) {
          c.snowPoints.position.y = -((elapsed * 0.14) % 0.06);
          c.snowPoints.rotation.y = elapsed * 0.8;
          this.terrain.applySnowAtDirection(c.currentDir, dt);
        }
      } else {
        const targetRainOpacity = c.isRaining ? 0.65 : 0.0;
        c.rainMat.opacity = THREE.MathUtils.lerp(
          c.rainMat.opacity,
          targetRainOpacity,
          dt * 4.0,
        );

        if (c.isRaining) {
          c.rainLines.position.y = -((elapsed * 0.38) % 0.06);
          this.terrain.applyRainAtDirection(c.currentDir, dt);

          for (const obj of this.placedObjects) {
            if (obj.type === 'oak' || obj.type === 'pine' || obj.type === 'palm') {
              if (obj.dir.distanceTo(c.currentDir) < 0.28 && obj.targetGrowth < 1.38) {
                obj.targetGrowth = Math.min(1.38, obj.targetGrowth + dt * 0.09);
              }
            }
          }
        }
      }
    }

    // 13. Update Shooting Stars streaking across the upper orb sky
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      st.age += dt;
      if (st.age >= st.maxAge) {
        this.atmosphereGroup.remove(st.mesh);
        this.shootingStars.splice(i, 1);
        continue;
      }

      const prevPos = st.currentDir.clone().multiplyScalar(st.altitude);
      const qStep = new THREE.Quaternion().setFromAxisAngle(
        st.orbitAxis,
        st.speed * dt,
      );
      st.currentDir.applyQuaternion(qStep).normalize();
      const nextPos = st.currentDir.clone().multiplyScalar(st.altitude);

      st.mesh.position.copy(nextPos);
      const velDir = nextPos.clone().sub(prevPos).normalize();
      if (velDir.lengthSq() > 1e-5) {
        const targetLook = nextPos.clone().add(velDir);
        st.mesh.lookAt(targetLook);
      }

      const fade = 1.0 - Math.pow(st.age / st.maxAge, 2.0);
      st.mesh.scale.setScalar(Math.max(0.01, fade));

      st.sparkleTimer += dt;
      if (st.sparkleTimer > 0.09) {
        st.sparkleTimer = 0;
        this.emitSparklesAtDir(st.currentDir, '#fff4b8', st.altitude);
      }
    }

    // 14. Update Drifting Fireflies inside the glass orb in Night / Twilight mode
    const fireflyAlpha = Math.max(0, nightFactor * 0.92 + twilightFactor * 0.35);
    this.firefliesMat.opacity = fireflyAlpha;
    if (fireflyAlpha > 0.01) {
      const posAttr = this.firefliesPoints.geometry.attributes.position;
      for (let i = 0; i < this.firefliesBasePositions.length; i++) {
        const base = this.firefliesBasePositions[i];
        const x = base.x + Math.sin(elapsed * 1.1 + i * 1.7) * 0.055;
        const y = base.y + Math.cos(elapsed * 0.9 + i * 2.3) * 0.055;
        const z = base.z + Math.sin(elapsed * 1.3 + i * 0.9) * 0.055;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }

    // 14b. Animate Theme Rings & Atmosphere Particles (Snow, Petals, Leaves, Embers, Stars)
    if (this.activeRingStyle === 'gold' || this.activeRingStyle === 'zodiac') {
      this.themeRingPivot.rotation.z += dt * 0.14;
    }
    if (this.activeParticleType !== 'none' && this.themeParticlesPoints.visible) {
      const posAttr = this.themeParticlesPoints.geometry.attributes.position;
      for (let i = 0; i < this.themeParticleMeta.length; i++) {
        const meta = this.themeParticleMeta[i];
        const base = meta.basePos;
        if (
          this.activeParticleType === 'snow' ||
          this.activeParticleType === 'petals' ||
          this.activeParticleType === 'leaves'
        ) {
          const sway =
            this.activeParticleType === 'snow' ? 0.06 : 0.11;
          const fall = ((elapsed * 0.18 * meta.speed + meta.phase) % 1.0) * 1.2 - 0.6;
          const x = base.x + Math.sin(elapsed * 1.3 + meta.phase) * sway;
          const y = THREE.MathUtils.clamp(base.y * 0.65 - fall, -1.22, 1.22);
          const z = base.z + Math.cos(elapsed * 1.1 + meta.phase) * sway;
          posAttr.setXYZ(i, x, y, z);
        } else if (this.activeParticleType === 'embers') {
          const rise = ((elapsed * 0.25 * meta.speed + meta.phase) % 1.0) * 1.1 - 0.55;
          const x = base.x + Math.sin(elapsed * 2.1 + meta.phase) * 0.08;
          const y = THREE.MathUtils.clamp(base.y * 0.55 + rise, -1.22, 1.22);
          const z = base.z + Math.cos(elapsed * 1.8 + meta.phase) * 0.08;
          posAttr.setXYZ(i, x, y, z);
        } else {
          // 'gold' or 'stars': gentle orbital twinkle
          const angle = elapsed * 0.18 * meta.speed;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          const x = base.x * cosA - base.z * sinA;
          const y = base.y + Math.sin(elapsed * 1.4 + meta.phase) * 0.04;
          const z = base.x * sinA + base.z * cosA;
          posAttr.setXYZ(i, x, y, z);
        }
      }
      posAttr.needsUpdate = true;
    }

    // 14c. Animate Custom X,Y,Z Space Planets (axial spin, moonlets, optional orbit around origin)
    for (const sp of this.spacePlanets) {
      sp.bodyGroup.rotation.y += dt * sp.state.spinSpeed;
      sp.moonPivot.rotation.y += dt * 0.9;
      sp.ringGroup.rotation.z += dt * 0.1;
      if (sp.selectionRing.visible) {
        sp.selectionRing.scale.setScalar(1.0 + Math.sin(elapsed * 4.0) * 0.03);
      }
      if (sp.state.orbitOrigin && sp.orbitRadiusXZ > 0.25) {
        const prevX = sp.rootGroup.position.x;
        const prevZ = sp.rootGroup.position.z;
        const angularSpeed = (0.35 / Math.max(1.8, sp.orbitRadiusXZ)) * dt;
        sp.orbitAngle += angularSpeed;
        const nx = Math.cos(sp.orbitAngle) * sp.orbitRadiusXZ;
        const nz = Math.sin(sp.orbitAngle) * sp.orbitRadiusXZ;
        sp.rootGroup.position.x = nx;
        sp.rootGroup.position.z = nz;
        sp.state.x = Number(nx.toFixed(2));
        sp.state.z = Number(nz.toFixed(2));
        if (this.focusedPlanetId === sp.state.id && !this.isDraggingOrbit) {
          const dx = nx - prevX;
          const dz = nz - prevZ;
          this.camTargetLook.x += dx;
          this.camTargetLook.z += dz;
          this.camTargetPos.x += dx;
          this.camTargetPos.z += dz;
        }
      }
    }

    // 14d. Animate Multiplayer Cozy Snow Plow Characters & Snow Drift Nodes
    this.updateMultiplayerSnowPlows(dt, elapsed, nightFactor, twilightFactor);

    // 15. Update Sparkle Bursts
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const b = this.sparkles[i];
      b.age += dt;
      if (b.age >= b.maxAge) {
        this.effectsGroup.remove(b.points);
        b.points.geometry.dispose();
        (b.points.material as THREE.Material).dispose();
        this.sparkles.splice(i, 1);
        continue;
      }
      const posAttr = b.points.geometry.attributes.position;
      for (let k = 0; k < b.velocities.length; k++) {
        const vx = posAttr.getX(k) + b.velocities[k].x * dt;
        const vy = posAttr.getY(k) + b.velocities[k].y * dt;
        const vz = posAttr.getZ(k) + b.velocities[k].z * dt;
        posAttr.setXYZ(k, vx, vy, vz);
      }
      posAttr.needsUpdate = true;
      (b.points.material as THREE.PointsMaterial).opacity =
        1.0 - b.age / b.maxAge;
    }

    this.renderer.render(this.scene, this.camera);
  };

  private resolveVillagerCollisions(
    v: VillagerEntity,
    bridgesAndDocks: PlacedObjectEntity[],
    fallbackDir?: THREE.Vector3,
  ) {
    const villagerRadius = 0.012;

    // 3-pass position-based non-penetration constraint solver
    for (let pass = 0; pass < 3; pass++) {
      // 1. Solid Buildings, Trees, Wells, Campfires, Beehives, Lanterns & Fences
      for (const obj of this.placedObjects) {
        if (obj.type === 'fence') {
          const { segA, segB } = this.getFenceSegmentOnSphere(obj);
          const closest = this.closestPointOnSphereSegment(v.dir, segA, segB);
          const minFenceDist = 0.015 + villagerRadius;
          const dist = v.dir.distanceTo(closest);
          if (dist < minFenceDist) {
            const pushDir =
              dist > 1e-6
                ? v.dir.clone().sub(closest).normalize()
                : v.dir.clone().sub(this.pastureCenter).normalize();
            v.dir
              .copy(closest)
              .addScaledVector(pushDir, minFenceDist + 0.001)
              .normalize();
          }
          continue;
        }

        if (obj.type === 'rainbow') {
          const [footA, footB] = this.getRainbowFootDirs(obj.dir, obj.yaw);
          for (const footDir of [footA, footB]) {
            const minFootDist = 0.028 + villagerRadius;
            const dFoot = v.dir.distanceTo(footDir);
            if (dFoot < minFootDist) {
              const pushDir =
                dFoot > 1e-6
                  ? v.dir.clone().sub(footDir).normalize()
                  : new THREE.Vector3(1, 0, 0);
              v.dir
                .copy(footDir)
                .addScaledVector(pushDir, minFootDist + 0.001)
                .normalize();
            }
          }
          continue;
        }

        const obsR = this.getObjectCollisionRadius(obj.type);
        if (obsR <= 0) continue;

        const minDist = obsR + villagerRadius;
        const dist = v.dir.distanceTo(obj.dir);
        if (dist < minDist) {
          const pushDir =
            dist > 1e-6
              ? v.dir.clone().sub(obj.dir).normalize()
              : new THREE.Vector3(1, 0, 0);
          v.dir
            .copy(obj.dir)
            .addScaledVector(pushDir, minDist + 0.001)
            .normalize();
        }
      }

      // 2. Keep villagers outside the fenced sheep pasture corral
      const dPasture = v.dir.distanceTo(this.pastureCenter);
      const minPastureDist = this.pastureRadius + villagerRadius + 0.006;
      if (dPasture < minPastureDist) {
        const pushOut =
          dPasture > 1e-6
            ? v.dir.clone().sub(this.pastureCenter).normalize()
            : new THREE.Vector3(0, 1, 0);
        v.dir
          .copy(this.pastureCenter)
          .addScaledVector(pushOut, minPastureDist + 0.001)
          .normalize();
      }

      // 3. Villager-to-Villager personal space separation
      for (const other of this.villagers) {
        if (other === v) continue;
        const minSep = 0.020;
        const d = v.dir.distanceTo(other.dir);
        if (d < minSep && d > 1e-6) {
          const push = v.dir.clone().sub(other.dir).normalize();
          const overlap = (minSep - d) * 0.5;
          v.dir.addScaledVector(push, overlap).normalize();
        }
      }

      // 4. Villager-to-Sheep separation
      for (const s of this.sheepList) {
        const minSep = 0.022;
        const d = v.dir.distanceTo(s.dir);
        if (d < minSep && d > 1e-6) {
          const push = v.dir.clone().sub(s.dir).normalize();
          v.dir.addScaledVector(push, minSep - d).normalize();
        }
      }
    }

    // 5. Enforce water & sheer cliff constraints
    const surf = this.terrain.getSurfacePointAndNormal(v.dir);
    const onBridge = bridgesAndDocks.some(
      (b) => b.dir.distanceTo(v.dir) < 0.058,
    );
    const isTooSteep = surf.normal.dot(v.dir) < 0.74;

    if ((surf.isWater && !onBridge) || surf.isMountain || isTooSteep) {
      if (fallbackDir) {
        v.dir.copy(fallbackDir);
      }
      v.targetDir = this.pickNextVillagerTarget(true);
    }
  }

  private resolveSheepCollisions(
    s: SheepEntity,
    fallbackDir?: THREE.Vector3,
  ): boolean {
    const sheepRadius = 0.013;
    let hitBoundary = false;

    for (let pass = 0; pass < 3; pass++) {
      // 1. Continuous Pasture Corral Containment for pasture sheep
      if (s.inPasture) {
        const maxInsideDist = this.pastureRadius - sheepRadius - 0.008;
        const dCenter = s.dir.distanceTo(this.pastureCenter);
        if (dCenter > maxInsideDist && dCenter > 1e-6) {
          const fromCenter = s.dir
            .clone()
            .sub(this.pastureCenter)
            .normalize();
          s.dir
            .copy(this.pastureCenter)
            .addScaledVector(fromCenter, maxInsideDist)
            .normalize();
          hitBoundary = true;
        }
      } else {
        // Free-range sheep outside the corral cannot walk through the fence into the corral
        const minOutsideDist = this.pastureRadius + sheepRadius + 0.008;
        const dCenter = s.dir.distanceTo(this.pastureCenter);
        if (dCenter < minOutsideDist && dCenter > 1e-6) {
          const fromCenter = s.dir
            .clone()
            .sub(this.pastureCenter)
            .normalize();
          s.dir
            .copy(this.pastureCenter)
            .addScaledVector(fromCenter, minOutsideDist)
            .normalize();
          hitBoundary = true;
        }
      }

      // 2. Individual Fence Segment Capsule Colliders & Solid Buildings/Trees
      for (const obj of this.placedObjects) {
        if (obj.type === 'fence') {
          const { segA, segB } = this.getFenceSegmentOnSphere(obj);
          const closest = this.closestPointOnSphereSegment(s.dir, segA, segB);
          const minFenceDist = 0.015 + sheepRadius;
          const dist = s.dir.distanceTo(closest);
          if (dist < minFenceDist) {
            const pushDir =
              dist > 1e-6
                ? s.dir.clone().sub(closest).normalize()
                : this.pastureCenter.clone().sub(closest).normalize();
            s.dir
              .copy(closest)
              .addScaledVector(pushDir, minFenceDist + 0.001)
              .normalize();
            hitBoundary = true;
          }
          continue;
        }

        if (obj.type === 'rainbow') {
          const [footA, footB] = this.getRainbowFootDirs(obj.dir, obj.yaw);
          for (const footDir of [footA, footB]) {
            const minFootDist = 0.028 + sheepRadius;
            const dFoot = s.dir.distanceTo(footDir);
            if (dFoot < minFootDist) {
              const pushDir =
                dFoot > 1e-6
                  ? s.dir.clone().sub(footDir).normalize()
                  : new THREE.Vector3(1, 0, 0);
              s.dir
                .copy(footDir)
                .addScaledVector(pushDir, minFootDist + 0.001)
                .normalize();
              hitBoundary = true;
            }
          }
          continue;
        }

        const obsR = this.getObjectCollisionRadius(obj.type);
        if (obsR <= 0) continue;

        const minDist = obsR + sheepRadius;
        const dist = s.dir.distanceTo(obj.dir);
        if (dist < minDist) {
          const pushDir =
            dist > 1e-6
              ? s.dir.clone().sub(obj.dir).normalize()
              : new THREE.Vector3(1, 0, 0);
          s.dir
            .copy(obj.dir)
            .addScaledVector(pushDir, minDist + 0.001)
            .normalize();
          hitBoundary = true;
        }
      }

      // 3. Sheep-to-Sheep flock separation
      for (const other of this.sheepList) {
        if (other === s) continue;
        const minSep = 0.024;
        const d = s.dir.distanceTo(other.dir);
        if (d < minSep && d > 1e-6) {
          const push = s.dir.clone().sub(other.dir).normalize();
          s.dir.addScaledVector(push, (minSep - d) * 0.5).normalize();
        }
      }
    }

    // 4. Prevent sheep from entering water or steep mountain cliffs
    const surf = this.terrain.getSurfacePointAndNormal(s.dir);
    if (surf.isWater || surf.isMountain || surf.normal.dot(s.dir) < 0.75) {
      if (fallbackDir) {
        s.dir.copy(fallbackDir);
      }
      hitBoundary = true;
    }

    return hitBoundary;
  }

  private updateMultiplayerSnowPlows(
    dt: number,
    elapsed: number,
    nightFactor: number,
    twilightFactor: number,
  ) {
    const now = Date.now();
    const lampBoost = 0.65 + nightFactor * 1.45 + twilightFactor * 0.7;

    // 1. Update Snow Drift Nodes (pop-in/out & crystal spin)
    for (const nodeEntity of this.snowNodeEntities.values()) {
      const targetScale = nodeEntity.state.active ? 1.0 : 0.0;
      nodeEntity.scaleFactor = THREE.MathUtils.lerp(
        nodeEntity.scaleFactor,
        targetScale,
        1.0 - Math.exp(-dt * 9.0),
      );
      if (nodeEntity.scaleFactor < 0.02 && !nodeEntity.state.active) {
        nodeEntity.mesh.visible = false;
      } else {
        nodeEntity.mesh.visible = true;
        nodeEntity.mesh.scale.setScalar(Math.max(0.02, nodeEntity.scaleFactor));
        if (nodeEntity.gemMesh) {
          nodeEntity.gemMesh.rotation.y += dt * 1.8;
          nodeEntity.gemMesh.position.y =
            0.025 + Math.sin(elapsed * 3.0 + nodeEntity.phase) * 0.0022;
        }
        const surf = this.terrain.getSurfacePointAndNormal(nodeEntity.dir);
        this.orientObjectOnSurface(
          nodeEntity.mesh,
          nodeEntity.dir,
          nodeEntity.phase,
          0,
          surf.isWater,
        );
      }
    }

    // 2. Drive Self Player (Parallel-transport spherical steering) & Interpolate Remote Players
    for (const entity of this.snowPlowEntities.values()) {
      const isSelf = entity.id === this.selfPlayerId;

      if (isSelf && this.multiplayerDrivingEnabled && !this.tourActive) {
        let fwdInput = this.virtualDriveInput.forward;
        let turnInput = this.virtualDriveInput.turn;
        let boostInput = this.virtualDriveInput.boost;

        if (this.pressedKeys.has('KeyW') || this.pressedKeys.has('ArrowUp')) {
          fwdInput += 1;
        }
        if (this.pressedKeys.has('KeyS') || this.pressedKeys.has('ArrowDown')) {
          fwdInput -= 1;
        }
        if (this.pressedKeys.has('KeyA') || this.pressedKeys.has('ArrowLeft')) {
          turnInput += 1;
        }
        if (this.pressedKeys.has('KeyD') || this.pressedKeys.has('ArrowRight')) {
          turnInput -= 1;
        }
        if (
          this.pressedKeys.has('ShiftLeft') ||
          this.pressedKeys.has('ShiftRight')
        ) {
          boostInput = true;
        }

        fwdInput = THREE.MathUtils.clamp(fwdInput, -1, 1);
        turnInput = THREE.MathUtils.clamp(turnInput, -1, 1);

        const maxAngularSpeed = boostInput ? 0.88 : 0.56;
        const targetSpeed = fwdInput * maxAngularSpeed;
        entity.speed = THREE.MathUtils.lerp(
          entity.speed,
          targetSpeed,
          1.0 - Math.exp(-dt * 10.0),
        );
        entity.boostActive = boostInput && Math.abs(entity.speed) > 0.08;

        const turnDirection = entity.speed < -0.05 ? -1 : 1;
        entity.yaw += turnInput * turnDirection * 2.5 * dt;

        if (Math.abs(entity.speed) > 0.008) {
          const prevDir = entity.dir.clone();
          const alignQuat = new THREE.Quaternion().setFromUnitVectors(
            UP_VEC,
            entity.dir,
          );
          const yawQuat = new THREE.Quaternion().setFromAxisAngle(
            UP_VEC,
            entity.yaw,
          );
          const fwdTangent = new THREE.Vector3(0, 0, 1)
            .applyQuaternion(alignQuat)
            .applyQuaternion(yawQuat)
            .normalize();

          const rotAxis = new THREE.Vector3()
            .crossVectors(entity.dir, fwdTangent)
            .normalize();
          if (rotAxis.lengthSq() > 1e-6) {
            const arcAngle = entity.speed * dt;
            const qStep = new THREE.Quaternion().setFromAxisAngle(
              rotAxis,
              arcAngle,
            );
            entity.dir.applyQuaternion(qStep).normalize();
            fwdTangent.applyQuaternion(qStep).normalize();

            const nextAlignInv = new THREE.Quaternion()
              .setFromUnitVectors(UP_VEC, entity.dir)
              .invert();
            const localFwd = fwdTangent.applyQuaternion(nextAlignInv);
            entity.yaw = Math.atan2(localFwd.x, localFwd.z);
          }

          // Keep Snow Plow safely on land / shallow shores / bridges
          const nextSurf = this.terrain.getSurfacePointAndNormal(entity.dir);
          if (nextSurf.radius < this.terrain.seaLevel - 0.012) {
            entity.dir.copy(prevDir);
            entity.speed *= -0.35;
          }
        }

        if (
          Math.abs(entity.speed) > 0.02 ||
          Math.abs(turnInput) > 0.05
        ) {
          this.onLocalPlowMove?.(
            [
              Number(entity.dir.x.toFixed(5)),
              Number(entity.dir.y.toFixed(5)),
              Number(entity.dir.z.toFixed(5)),
            ],
            Number(entity.yaw.toFixed(4)),
            Number(Math.abs(entity.speed).toFixed(3)),
            entity.plowActive,
            entity.boostActive,
            Math.round(entity.cargoMass),
            entity.cargoType,
          );
        }

        if (
          this.followSelfPlow &&
          !this.isPointerDown &&
          this.focusedPlanetId === null
        ) {
          const desiredCamSide = this.camCurrentPos
            .clone()
            .sub(this.camCurrentLook)
            .normalize();
          const curWorldDir = entity.dir
            .clone()
            .applyQuaternion(this.planetRoot.quaternion)
            .normalize();
          const corrQuat = new THREE.Quaternion().setFromUnitVectors(
            curWorldDir,
            desiredCamSide,
          );
          const targetRootQuat = corrQuat
            .multiply(this.planetRoot.quaternion)
            .normalize();
          this.planetRoot.quaternion
            .slerp(targetRootQuat, 1.0 - Math.exp(-dt * 4.2))
            .normalize();
        }
      } else if (!isSelf) {
        entity.dir.lerp(entity.targetDir, 1.0 - Math.exp(-dt * 12.0)).normalize();
        let diff = entity.targetYaw - entity.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        entity.yaw += diff * (1.0 - Math.exp(-dt * 12.0));
      }

      // 3. Orient rig on faceted surface & animate moving parts
      const surf = this.terrain.getSurfacePointAndNormal(entity.dir);
      const speedMag = Math.abs(entity.speed);
      const bob =
        speedMag > 0.03
          ? Math.abs(Math.sin(elapsed * 18.0 + entity.bouncePhase)) * 0.0014
          : Math.sin(elapsed * 2.5 + entity.bouncePhase) * 0.0004;

      this.orientObjectOnSurface(
        entity.mesh,
        entity.dir,
        entity.yaw,
        0.001 + bob,
        surf.isWater,
      );

      // Rotate wheels / treads
      entity.wheelAngle += entity.speed * dt * 28.0;
      for (const w of entity.wheels) {
        w.rotation.x = entity.wheelAngle;
      }
      if (entity.brushRoller) {
        entity.brushRoller.rotation.x -=
          dt * (entity.plowActive ? 10.0 + speedMag * 18.0 : 1.5);
      }

      // Raise / lower front snow plow blade smoothly
      const targetBladeY = entity.plowActive ? 0.0068 : 0.0145;
      const targetBladeTilt = entity.plowActive ? 0.06 : -0.28;
      entity.bladePivot.position.y = THREE.MathUtils.lerp(
        entity.bladePivot.position.y,
        targetBladeY,
        1.0 - Math.exp(-dt * 14.0),
      );
      entity.bladePivot.rotation.x = THREE.MathUtils.lerp(
        entity.bladePivot.rotation.x,
        targetBladeTilt,
        1.0 - Math.exp(-dt * 14.0),
      );

      // Amber roof beacon & cozy scarf flutter & headlight glow
      entity.beaconPivot.rotation.y += dt * (entity.plowActive ? 6.2 : 1.8);
      entity.scarfTail.rotation.y =
        Math.sin(elapsed * (6.0 + speedMag * 14.0) + entity.bouncePhase) * 0.35;
      entity.scarfTail.rotation.x = -0.15 - speedMag * 0.45;
      for (const mat of entity.headlightMats) {
        mat.emissiveIntensity = lampBoost;
      }

      // Plow Snow OR Mow Grass & Trees -> Grow rolling ball behind the truck's back
      if (entity.plowActive && speedMag > 0.04) {
        const hasSnow = this.terrain.hasSnowAtDirection(entity.dir);
        if (hasSnow) {
          this.terrain.clearSnowAtDirection(entity.dir, 0.13);
          if (isSelf) {
            entity.cargoType = 'snow';
            entity.cargoMass = Math.min(
              100,
              entity.cargoMass + dt * (entity.boostActive ? 34 : 24),
            );
          }
          entity.snowTrailTimer += dt;
          if (entity.snowTrailTimer > 0.11) {
            entity.snowTrailTimer = 0;
            this.emitSparklesAtDir(entity.dir, '#f4fbff');
          }
        } else {
          const mowedGrass = this.terrain.mowGrassAtDirection(entity.dir, 0.13);
          let harvestedFlora = false;
          for (const obj of this.placedObjects) {
            if (
              obj.type !== 'oak' &&
              obj.type !== 'pine' &&
              obj.type !== 'palm' &&
              obj.type !== 'flower'
            ) {
              continue;
            }
            if (obj.dir.distanceTo(entity.dir) < 0.068 && obj.growth > 0.35) {
              const lastHarvest = this.floraHarvestCooldowns.get(obj) ?? 0;
              if (now - lastHarvest > 10000) {
                this.floraHarvestCooldowns.set(obj, now);
                obj.growth = 0.07;
                harvestedFlora = true;
                this.emitSparklesAtDir(
                  obj.dir,
                  obj.type === 'flower' ? '#ffb8d1' : '#8fd458',
                );
              }
            }
          }

          if (isSelf) {
            entity.cargoType = 'grass';
            const gainRate = harvestedFlora ? 36 : mowedGrass ? 24 : !surf.isWater ? 10 : 0;
            entity.cargoMass = Math.min(100, entity.cargoMass + dt * gainRate);
          }

          entity.snowTrailTimer += dt;
          if (entity.snowTrailTimer > 0.11) {
            entity.snowTrailTimer = 0;
            this.emitSparklesAtDir(entity.dir, '#95d65c');
          }
        }
      }

      if (isSelf) {
        const roundedMass = Math.round(entity.cargoMass);
        if (
          Math.abs(roundedMass - this.lastReportedCargoMass) >= 2 ||
          entity.cargoType !== this.lastReportedCargoType ||
          (roundedMass === 100 && this.lastReportedCargoMass !== 100)
        ) {
          this.lastReportedCargoMass = roundedMass;
          this.lastReportedCargoType = entity.cargoType;
          this.onLocalCargoChange?.(roundedMass, entity.cargoType);
        }

        // Ramming collision against Frost Titan Boss
        if (
          this.bossEntity &&
          this.bossEntity.state.active &&
          speedMag > 0.12 &&
          now - this.lastRamAt > 1100
        ) {
          const distToBoss = entity.dir.distanceTo(this.bossEntity.dir);
          if (distToBoss < 0.14) {
            this.lastRamAt = now;
            this.onLocalBossAttack?.(
              'ram',
              Math.round(entity.cargoMass),
              entity.cargoType,
              [
                Number(entity.dir.x.toFixed(5)),
                Number(entity.dir.y.toFixed(5)),
                Number(entity.dir.z.toFixed(5)),
              ],
            );
          }
        }
      }

      // Animate growing rolling snowball / grassball behind the back (-Z)
      if (entity.cargoMass <= 1.0) {
        entity.cargoBallPivot.visible = false;
        entity.cargoVisualScale = 0.28;
      } else {
        entity.cargoBallPivot.visible = true;
        const normMass = THREE.MathUtils.clamp(entity.cargoMass / 100, 0, 1);
        const targetScale = 0.28 + normMass * 1.45;
        entity.cargoVisualScale = THREE.MathUtils.lerp(
          entity.cargoVisualScale,
          targetScale,
          1.0 - Math.exp(-dt * 12.0),
        );
        entity.cargoBallPivot.scale.setScalar(entity.cargoVisualScale);
        entity.cargoBallPivot.position.set(
          0,
          0.011 + entity.cargoVisualScale * 0.011,
          -0.02 - entity.cargoVisualScale * 0.012,
        );
        entity.cargoBallMesh.rotation.x += entity.speed * dt * 24.0;
        entity.cargoFlecksMesh.rotation.x = entity.cargoBallMesh.rotation.x;

        const isGrass = entity.cargoType === 'grass';
        const targetBallCol = new THREE.Color(isGrass ? '#6eb84b' : '#f7fbff');
        const targetBallEm = new THREE.Color(isGrass ? '#3f7d24' : '#c7e4ff');
        const targetFleckCol = new THREE.Color(isGrass ? '#a8de68' : '#ffffff');
        entity.cargoBallMat.color.lerp(targetBallCol, 1.0 - Math.exp(-dt * 8.0));
        entity.cargoBallMat.emissive.lerp(targetBallEm, 1.0 - Math.exp(-dt * 8.0));
        entity.cargoFlecksMat.color.lerp(targetFleckCol, 1.0 - Math.exp(-dt * 8.0));
      }

      // Expire floating emote bubble
      if (entity.emote && entity.emoteUntil > 0 && now >= entity.emoteUntil) {
        entity.setEmote(null, 0);
      } else if (entity.emoteSprite.visible) {
        entity.emoteSprite.position.y =
          0.105 + Math.sin(elapsed * 5.0 + entity.bouncePhase) * 0.004;
      }
    }

    // 4. Animate Frost Titan Boss
    if (this.bossEntity) {
      const boss = this.bossEntity;
      if (boss.state.active) {
        boss.mesh.visible = true;
        boss.dir.lerp(boss.targetDir, 1.0 - Math.exp(-dt * 5.5)).normalize();
        let bDiff = boss.targetYaw - boss.yaw;
        while (bDiff > Math.PI) bDiff -= Math.PI * 2;
        while (bDiff < -Math.PI) bDiff += Math.PI * 2;
        boss.yaw += bDiff * (1.0 - Math.exp(-dt * 5.5));

        const speedScale = boss.state.phase === 'enraged' ? 1.55 : 1.0;
        boss.walkPhase += dt * 4.4 * speedScale;
        const stompBob = Math.abs(Math.sin(boss.walkPhase)) * 0.005;

        const bSurf = this.terrain.getSurfacePointAndNormal(boss.dir);
        this.orientObjectOnSurface(
          boss.mesh,
          boss.dir,
          boss.yaw,
          0.002 + stompBob,
          bSurf.isWater,
        );

        boss.leftArm.rotation.x = Math.sin(boss.walkPhase) * 0.42;
        boss.rightArm.rotation.x = -Math.sin(boss.walkPhase) * 0.42;
        boss.auraRing.rotation.z += dt * 1.1;
        const ringPulse = 1.0 + Math.sin(elapsed * 4.5) * 0.1;
        boss.auraRing.scale.setScalar(ringPulse);

        if (boss.hitFlashTimer > 0) {
          boss.hitFlashTimer = Math.max(0, boss.hitFlashTimer - dt);
          boss.coreMat.emissiveIntensity = 2.6;
          boss.bodyGroup.rotation.z =
            Math.sin(elapsed * 48.0) * 0.12 * (boss.hitFlashTimer / 0.28);
        } else {
          boss.coreMat.emissiveIntensity =
            boss.state.phase === 'enraged' ? 1.55 : 1.0;
          boss.bodyGroup.rotation.z = 0;
        }
      } else {
        boss.mesh.visible = false;
      }
    }

    // 5. Animate flying snowball/grassball projectiles against Boss
    for (let i = this.cargoProjectiles.length - 1; i >= 0; i--) {
      const proj = this.cargoProjectiles[i];
      proj.age += dt;
      const t = Math.min(1, proj.age / proj.duration);
      const currDir = proj.fromDir
        .clone()
        .lerp(proj.toDir, t)
        .normalize();
      const arcAltitude = Math.sin(t * Math.PI) * 0.24;
      const surf = this.terrain.getSurfacePointAndNormal(currDir);
      const pos = currDir.clone().multiplyScalar(surf.radius + 0.03 + arcAltitude);
      proj.mesh.position.copy(pos);
      proj.mesh.rotation.x += dt * 16.0;
      proj.mesh.rotation.y += dt * 12.0;

      if (t >= 1) {
        this.emitSparklesAtDir(
          proj.toDir,
          proj.cargoType === 'grass' ? '#9be36b' : '#7ee8ff',
        );
        this.snowPlowGroup.remove(proj.mesh);
        disposeHierarchy(proj.mesh);
        this.cargoProjectiles.splice(i, 1);
      }
    }
  }

  /**
   * Game9K (H2): with the Sun fixed at (0, 0, 0) and the Earth 1 AU away on +X, "the real sky" means
   * turning the Earth so that the side where the Sun is overhead now faces the Sun (−X), with the
   * spin axis tilted 23.44° from the orbit's north, and putting the Moon on its orbit in the
   * direction where it really is. The player can still turn the planet; after a short pause it
   * glides back to the real pose. Auto-rotate (turntable) keeps it free.
   */
  private alignToRealSky(dt: number) {
    const sky = this.realSkyNow;
    if (!sky) return;
    const idle = !this.isPointerDown && this.angularVelocity.lengthSq() < 1e-6 && !this.targetPlanetQuat;
    this.realSkyIdle = idle ? this.realSkyIdle + dt : 0;

    const sunP = new THREE.Vector3(...sky.sun).normalize();
    const northP = new THREE.Vector3(0, 1, 0);
    const sunW = new THREE.Vector3(-1, 0, 0);
    const tilt = THREE.MathUtils.degToRad(23.44);
    const sinDec = THREE.MathUtils.clamp(sunP.y, -Math.sin(tilt), Math.sin(tilt));
    const northW = new THREE.Vector3(
      -sinDec,
      Math.cos(tilt),
      Math.sqrt(Math.max(0, 1 - sinDec * sinDec - Math.cos(tilt) * Math.cos(tilt))),
    ).normalize();
    const frame = (a: THREE.Vector3, b: THREE.Vector3) => {
      const e2 = b.clone().addScaledVector(a, -b.dot(a)).normalize();
      const e3 = new THREE.Vector3().crossVectors(a, e2);
      return new THREE.Matrix4().makeBasis(a, e2, e3);
    };
    const planetFrame = frame(sunP, northP);
    const worldFrame = frame(sunW, northW);
    const rot = worldFrame.multiply(planetFrame.transpose());
    const realQuat = new THREE.Quaternion().setFromRotationMatrix(rot);

    if (this.realSkyIdle > 2.5 && !this.autoRotate) {
      const alpha = 1.0 - Math.exp(-dt * 1.6);
      this.planetRoot.quaternion.slerp(realQuat, alpha).normalize();
    }

    // The Moon: its real direction from the Earth, laid on the (5.14° tilted) orbit plane.
    const moonW = new THREE.Vector3(...sky.moon).normalize().applyQuaternion(realQuat);
    const local = moonW.applyQuaternion(this.moonOrbitTiltGroup.quaternion.clone().invert());
    this.moonOrbitAngle = Math.atan2(-local.z, local.x);
  }

  /**
   * Game9K (H2): drive the Sun and the Moon from the real date while the time mode is "auto",
   * and show the spin axis (+Y, tilted 23.44° from the orbit) with today's path of the Sun: the
   * circle at the Sun's declination, north of the equator in June, south in December.
   */
  public setRealSky(provider: (() => RealSky) | null) {
    this.realSky = provider;
    this.realSkyAge = Infinity;
    if (this.realSkyGroup) {
      this.planetRoot.remove(this.realSkyGroup);
      disposeHierarchy(this.realSkyGroup);
      this.realSkyGroup = null;
    }
    if (!provider) return;
    const sky = provider();
    this.realSkyNow = sky;
    const group = new THREE.Group();
    group.name = 'realSky';
    const r = 1.24; // guide circles around the Earth (radius 0.75)
    const axisMat = new THREE.MeshBasicMaterial({ color: '#e7f0ff', transparent: true, opacity: 0.75 });
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 2 * 1.18, 8), axisMat);
    group.add(axis);
    const north = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 10), new THREE.MeshBasicMaterial({ color: '#ff6b5e' }));
    north.position.y = 1.18 + 0.03;
    group.add(north);
    const equator = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.0022, 6, 96),
      new THREE.MeshBasicMaterial({ color: '#bcd4ff', transparent: true, opacity: 0.35, depthWrite: false }),
    );
    equator.rotation.x = Math.PI / 2;
    group.add(equator);
    const d = THREE.MathUtils.degToRad(sky.declination);
    const path = new THREE.Mesh(
      new THREE.TorusGeometry(r * Math.cos(d), 0.004, 6, 96),
      new THREE.MeshBasicMaterial({ color: '#ffd45c', transparent: true, opacity: 0.7, depthWrite: false }),
    );
    path.name = 'sunPath';
    path.rotation.x = Math.PI / 2;
    path.position.y = r * Math.sin(d);
    group.add(path);
    this.realSkyGroup = group;
    this.planetRoot.add(group);
  }

  /**
   * Game9K (H2): put the season's festival decorations on the Earth, or take them away with
   * `[]`. Items come from src/lib/friends/seasonal-decor.ts (id + anchor); a few small meshes,
   * no textures. Houses get snow, lights or lanterns as they are built.
   */
  public setSeasonalDecor(items: readonly { id: string; anchor: string }[]) {
    this.decorItems = items;
    this.decorHouses = -1;
    this.rebuildDecor();
  }

  private rebuildDecor() {
    if (this.decorGroup) {
      this.planetRoot.remove(this.decorGroup);
      disposeHierarchy(this.decorGroup);
      this.decorGroup = null;
    }
    const halo = this.moonGroup.getObjectByName('festivalMoon');
    if (halo) {
      this.moonGroup.remove(halo);
      disposeHierarchy(halo);
    }
    const houses = this.placedObjects.filter((o) => o.type === 'house').slice(0, 8);
    this.decorHouses = houses.length;
    if (this.decorItems.length === 0) return;
    const group = new THREE.Group();
    group.name = 'seasonalDecor';
    const mat = (color: string, glow = 0) =>
      new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color), emissiveIntensity: glow, roughness: 0.6, flatShading: true });
    // A direction near the village: `east`, `north` in radians on the sphere.
    const village = this.wellDirection.clone().normalize();
    const eastAxis = new THREE.Vector3(0, 1, 0).cross(village).normalize();
    const northAxis = village.clone().cross(eastAxis).normalize();
    const near = (east: number, north: number) =>
      village.clone().applyAxisAngle(northAxis, east).applyAxisAngle(eastAxis, -north).normalize();
    const plant = (obj: THREE.Object3D, dir: THREE.Vector3, lift = 0) => {
      const surface = this.terrain.getSurfacePointAndNormal(dir);
      obj.position.copy(surface.point).addScaledVector(surface.normal, lift);
      obj.quaternion.setFromUnitVectors(UP_VEC, surface.normal);
      group.add(obj);
    };
    const onHouse = (make: () => THREE.Object3D, lift: number) => {
      for (const h of houses) {
        const obj = make();
        const n = h.dir.clone().normalize();
        obj.position.copy(h.mesh.position).addScaledVector(n, lift * (h.baseScale || 1));
        obj.quaternion.setFromUnitVectors(UP_VEC, n);
        obj.scale.setScalar(h.baseScale || 1);
        group.add(obj);
      }
    };
    const tree = (crown: string) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.06, 6), mat('#7a4a2a'));
      trunk.position.y = 0.03;
      const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.04, 0), mat(crown, 0.3));
      top.position.y = 0.075;
      g.add(trunk, top);
      return g;
    };
    for (const item of this.decorItems) {
      switch (item.id) {
        case 'fir_star': {
          const g = new THREE.Group();
          const fir = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 7), mat('#1f7a43'));
          fir.position.y = 0.08;
          const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), mat('#ffd23f', 0.9));
          star.position.y = 0.17;
          g.add(fir, star);
          plant(g, near(0.1, -0.04));
          break;
        }
        case 'roof_snow':
          // A few soft clumps of snow along the roof, not a cap that hides the house.
          onHouse(() => {
            const g = new THREE.Group();
            const snow = mat('#ffffff', 0.15);
            for (const [x, z, r] of [[-0.022, 0.006, 0.013], [0, -0.004, 0.016], [0.021, 0.005, 0.012]] as const) {
              const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), snow);
              c.position.set(x, 0, z);
              c.scale.y = 0.5;
              g.add(c);
            }
            return g;
          }, 0.1);
          break;
        case 'string_lights':
          onHouse(() => {
            const g = new THREE.Group();
            const colors = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff7a'];
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * Math.PI * 2;
              const b = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 6, 4), new THREE.MeshBasicMaterial({ color: colors[i % 4] }));
              b.position.set(Math.cos(a) * 0.062, 0, Math.sin(a) * 0.062);
              g.add(b);
            }
            return g;
          }, 0.06);
          break;
        case 'red_lanterns':
          onHouse(() => {
            const l = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), mat('#e0242b', 0.6));
            l.scale.y = 1.25;
            l.position.x = 0.065;
            return l;
          }, 0.06);
          break;
        case 'mai_tree':
          plant(tree('#ffcc00'), near(-0.1, 0.03));
          plant(tree('#ffd84a'), near(0.13, 0.06));
          break;
        case 'dao_tree':
          plant(tree('#ff8fb8'), near(-0.07, -0.08));
          plant(tree('#ff9cc4'), near(0.06, 0.1));
          break;
        case 'star_lantern': {
          const g = new THREE.Group();
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.11, 5), mat('#8a5a2b'));
          pole.position.y = 0.055;
          const shape = new THREE.Shape();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 0.035 : 0.014;
            const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
            if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          const star = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false }), mat('#ff3b30', 0.7));
          star.position.y = 0.125;
          g.add(pole, star);
          plant(g, near(-0.05, 0.08));
          break;
        }
        case 'mooncake': {
          const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.016, 10), mat('#c98a3a', 0.1));
          plant(cake, near(0.03, -0.02), 0.005);
          break;
        }
        case 'full_moon': {
          const glow = new THREE.Mesh(
            new THREE.IcosahedronGeometry(MOON_RADIUS * 1.45, 2),
            new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.3, depthWrite: false }),
          );
          glow.name = 'festivalMoon';
          this.moonGroup.add(glow);
          break;
        }
      }
    }
    this.decorGroup = group;
    this.planetRoot.add(group);
  }

  public dispose() {
    this.disposed = true;
    this.surfaceTex?.dispose();
    this.surfaceTex = null;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.clearMultiplayerEntities();
    for (const sp of this.spacePlanets) {
      disposeHierarchy(sp.rootGroup);
    }
    this.spacePlanets = [];
    if (this.spaceGroup) {
      disposeHierarchy(this.spaceGroup);
    }
    if (this.solarSunGroup) {
      disposeHierarchy(this.solarSunGroup);
    }
    if (this.earthSystemGroup) {
      disposeHierarchy(this.earthSystemGroup);
    }
    const cleanup = (this as unknown as { _cleanup?: () => void })._cleanup;
    if (cleanup) cleanup();
    if (this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}

