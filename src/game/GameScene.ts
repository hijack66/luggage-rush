import * as THREE from 'three';
import { AIRPORTS, TWIST_DESCRIPTIONS } from './airports';
import { audio } from './audio';
import { buildLandmark } from './landmarks';
import {
  buildAirportItemOnBelt,
  buildAirportProp,
  buildSpriteBag,
  pickAirportItemPropForStage,
  type SpriteBagHandle,
} from './spriteBagBuilder';
import { pickSpriteForStage } from './spriteCatalog';
import type {
  AirportStage,
  DestinationBelt,
  FloatingPopup,
  GameplayPhase,
  HudSnapshot,
  ProjectedBagTag,
  ProjectedBeltSign,
  RunTelemetry,
  SpecialKind,
  StageResult,
} from './types';

interface SideBeltRuntime {
  def: DestinationBelt;
  z: number;
  xDir: -1 | 1;
  texture: THREE.CanvasTexture;
  mesh: THREE.Mesh;
  signAnchor: THREE.Vector3;
  pulseRight: number;
  pulseWrong: number;
  hovered: boolean;
}

interface ActiveBag {
  id: number;
  beltId: string;
  city: string;
  flag: string;
  color: string;
  textColor: string;
  shape: DestinationBelt['shape'];
  special: SpecialKind;
  revealed: boolean;
  visual: SpriteBagHandle;
  bonusCoins: number;
  z: number;
  x: number;
  y: number;
  state: 'riding' | 'sorting' | 'rejecting' | 'falling';
  targetBelt?: SideBeltRuntime;
  sortT: number;
  sortStartX: number;
  sortStartZ: number;
  bobPhase: number;
  vipTimer: number;
  vipMax: number;
  spriteId: string;
  wrongSort?: boolean;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export interface GameSceneCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onStageComplete: (result: StageResult) => void;
}

const CARTOON_INK = '#1b1f3e';

let sharedInkEdgeMat: THREE.LineBasicMaterial | null = null;
let sharedInkBackMat: THREE.MeshBasicMaterial | null = null;
let sharedToonGradient: THREE.DataTexture | null = null;

function getToonGradient(): THREE.DataTexture {
  if (sharedToonGradient) return sharedToonGradient;
  // Clean 4-band cel shading matching the illustrated luggage & airport props
  const data = new Uint8Array([
    144, 146, 162, 255, // cool shadow band
    192, 196, 212, 255, // midtone
    232, 235, 244, 255, // lit band
    255, 255, 255, 255, // bright rim highlight
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedToonGradient = tex;
  return tex;
}

function addInkOutline(mesh: THREE.Mesh, threshold = 28, backHullScale = 1.07): void {
  if (!sharedInkEdgeMat) {
    sharedInkEdgeMat = new THREE.LineBasicMaterial({
      color: CARTOON_INK,
      transparent: true,
      opacity: 0.92,
    });
  }
  if (!sharedInkBackMat) {
    sharedInkBackMat = new THREE.MeshBasicMaterial({
      color: CARTOON_INK,
      side: THREE.BackSide,
    });
  }
  const type = mesh.geometry.type;
  if (type === 'CylinderGeometry' || type === 'SphereGeometry' || type === 'ConeGeometry') {
    const hull = new THREE.Mesh(mesh.geometry, sharedInkBackMat);
    hull.scale.set(
      backHullScale,
      type === 'CylinderGeometry' ? 1.006 : backHullScale,
      backHullScale,
    );
    hull.castShadow = false;
    hull.receiveShadow = false;
    mesh.add(hull);
  } else {
    const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const lines = new THREE.LineSegments(edges, sharedInkEdgeMat);
    lines.renderOrder = 2;
    mesh.add(lines);
  }
}

function createChevronTexture(bg: string, arrow: string, dir: 'down' | 'left' | 'right'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Clean subtle inner edge bevel shading matching cel-shaded props
  if (dir === 'down') {
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, 'rgba(20,24,48,0.22)');
    g.addColorStop(0.08, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.09)');
    g.addColorStop(0.92, 'rgba(255,255,255,0.04)');
    g.addColorStop(1, 'rgba(20,24,48,0.24)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // Crisp illustrated belt slats with soft top highlight
    for (let y = 0; y < 512; y += 64) {
      ctx.fillStyle = 'rgba(27,31,62,0.18)';
      ctx.fillRect(0, y, 512, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, y + 6, 512, 4);
    }
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, 'rgba(20,24,48,0.2)');
    g.addColorStop(0.1, 'rgba(255,255,255,0.14)');
    g.addColorStop(0.9, 'rgba(255,255,255,0.04)');
    g.addColorStop(1, 'rgba(20,24,48,0.22)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = 'rgba(27,31,62,0.16)';
      ctx.fillRect(x, 0, 6, 512);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 6, 0, 4, 512);
    }
  }

  // Bold rounded comic chevrons with subtle dark offset shadow
  const drawChevrons = (stroke: string, lw: number, ox: number, oy: number) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dir === 'down') {
      [128, 384].forEach((cy) => {
        ctx.beginPath();
        ctx.moveTo(126 + ox, cy - 52 + oy);
        ctx.lineTo(256 + ox, cy + 56 + oy);
        ctx.lineTo(386 + ox, cy - 52 + oy);
        ctx.stroke();
      });
    } else if (dir === 'left') {
      [128, 384].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx + 48 + ox, 134 + oy);
        ctx.lineTo(cx - 48 + ox, 256 + oy);
        ctx.lineTo(cx + 48 + ox, 378 + oy);
        ctx.stroke();
      });
    } else {
      [128, 384].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx - 48 + ox, 134 + oy);
        ctx.lineTo(cx + 48 + ox, 256 + oy);
        ctx.lineTo(cx - 48 + ox, 378 + oy);
        ctx.stroke();
      });
    }
  };
  drawChevrons('rgba(27,31,62,0.28)', 44, 0, 6);
  drawChevrons(arrow, 36, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorTileTexture(colorA: string, colorB: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillRect(256, 256, 256, 256);
  ctx.fillStyle = colorB;
  ctx.fillRect(256, 0, 256, 256);
  ctx.fillRect(0, 256, 256, 256);

  // Soft glossy illustrated tile bevels (no harsh grid noise!)
  const tiles = [[0, 0], [256, 0], [0, 256], [256, 256]];
  for (const [tx, ty] of tiles) {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(tx + 10, ty + 10, 236, 236, 18);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(27,31,62,0.06)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(tx + 2, ty + 2, 252, 252, 6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 11);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedSteelTexture(): THREE.CanvasTexture {
  // ZERO-NOISE vector-illustrated brushed stainless steel matching logo.png handle & prop_6 stanchions!
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#f4f8fd');
  grad.addColorStop(0.14, '#dfe8f3');
  grad.addColorStop(0.32, '#b9c8db');
  grad.addColorStop(0.48, '#edf3fa');
  grad.addColorStop(0.62, '#cad7e6');
  grad.addColorStop(0.84, '#92a4bb');
  grad.addColorStop(1.0, '#bccadb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Uniform ultra-clean linear brushed satin hairlines (deterministic, zero random dots!)
  for (let y = 6; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(56,74,104,0.065)';
    ctx.fillRect(0, y, 512, 2);
  }

  // Smooth angled metallic sheen bands like polished cartoon steel
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#ffffff';
  for (const sx of [40, 210, 390]) {
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 42, 0);
    ctx.lineTo(sx - 18, 256);
    ctx.lineTo(sx - 56, 256);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Crisp subtle horizontal specular edge line near top
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(0, 14, 512, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2.5, 1);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEmitterScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1b1f3e';
  ctx.fillRect(0, 0, 256, 144);
  ctx.fillStyle = '#1e50c9';
  ctx.beginPath();
  ctx.roundRect(12, 12, 232, 120, 14);
  ctx.fill();
  // Gloss highlight band matching X-ray & Departures prop screens
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.roundRect(20, 18, 216, 38, 10);
  ctx.fill();
  // Crisp minimalist flight bars
  ctx.fillStyle = '#ffcf2e';
  ctx.beginPath();
  ctx.roundRect(28, 30, 56, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#7dd3fc';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.roundRect(28, 62 + i * 20, 142 - i * 18, 11, 5);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.roundRect(184, 62 + i * 20, 40, 11, 5);
    ctx.fill();
    ctx.fillStyle = '#7dd3fc';
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHazardLipTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = '#1b1f3e';
  for (let x = -64; x < 576; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 28, 64);
    ctx.lineTo(x + 56, 0);
    ctx.lineTo(x + 28, 0);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class GameScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private callbacks: GameSceneCallbacks;

  private worldRoot = new THREE.Group();
  private beltsGroup = new THREE.Group();
  private propsGroup = new THREE.Group();
  private bagsGroup = new THREE.Group();
  private fxGroup = new THREE.Group();

  private floorMat!: THREE.MeshToonMaterial;
  private mainBeltTex!: THREE.CanvasTexture;
  private steelTex!: THREE.CanvasTexture;
  private emitterFan!: THREE.Group;
  private curtainStrips: Array<{
    pivot: THREE.Group;
    mat: THREE.MeshStandardMaterial;
    x: number;
    angle: number;
    vel: number;
  }> = [];
  private readonly curtainWorldZ = -3.41;
  private landmarkObj: THREE.Object3D | null = null;
  private activeRing!: THREE.Mesh;
  private planeShadow!: THREE.Mesh;
  private planeShadowT = -2;

  private sideBelts: SideBeltRuntime[] = [];
  private bags: ActiveBag[] = [];
  private particles: Particle[] = [];
  private popups: Array<FloatingPopup & { life: number }> = [];
  private nextBagId = 1;
  private nextPopupId = 1;

  private mainRailGoldMat!: THREE.MeshStandardMaterial;
  private mode: 'showcase' | 'gameplay' = 'showcase';
  private phase: GameplayPhase = 'briefing';
  private stage: AirportStage = AIRPORTS[0];
  private skinId = 'classic';
  private reduceMotion = false;

  // Simulation state
  private score = 0;
  private chain = 0;
  private bestChain = 0;
  private passesLeft = 3;
  private rippingPassIndex: number | null = null;
  private ripClearTimer = 0;
  private spawnedCount = 0;
  private processedCount = 0;
  private sortedCorrect = 0;
  private feverActive = false;
  private finalRushActive = false;
  private coinsEarned = 0;
  private spawnTimer = 0;
  private countdownTimer = 0;
  private bannerText: string | null = null;
  private bannerTone: 'normal' | 'fever' | 'rush' | 'slowmo' | 'golden' | 'boss' = 'normal';
  private bannerClearTimer = 0;
  private shakeTime = 0;
  private shakeMag = 0;
  private elapsed = 0;
  private hudEmitAccum = 0;
  private lastBagBeltId = '';
  // v10 progression, twists, power-up & telemetry state
  private slowMoPoints = 0;
  private readonly slowMoTarget = 6;
  private slowMoTimer = 0;
  private readonly slowMoDuration = 4.5;
  private hitstopTimer = 0;
  private twistCycleTimer = 9.0;
  private twistActiveTimer = 0;
  private convoyQueued = false;
  private endlessMilestone = 10;
  private telAirportItemsPassed = 0;
  private telVipSorted = 0;
  private telFeverTriggered = false;
  private telSlowMoUsed = 0;
  private baseCamPos = new THREE.Vector3(0, 12.6, 8.6);
  private baseCamLook = new THREE.Vector3(0, 0, 1.0);

  // Dragging state
  private draggingBag: ActiveBag | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragPointerMoved = false;
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private hoveredBeltId: string | null = null;

  private rafId: number | null = null;
  private lastTime = 0;
  private resizeObserver: ResizeObserver;
  private keyHandler: (e: KeyboardEvent) => void;

  // Geometry coordinates
  private readonly spawnZ = -3.85;
  private readonly dropZ = 6.2;

  constructor(container: HTMLElement, callbacks: GameSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#24cfa6');
    this.scene.fog = new THREE.Fog('#24cfa6', 24, 44);

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Bright playful studio lighting matching Luggage Rush
    const hemi = new THREE.HemisphereLight('#ffffff', '#198b78', 0.95);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fffbe8', 1.35);
    sun.position.set(7, 15, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 36;
    const d = 11;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0008;
    this.scene.add(sun);

    this.scene.add(this.worldRoot);
    this.worldRoot.add(this.beltsGroup);
    this.worldRoot.add(this.propsGroup);
    this.worldRoot.add(this.bagsGroup);
    this.worldRoot.add(this.fxGroup);

    this.buildStaticEnvironment();
    this.configureStage(AIRPORTS[0], 'showcase');

    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);

    this.keyHandler = (e: KeyboardEvent) => this.onKeyDown(e);
    window.addEventListener('keydown', this.keyHandler);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private buildStaticEnvironment(): void {
    // Tiled stylized floor
    const floorTex = createFloorTileTexture(this.stage.theme.floorA, this.stage.theme.floorB);
    this.floorMat = new THREE.MeshToonMaterial({
      map: floorTex,
      gradientMap: getToonGradient(),
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 38), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    this.worldRoot.add(floor);

    // Central conveyor belt with rich illustrated slats & bold rounded chevrons
    this.mainBeltTex = createChevronTexture('#5c668e', 'rgba(255,255,255,0.52)', 'down');
    this.mainBeltTex.repeat.set(1, 5.4);
    const mainBelt = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.3, 18),
      new THREE.MeshToonMaterial({ map: this.mainBeltTex, gradientMap: getToonGradient() }),
    );
    mainBelt.position.set(0, 0.15, 0.5);
    mainBelt.receiveShadow = true;
    this.worldRoot.add(mainBelt);

    // Clean, zero-noise illustrated brushed stainless-steel side railings
    this.steelTex = createBrushedSteelTexture();
    const steelWallMat = new THREE.MeshStandardMaterial({
      color: '#eaf1f8',
      map: this.steelTex,
      roughness: 0.34,
      metalness: 0.32,
    });
    const steelTubeMat = new THREE.MeshStandardMaterial({
      color: '#f2f7fc',
      map: this.steelTex,
      roughness: 0.24,
      metalness: 0.38,
      emissive: '#000000',
      emissiveIntensity: 0,
    });
    const stanchionMat = new THREE.MeshToonMaterial({
      color: '#31405e',
      gradientMap: getToonGradient(),
    });
    this.mainRailGoldMat = steelTubeMat;

    [-1.26, 1.26].forEach((rx) => {
      // Lower smooth brushed steel guard channel with dark-navy ink border
      const steelWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 14.2), steelWallMat);
      steelWall.position.set(rx, 0.22, -1.2);
      steelWall.castShadow = true;
      steelWall.receiveShadow = true;
      addInkOutline(steelWall);
      this.worldRoot.add(steelWall);

      // Gleaming illustrated chrome handrail on top with clean silhouette outline
      const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 14.3, 14), steelTubeMat);
      topTube.rotation.x = Math.PI / 2;
      topTube.position.set(rx, 0.56, -1.2);
      topTube.castShadow = true;
      addInkOutline(topTube, 28, 1.22);
      this.worldRoot.add(topTube);

      // Clean cel-shaded navy rail brackets/stanchions
      for (let pz = -4.2; pz <= 5.4; pz += 2.4) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, 0.15), stanchionMat);
        post.position.set(rx, 0.44, pz);
        post.castShadow = true;
        addInkOutline(post);
        this.worldRoot.add(post);
      }
    });

    // Subtle painted airport apron safety stripes flanking the conveyor
    const stripeMat = new THREE.MeshBasicMaterial({
      color: '#ffcf2e',
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    [-1.78, 1.78].forEach((sx) => {
      for (let sz = -2.7; sz <= 5.4; sz += 1.35) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.72), stripeMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(sx, 0.015, sz);
        this.worldRoot.add(dash);
      }
    });

    // Subtle terminal floor service pad beneath the emitter
    const emitterPad = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 3.0),
      new THREE.MeshBasicMaterial({
        color: '#1b1f3e',
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    );
    emitterPad.rotation.x = -Math.PI / 2;
    emitterPad.position.set(0, 0.012, -4.45);
    this.worldRoot.add(emitterPad);

    // Cohesive cartoon-illustrated emitter tunnel building matching X-ray & Check-in props!
    const emitter = new THREE.Group();
    emitter.position.set(0, 0, -4.65);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(3.45, 2.78, 2.3),
      new THREE.MeshToonMaterial({ color: '#eef3fb', gradientMap: getToonGradient() }),
    );
    body.position.y = 1.39;
    body.castShadow = true;
    body.receiveShadow = true;
    addInkOutline(body);
    emitter.add(body);

    // Crisp signature cobalt-blue airport trim stripe wrapping the upper housing (matches prop_2 & prop_5!)
    const accentStripe = new THREE.Mesh(
      new THREE.BoxGeometry(3.49, 0.24, 2.34),
      new THREE.MeshToonMaterial({ color: '#2b82f6', gradientMap: getToonGradient() }),
    );
    accentStripe.position.y = 2.48;
    addInkOutline(accentStripe);
    emitter.add(accentStripe);

    // Base skirt trim + brushed steel roof cornice with crisp ink outlines
    const baseTrim = new THREE.Mesh(
      new THREE.BoxGeometry(3.58, 0.24, 2.44),
      steelWallMat,
    );
    baseTrim.position.y = 0.12;
    addInkOutline(baseTrim);
    emitter.add(baseTrim);

    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(3.62, 0.22, 2.46),
      steelWallMat,
    );
    roofTrim.position.y = 2.72;
    roofTrim.castShadow = true;
    addInkOutline(roofTrim);
    emitter.add(roofTrim);

    // Subtle dark-navy portal frame around the taller mouth opening
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.14, 0.18), stanchionMat);
    frameTop.position.set(0, 2.34, 1.16);
    addInkOutline(frameTop);
    emitter.add(frameTop);
    [-1.3, 1.3].forEach((fx) => {
      const frameSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.26, 0.18), stanchionMat);
      frameSide.position.set(fx, 1.15, 1.16);
      addInkOutline(frameSide);
      emitter.add(frameSide);
    });

    // Three clean scanner status LEDs above tunnel mouth (matching X-ray scanner prop_2!)
    const ledColors = ['#ef4444', '#facc15', '#22c55e'];
    ledColors.forEach((col, li) => {
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 10),
        new THREE.MeshBasicMaterial({ color: col }),
      );
      led.position.set(-0.3 + li * 0.3, 2.48, 1.2);
      addInkOutline(led, 28, 1.28);
      emitter.add(led);
    });

    // Tall dark tunnel mouth (height 2.16 -> ample headroom for all luggage sprites!)
    const mouth = new THREE.Mesh(
      new THREE.BoxGeometry(2.46, 2.16, 0.2),
      new THREE.MeshBasicMaterial({ color: '#111528' }),
    );
    mouth.position.set(0, 1.16, 1.1);
    emitter.add(mouth);

    // Top brushed-steel mounting bar for the tall overlapping vinyl strip curtain
    const mountBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.16, 0.18),
      steelWallMat,
    );
    mountBar.position.set(0, 2.24, 1.24);
    addInkOutline(mountBar);
    emitter.add(mountBar);

    // 7 tall overlapping solid black rubber curtain strips (hangs y=2.24 -> y=0.28!)
    const stripCount = 7;
    const stripSpan = 2.18;
    for (let i = 0; i < stripCount; i++) {
      const stripX = -stripSpan / 2 + (i / (stripCount - 1)) * stripSpan;
      const pivot = new THREE.Group();
      pivot.position.set(stripX, 2.24, 1.24);

      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#11141c' : '#090b10',
        roughness: 0.44,
        metalness: 0.1,
      });
      const stripMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.96, 0.044), mat);
      stripMesh.position.y = -0.98; // hangs straight down from hinge
      stripMesh.castShadow = true;
      stripMesh.receiveShadow = true;
      addInkOutline(stripMesh, 35);
      pivot.add(stripMesh);

      this.curtainStrips.push({
        pivot,
        mat,
        x: stripX,
        angle: 0,
        vel: 0,
      });
      emitter.add(pivot);
    }

    // Illustrated status screen on roof matching Departures & X-ray screens
    const screenTex = createEmitterScreenTexture();
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.1, 0.62),
      new THREE.MeshBasicMaterial({ map: screenTex }),
    );
    screen.position.set(-0.72, 2.86, 0.42);
    addInkOutline(screen);
    emitter.add(screen);

    // Clean cel-shaded vent slats
    const ventMat = new THREE.MeshToonMaterial({ color: '#31405e', gradientMap: getToonGradient() });
    for (let v = 0; v < 4; v++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.07, 0.09), ventMat);
      slat.position.set(0.75, 2.86, -0.55 + v * 0.22);
      addInkOutline(slat);
      emitter.add(slat);
    }

    // Spinning roof fan with bold amber cel-shaded blades & ink outline
    this.emitterFan = new THREE.Group();
    this.emitterFan.position.set(-0.85, 2.89, -0.45);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12),
      stanchionMat,
    );
    addInkOutline(hub, 28, 1.18);
    this.emitterFan.add(hub);
    const bladeMat = new THREE.MeshToonMaterial({ color: '#ffbf21', gradientMap: getToonGradient() });
    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.96), bladeMat);
      blade.rotation.y = (b * Math.PI) / 2 + Math.PI / 4;
      addInkOutline(blade);
      this.emitterFan.add(blade);
    }
    emitter.add(this.emitterFan);
    this.worldRoot.add(emitter);

    // Bottom drop / contraband reject chute with clean outlined steel surround & safety hazard lip
    const chuteFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.26, 0.45, 1.72),
      steelWallMat,
    );
    chuteFrame.position.set(0, 0.2, 6.7);
    chuteFrame.receiveShadow = true;
    addInkOutline(chuteFrame);
    this.worldRoot.add(chuteFrame);

    const hazardTex = createHazardLipTexture();
    const chuteLip = new THREE.Mesh(
      new THREE.BoxGeometry(2.62, 0.08, 0.18),
      new THREE.MeshBasicMaterial({ map: hazardTex }),
    );
    chuteLip.position.set(0, 0.44, 6.02);
    addInkOutline(chuteLip);
    this.worldRoot.add(chuteLip);

    const chuteHole = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 0.5, 1.16),
      new THREE.MeshBasicMaterial({ color: '#13172b' }),
    );
    chuteHole.position.set(0, 0.22, 6.74);
    addInkOutline(chuteHole);
    this.worldRoot.add(chuteHole);

    // Active target highlight ring gliding under the next bag to sort
    this.activeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.15, 36),
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
      }),
    );
    this.activeRing.rotation.x = -Math.PI / 2;
    this.activeRing.position.y = 0.34;
    this.activeRing.visible = false;
    this.worldRoot.add(this.activeRing);

    // Soft airplane shadow passing diagonally across the airport floor!
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d')!;
    sctx.fillStyle = 'rgba(10, 28, 35, 0.19)';
    sctx.beginPath();
    sctx.ellipse(128, 128, 16, 78, 0, 0, Math.PI * 2);
    sctx.fill();
    sctx.beginPath();
    sctx.moveTo(128, 92);
    sctx.lineTo(28, 152);
    sctx.lineTo(128, 134);
    sctx.lineTo(228, 152);
    sctx.closePath();
    sctx.fill();
    sctx.beginPath();
    sctx.moveTo(128, 178);
    sctx.lineTo(90, 206);
    sctx.lineTo(166, 206);
    sctx.closePath();
    sctx.fill();
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    this.planeShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
    );
    this.planeShadow.rotation.x = -Math.PI / 2;
    this.planeShadow.rotation.z = -0.6;
    this.planeShadow.position.set(16, 0.08, -10);
    this.worldRoot.add(this.planeShadow);
  }

  public setSettings(reduceMotion: boolean, skinId = this.skinId): void {
    this.reduceMotion = reduceMotion;
    this.skinId = skinId;
  }

  public configureStage(stage: AirportStage, mode: 'showcase' | 'gameplay'): void {
    this.stage = stage;
    this.mode = mode;
    this.clearBags();
    this.popups = [];

    // Update sky/floor palette
    this.scene.background = new THREE.Color(stage.theme.bgTop);
    this.scene.fog = new THREE.Fog(stage.theme.bgTop, 24, 46);
    this.floorMat.map?.dispose();
    this.floorMat.map = createFloorTileTexture(stage.theme.floorA, stage.theme.floorB);
    this.floorMat.needsUpdate = true;

    // Swap landmark on top-right pad
    if (this.landmarkObj) {
      this.worldRoot.remove(this.landmarkObj);
      this.landmarkObj = null;
    }
    this.landmarkObj = buildLandmark(stage.landmark, stage.theme.towerTrim);
    this.landmarkObj.position.set(3.25, 0, -4.35);
    this.landmarkObj.scale.setScalar(0.84);
    this.worldRoot.add(this.landmarkObj);

    this.rebuildSideBelts(stage.belts);
    this.rebuildAirportProps(stage);

    // Reset simulation counters
    this.score = 0;
    this.chain = 0;
    this.bestChain = 0;
    this.passesLeft = 3;
    this.rippingPassIndex = null;
    this.ripClearTimer = 0;
    this.spawnedCount = 0;
    this.processedCount = 0;
    this.sortedCorrect = 0;
    this.feverActive = false;
    this.finalRushActive = false;
    this.coinsEarned = 0;
    this.spawnTimer = 0.7;
    this.bannerText = null;
    this.bannerTone = 'normal';
    this.bannerClearTimer = 0;
    this.slowMoPoints = 0;
    this.slowMoTimer = 0;
    this.hitstopTimer = 0;
    this.twistCycleTimer = stage.twist === 'turbo_surge' ? 8.5 : 9.0;
    this.twistActiveTimer = 0;
    this.convoyQueued = false;
    this.endlessMilestone = 10;
    this.telAirportItemsPassed = 0;
    this.telVipSorted = 0;
    this.telFeverTriggered = false;
    this.telSlowMoUsed = 0;
    this.phase = mode === 'showcase' ? 'active' : 'briefing';

    this.resize();
    this.emitHud();
  }

  private rebuildAirportProps(stage: AirportStage): void {
    while (this.propsGroup.children.length > 0) {
      this.propsGroup.remove(this.propsGroup.children[0]);
    }

    const s = Math.max(0, stage.stage - 1);
    const maxRow = Math.max(0, ...stage.belts.map((d) => d.row));

    const place = (propId: string, x: number, z: number, maxWorld: number) => {
      const prop = buildAirportProp(propId, maxWorld);
      prop.position.set(x, 0, z);
      this.propsGroup.add(prop);
    };

    // Rotated pools of verified airport ground props (no circular belt prop_0!)
    const securityTopLeft = ['prop_2', 'prop_1', 'prop_16', 'prop_8']; // X-ray, detector, scale, departures
    const rampBottomLeft = ['prop_4', 'prop_12', 'prop_11', 'prop_13', 'prop_17', 'prop_19']; // carts, tug, stairs, belt loader, cargo
    const terminalBottomRight = ['prop_5', 'prop_7', 'prop_9', 'prop_6', 'prop_15', 'prop_20']; // check-in, bench, sign, stanchions, scrubber, cones
    const flankLeft = ['prop_3', 'prop_6', 'prop_10', 'prop_9', 'prop_16'];
    const flankRight = ['prop_8', 'prop_14', 'prop_10', 'prop_5', 'prop_7'];

    // Carefully framed inside the 420x860 mobile frustum beside emitter, conveyor & chute:
    place(securityTopLeft[s % securityTopLeft.length], -2.8, -4.05, 1.72);
    place(rampBottomLeft[s % rampBottomLeft.length], -2.1, 5.2, 1.32);
    place(terminalBottomRight[s % terminalBottomRight.length], 2.1, 5.2, 1.28);

    // Extra side apron props when belt layout leaves open flanks (no overlap!)
    if (maxRow === 0) {
      // 2-belt stages (row Z = 1.1) have generous open space top & bottom flanks!
      place(flankLeft[s % flankLeft.length], -2.6, -1.75, 1.52);
      place(flankRight[s % flankRight.length], 2.6, -1.75, 1.56);
      place('prop_10', -2.18, 3.35, 1.18);
      place(terminalBottomRight[(s + 2) % terminalBottomRight.length], 2.22, 3.45, 1.24);
    } else if (maxRow === 1) {
      // 4-belt stages (row Zs = [0.1, 3.05]) have clean space above row 0
      place(flankLeft[(s + 1) % flankLeft.length], -2.68, -2.05, 1.48);
      place(flankRight[(s + 2) % flankRight.length], 2.68, -2.05, 1.48);
    } else {
      // 6-belt stages (row Zs = [-0.95, 1.55, 4.05]): keep small accent clear of landmark & belts
      place('prop_10', -3.35, -3.55, 1.15);
    }
  }

  private rebuildSideBelts(defs: DestinationBelt[]): void {
    while (this.beltsGroup.children.length > 0) {
      this.beltsGroup.remove(this.beltsGroup.children[0]);
    }
    this.sideBelts = [];

    const maxRow = Math.max(0, ...defs.map((d) => d.row));
    // Spread rows evenly along the central sorting zone (-0.2 to +3.8)
    const rowZs =
      maxRow === 0
        ? [1.1]
        : maxRow === 1
          ? [0.1, 3.05]
          : [-0.95, 1.55, 4.05];

    const steelWallMat = new THREE.MeshStandardMaterial({
      color: '#eaf1f8',
      map: this.steelTex,
      roughness: 0.34,
      metalness: 0.32,
    });
    const steelTubeMat = new THREE.MeshStandardMaterial({
      color: '#f2f7fc',
      map: this.steelTex,
      roughness: 0.24,
      metalness: 0.38,
    });
    const stanchionMat = new THREE.MeshToonMaterial({
      color: '#31405e',
      gradientMap: getToonGradient(),
    });
    const blackCurtainEven = new THREE.MeshStandardMaterial({
      color: '#11141c',
      roughness: 0.44,
      metalness: 0.1,
    });
    const blackCurtainOdd = new THREE.MeshStandardMaterial({
      color: '#090b10',
      roughness: 0.44,
      metalness: 0.1,
    });

    defs.forEach((def) => {
      const z = rowZs[def.row] ?? 1.0;
      const xDir: -1 | 1 = def.side === 'left' ? -1 : 1;
      const tex = createChevronTexture(def.color, 'rgba(255,255,255,0.78)', def.side);
      tex.repeat.set(2.3, 1);

      const beltMesh = new THREE.Mesh(
        new THREE.BoxGeometry(5.8, 0.28, 1.55),
        new THREE.MeshToonMaterial({ map: tex, gradientMap: getToonGradient() }),
      );
      beltMesh.position.set(xDir * 4.05, 0.14, z);
      beltMesh.receiveShadow = true;
      beltMesh.userData = { beltId: def.id };
      this.beltsGroup.add(beltMesh);

      // Brushed stainless-steel side belt railings + tubular chrome top rails + brackets (all ink-outlined!)
      [-0.85, 0.85].forEach((rz) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.34, 0.15), steelWallMat);
        rail.position.set(xDir * 4.05, 0.2, z + rz);
        rail.castShadow = true;
        rail.receiveShadow = true;
        addInkOutline(rail);
        this.beltsGroup.add(rail);

        const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 5.95, 12), steelTubeMat);
        topTube.rotation.z = Math.PI / 2;
        topTube.position.set(xDir * 4.05, 0.49, z + rz);
        topTube.castShadow = true;
        addInkOutline(topTube, 28, 1.24);
        this.beltsGroup.add(topTube);

        [-2.4, -0.6, 1.2, 2.5].forEach((px) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.13), stanchionMat);
          post.position.set(xDir * 4.05 + px, 0.38, z + rz);
          addInkOutline(post);
          this.beltsGroup.add(post);
        });
      });

      // Arch gantry pillar holding solid black side rubber curtain + projected city/flag sign
      const gantry = new THREE.Group();
      gantry.position.set(xDir * 3.15, 0, z);
      const pillarMat = new THREE.MeshToonMaterial({ color: def.color, gradientMap: getToonGradient() });
      const legF = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.4, 0.28), pillarMat);
      legF.position.set(0, 0.7, 0.92);
      legF.castShadow = true;
      addInkOutline(legF);
      gantry.add(legF);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.4, 0.28), pillarMat);
      legB.position.set(0, 0.7, -0.92);
      legB.castShadow = true;
      addInkOutline(legB);
      gantry.add(legB);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 2.12), steelWallMat);
      bar.position.set(0, 1.45, 0);
      bar.castShadow = true;
      addInkOutline(bar);
      gantry.add(bar);
      const barCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 2.14), steelTubeMat);
      barCap.position.set(0, 1.58, 0);
      addInkOutline(barCap);
      gantry.add(barCap);

      // Solid black hanging side-belt chute strips along both sides of the conveyor
      for (let c = 0; c < 4; c++) {
        const cz = -0.58 + c * 0.39;
        const flap = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, 1.06, 0.36),
          c % 2 === 0 ? blackCurtainEven : blackCurtainOdd,
        );
        flap.position.set(xDir * -0.04, 0.85, cz);
        flap.castShadow = true;
        addInkOutline(flap, 35);
        gantry.add(flap);
      }

      this.beltsGroup.add(gantry);

      this.sideBelts.push({
        def,
        z,
        xDir,
        texture: tex,
        mesh: beltMesh,
        signAnchor: new THREE.Vector3(xDir * 2.5, 1.88, z),
        pulseRight: 0,
        pulseWrong: 0,
        hovered: false,
      });
    });
  }

  public startStage(): void {
    if (this.mode !== 'gameplay') return;
    this.phase = 'countdown';
    this.countdownTimer = 1.05;
    this.bannerText = this.stage.isBoss
      ? 'BOSS SHIFT! +80🪙'
      : this.stage.isEndless
        ? 'ENDLESS RUSH!'
        : 'Let the rush begin!';
    this.bannerTone = this.stage.isBoss ? 'boss' : this.stage.isEndless ? 'rush' : 'normal';
    audio.setMusicMode('gameplay');
    audio.setBeltRunning(true);
    audio.playAirportChime(0, 0.3);
    this.emitHud();
  }

  public pause(): void {
    if (this.mode === 'gameplay' && (this.phase === 'active' || this.phase === 'countdown')) {
      this.phase = 'paused';
      audio.setBeltRunning(false);
      audio.setMusicMode('ambient');
      this.emitHud();
    }
  }

  public resume(): void {
    if (this.mode === 'gameplay' && this.phase === 'paused') {
      this.phase = 'active';
      audio.setBeltRunning(true);
      audio.setMusicMode('gameplay');
      this.emitHud();
    }
  }

  public restartStage(): void {
    this.configureStage(this.stage, 'gameplay');
    this.startStage();
  }

  public activateSlowMo(): void {
    if (
      this.mode !== 'gameplay' ||
      this.phase !== 'active' ||
      this.slowMoPoints < this.slowMoTarget ||
      this.slowMoTimer > 0
    ) {
      return;
    }
    this.slowMoPoints = 0;
    this.slowMoTimer = this.slowMoDuration;
    this.telSlowMoUsed++;
    if (!this.reduceMotion) this.hitstopTimer = 0.045;
    this.bannerText = 'SLOW-MO!';
    this.bannerTone = 'slowmo';
    this.bannerClearTimer = 1.2;
    audio.playSlowMo(true);
    this.spawnParticles(0, 1.5, 1.2, '#22d3ee', 18);
    try { navigator.vibrate?.([18, 22, 18]); } catch { /* noop */ }
    this.emitHud();
  }

  private chargeSlowMo(): void {
    if (this.slowMoTimer > 0) return;
    const prevReady = this.slowMoPoints >= this.slowMoTarget;
    this.slowMoPoints = Math.min(this.slowMoTarget, this.slowMoPoints + 1);
    if (!prevReady && this.slowMoPoints >= this.slowMoTarget) {
      this.addPopup(0, 2.2, 0.2, 'SLOW-MO READY!', '#06b6d4', 'Tap ⚡ or Shift');
    }
  }

  private checkEndlessMilestone(): void {
    if (!this.stage.isEndless) return;
    if (this.sortedCorrect >= this.endlessMilestone) {
      this.bannerText = `${this.endlessMilestone} BAGS! SPEED UP!`;
      this.bannerTone = 'rush';
      this.bannerClearTimer = 1.45;
      audio.playTurboSurge();
      this.spawnParticles(0, 1.7, 0.8, '#ff7a29', 16);
      this.endlessMilestone += 10;
    }
  }

  public sortActiveToBelt(beltId: string): void {
    if (this.mode !== 'gameplay' || this.phase !== 'active') return;
    const belt = this.sideBelts.find((b) => b.def.id === beltId);
    if (!belt) return;
    const target = this.getActiveBag();
    if (!target) {
      // Soft feedback tap on belt
      belt.pulseRight = 0.2;
      return;
    }
    this.sendBagToBelt(target, belt);
  }

  public rejectActiveContraband(): void {
    if (this.mode !== 'gameplay' || this.phase !== 'active') return;
    const bag = this.bags.find((b) => b.state === 'riding' && b.special === 'contraband');
    if (!bag) return;
    this.rejectBag(bag);
  }

  private getActiveBag(): ActiveBag | null {
    let best: ActiveBag | null = null;
    for (const b of this.bags) {
      if (b.state !== 'riding') continue;
      if (!best || b.z > best.z) best = b;
    }
    return best;
  }

  private clearBags(): void {
    for (const b of this.bags) {
      this.bagsGroup.remove(b.visual.group);
    }
    this.bags = [];
    this.draggingBag = null;
  }

  private spawnGameplayBag(): void {
    const belts = this.stage.belts;
    let belt = belts[Math.floor(Math.random() * belts.length)];
    if (belt.id === this.lastBagBeltId && belts.length > 1 && Math.random() < 0.7) {
      belt = belts[Math.floor(Math.random() * belts.length)];
    }
    this.lastBagBeltId = belt.id;

    const effectiveStage = this.stage.isEndless ? 24 : this.stage.stage;
    const sprite = pickSpriteForStage(effectiveStage, this.skinId, this.finalRushActive);

    let special: SpecialKind = 'normal';
    const pool = this.stage.specialPool.filter((p) => p !== 'normal');
    if (pool.length > 0) {
      const hyperBoost = this.stage.twist === 'hyper_hub' ? 0.1 : 0;
      const specialChance = Math.min(0.55, (this.finalRushActive ? 0.42 : 0.34) + hyperBoost);
      if (this.stage.introduces && this.spawnedCount === 2) {
        special = this.stage.introduces;
      } else if (this.spawnedCount >= 1 && Math.random() < specialChance) {
        special = pool[Math.floor(Math.random() * pool.length)];
      }
    }

    // Cardboard boxes with ↑↑ arrows automatically count as Fragile (+50 bonus!)
    if (sprite.fragileBox && special === 'normal') {
      special = 'fragile';
    }

    const isAirportItem = special === 'airport_item';
    const propId = isAirportItem ? pickAirportItemPropForStage(effectiveStage) : '';
    const visual = isAirportItem
      ? buildAirportItemOnBelt(propId)
      : buildSpriteBag(sprite.id, special);
    visual.group.position.set(0, 0.3, this.spawnZ);
    this.bagsGroup.add(visual.group);

    this.spawnedCount++;
    const vipMax = this.finalRushActive ? 3.8 : 4.6;

    this.bags.push({
      id: this.nextBagId++,
      beltId: isAirportItem ? '__pass__' : special === 'contraband' ? '__reject__' : belt.id,
      city: isAirportItem ? '' : special === 'contraband' ? 'REJECT' : belt.city,
      flag: isAirportItem ? '' : special === 'contraband' ? '🚫' : belt.flag,
      color: isAirportItem ? '#475569' : special === 'contraband' ? '#ef2c56' : belt.color,
      textColor: isAirportItem || special === 'contraband' ? '#ffffff' : belt.textColor,
      shape: belt.shape,
      special,
      revealed: special !== 'mystery',
      visual,
      bonusCoins: isAirportItem ? 0 : (sprite.bonusCoins ?? 0),
      z: this.spawnZ,
      x: 0,
      y: 0.3,
      state: 'riding',
      sortT: 0,
      sortStartX: 0,
      sortStartZ: this.spawnZ,
      bobPhase: Math.random() * Math.PI * 2,
      vipTimer: vipMax,
      vipMax,
      spriteId: isAirportItem ? propId : sprite.id,
    });
  }

  private sendBagToBelt(bag: ActiveBag, belt: SideBeltRuntime): void {
    bag.state = 'sorting';
    bag.targetBelt = belt;
    bag.sortT = 0;
    bag.sortStartX = bag.x;
    bag.sortStartZ = bag.z;
    bag.wrongSort =
      bag.special === 'contraband' ||
      bag.special === 'airport_item' ||
      bag.beltId !== belt.def.id;
    this.draggingBag = null;

    if (this.mode === 'gameplay') {
      audio.playLuggageSlide();
      if (!bag.wrongSort) {
        belt.pulseRight = 0.5;
        this.chain++;
        this.bestChain = Math.max(this.bestChain, this.chain);
        this.sortedCorrect++;
        this.chargeSlowMo();
        let pts = 100 + Math.min(100, (this.chain - 1) * 10);
        if (this.stage.twist === 'hyper_hub') {
          pts = Math.round(pts * 1.15);
        }
        const surgeBonus = this.stage.twist === 'turbo_surge' && this.twistActiveTimer > 0;
        if (surgeBonus) pts += 25;
        let label = `+${pts}`;
        let sub: string | undefined = surgeBonus
          ? 'SURGE +25!'
          : this.chain >= 3
            ? `×${this.chain} chain!`
            : undefined;
        let col = '#10b981';

        if (bag.special === 'vip' && bag.vipTimer > 0) {
          this.telVipSorted++;
          pts *= 2;
          label = `+${pts}`;
          sub = 'VIP 2×!';
          col = '#f59e0b';
        } else if (bag.special === 'fragile') {
          pts += 50;
          label = `+${pts}`;
          sub = 'Safe! +50';
          col = '#0ea5e9';
        }

        // Hit ×5 chain -> trigger FEVER MODE (2x points + glowing gold belt!)
        if (!this.feverActive && this.chain >= 5) {
          this.feverActive = true;
          this.telFeverTriggered = true;
          if (!this.reduceMotion) this.hitstopTimer = 0.045;
          this.bannerText = 'FEVER ×2!';
          this.bannerTone = 'fever';
          this.bannerClearTimer = 1.35;
          this.spawnParticles(bag.x, 1.4, bag.z, '#ffcf2e', 16);
          try { navigator.vibrate?.([20, 30, 35]); } catch { /* noop */ }
        } else if (this.chain === 10) {
          if (!this.reduceMotion) this.hitstopTimer = 0.045;
          this.bannerText = '×10 UNSTOPPABLE!';
          this.bannerTone = 'fever';
          this.bannerClearTimer = 1.5;
          this.spawnParticles(bag.x, 1.5, bag.z, '#ffd036', 24);
          try { navigator.vibrate?.([25, 25, 50]); } catch { /* noop */ }
        } else {
          try { navigator.vibrate?.(14); } catch { /* noop */ }
        }

        if (this.feverActive) {
          pts *= 2;
          label = `+${pts}`;
          sub = sub ? `FEVER · ${sub}` : 'FEVER 2×!';
          col = '#f59e0b';
        }

        const goldenActive = this.stage.twist === 'golden_hour' && this.twistActiveTimer > 0;
        const rareBonus = bag.bonusCoins || 0;
        const baseCoins = this.feverActive ? 10 : bag.special === 'vip' || bag.special === 'fragile' ? 8 : 5;
        this.coinsEarned += (goldenActive ? baseCoins * 2 : baseCoins) + rareBonus;
        if (goldenActive && rareBonus <= 0) {
          sub = sub ? `${sub} · 2×🪙` : 'GOLDEN 2×🪙';
        } else if (rareBonus > 0) {
          sub = sub ? `${sub} · +${rareBonus}🪙` : `Rare +${rareBonus}🪙`;
        }
        this.score += pts;
        audio.playCorrect(this.chain, bag.special === 'vip' || this.feverActive);
        this.spawnParticles(bag.x, 0.85, bag.z, this.feverActive ? '#ffcf2e' : belt.def.color, 10);
        this.addPopup(bag.x, 1.85, bag.z, label, col, sub);
        this.checkEndlessMilestone();
      } else {
        belt.pulseWrong = 0.65;
        this.burnBoardingPass(
          bag.x,
          bag.z,
          bag.special === 'airport_item'
            ? 'Let airport items pass!'
            : bag.special === 'contraband'
              ? 'Contraband!'
              : 'Wrong belt!',
        );
      }
      this.processedCount++;
      this.maybeTriggerFinalRush();
      this.checkStageOutcome();
    }
  }

  private maybeTriggerFinalRush(): void {
    if (this.stage.isEndless || this.finalRushActive || this.passesLeft <= 0) return;
    const threshold = Math.floor(this.stage.totalBags * 0.72);
    if (this.processedCount >= threshold && this.processedCount < this.stage.totalBags) {
      this.finalRushActive = true;
      this.bannerText = 'FINAL RUSH!';
      this.bannerTone = 'rush';
      this.bannerClearTimer = 1.4;
      audio.playAirportChime(1, 0.3);
      try { navigator.vibrate?.([25, 25, 40]); } catch { /* noop */ }
    }
  }

  private rejectBag(bag: ActiveBag): void {
    bag.state = 'rejecting';
    bag.sortT = 0;
    bag.sortStartX = bag.x;
    bag.sortStartZ = bag.z;
    this.draggingBag = null;

    this.chain++;
    this.bestChain = Math.max(this.bestChain, this.chain);
    this.sortedCorrect++;
    this.chargeSlowMo();
    let pts = 120 + Math.min(60, (this.chain - 1) * 10);
    if (!this.feverActive && this.chain >= 5) {
      this.feverActive = true;
      this.telFeverTriggered = true;
      if (!this.reduceMotion) this.hitstopTimer = 0.045;
      this.bannerText = 'FEVER ×2!';
      this.bannerTone = 'fever';
      this.bannerClearTimer = 1.35;
    } else if (this.chain === 10) {
      if (!this.reduceMotion) this.hitstopTimer = 0.045;
      this.bannerText = '×10 UNSTOPPABLE!';
      this.bannerTone = 'fever';
      this.bannerClearTimer = 1.5;
      this.spawnParticles(bag.x, 1.5, bag.z, '#ffd036', 24);
    }
    if (this.feverActive) pts *= 2;
    const goldenActive = this.stage.twist === 'golden_hour' && this.twistActiveTimer > 0;
    const baseCoins = this.feverActive ? 12 : 8;
    this.coinsEarned += goldenActive ? baseCoins * 2 : baseCoins;
    this.score += pts;
    audio.playRejectGood();
    try { navigator.vibrate?.(18); } catch { /* noop */ }
    this.spawnParticles(bag.x, 0.9, bag.z, '#10b981', 12);
    this.addPopup(bag.x, 1.9, bag.z, `+${pts}`, '#10b981', this.feverActive ? 'FEVER Blocked!' : 'Blocked!');
    this.processedCount++;
    this.checkEndlessMilestone();
    this.maybeTriggerFinalRush();
    this.checkStageOutcome();
  }

  private burnBoardingPass(x: number, z: number, reason: string): void {
    this.chain = 0;
    this.feverActive = false;
    if (this.passesLeft <= 0) return;
    this.passesLeft--;
    this.rippingPassIndex = this.passesLeft;
    this.ripClearTimer = 0.95;
    audio.playPaperRip();
    try { navigator.vibrate?.([60, 30, 80]); } catch { /* noop */ }
    this.shakeTime = this.reduceMotion ? 0 : 0.3;
    this.shakeMag = 0.24;
    this.spawnParticles(x, 0.9, z, '#ef2c56', 14);
    this.addPopup(x, 1.95, z, 'Pass ripped!', '#ef2c56', reason);
  }

  private buildTelemetry(wonPerfect: boolean): RunTelemetry {
    return {
      sortedBags: this.sortedCorrect,
      airportItemsPassed: this.telAirportItemsPassed,
      vipSorted: this.telVipSorted,
      maxChain: this.bestChain,
      feverTriggered: this.telFeverTriggered,
      slowMoUsed: this.telSlowMoUsed,
      wonPerfect,
    };
  }

  private checkStageOutcome(): void {
    if (this.mode !== 'gameplay' || this.phase === 'won' || this.phase === 'lost') return;
    if (this.passesLeft <= 0) {
      this.phase = 'lost';
      audio.setMusicMode('ambient');
      audio.playLose();
      const xpEarned = Math.max(10, this.sortedCorrect * 6);
      this.callbacks.onStageComplete({
        won: false,
        score: this.score,
        targetScore: this.stage.targetScore,
        targetChain: this.stage.targetChain,
        correct: this.sortedCorrect,
        total: this.stage.isEndless ? this.processedCount : this.stage.totalBags,
        bestChain: this.bestChain,
        passesLeft: 0,
        stars: 0,
        breakdown: { passesStars: 0, scoreStar: false, chainStar: false },
        coinsEarned: Math.max(5, Math.floor(this.coinsEarned * (this.stage.isEndless ? 0.85 : 0.4))),
        newRecord: false,
        newUnlock: false,
        isEndless: Boolean(this.stage.isEndless),
        isBoss: Boolean(this.stage.isBoss),
        xpEarned,
        telemetry: this.buildTelemetry(false),
      });
      this.emitHud();
      return;
    }

    if (!this.stage.isEndless && this.processedCount >= this.stage.totalBags) {
      this.phase = 'won';
      audio.setMusicMode('ambient');
      audio.playWin();
      this.spawnParticles(0, 2.0, 1.0, '#ffd036', 26);

      const passesStars = Math.max(1, Math.min(3, this.passesLeft));
      const scoreStar = this.score >= this.stage.targetScore;
      const chainStar = this.bestChain >= this.stage.targetChain;
      const stars = Math.min(5, passesStars + (scoreStar ? 1 : 0) + (chainStar ? 1 : 0));
      const bossBonus = this.stage.isBoss ? 80 : 0;
      const clearCoins = 40 + this.coinsEarned + (stars === 5 ? 50 : 0) + bossBonus;
      const xpEarned =
        this.sortedCorrect * 6 +
        40 +
        (this.stage.isBoss ? 60 : 0) +
        (stars === 5 ? 30 : 0);

      this.callbacks.onStageComplete({
        won: true,
        score: this.score,
        targetScore: this.stage.targetScore,
        targetChain: this.stage.targetChain,
        correct: this.sortedCorrect,
        total: this.stage.totalBags,
        bestChain: this.bestChain,
        passesLeft: this.passesLeft,
        stars,
        breakdown: { passesStars, scoreStar, chainStar },
        coinsEarned: clearCoins,
        newRecord: false,
        newUnlock: false,
        isEndless: false,
        isBoss: Boolean(this.stage.isBoss),
        xpEarned,
        telemetry: this.buildTelemetry(this.passesLeft === 3),
      });
      this.emitHud();
    }
  }

  private spawnParticles(x: number, y: number, z: number, color: string, count: number): void {
    if (this.reduceMotion) return;
    const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#ffffff' : color }),
      );
      m.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 3.2;
      this.fxGroup.add(m);
      this.particles.push({
        mesh: m,
        vx: Math.cos(a) * spd,
        vy: 2.2 + Math.random() * 3.0,
        vz: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
      });
    }
  }

  private addPopup(
    wx: number,
    wy: number,
    wz: number,
    text: string,
    color: string,
    subtext?: string,
  ): void {
    const p = this.projectPoint(wx, wy, wz);
    this.popups.push({
      id: this.nextPopupId++,
      x: p.x,
      y: p.y,
      text,
      subtext,
      color,
      life: 0,
    });
  }

  private projectPoint(x: number, y: number, z: number): { x: number; y: number; visible: boolean } {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
      visible: v.z < 1 && v.x > -1.25 && v.x < 1.25 && v.y > -1.25 && v.y < 1.25,
    };
  }

  // Pointer & Keyboard Controls
  private setNDC(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent) => {
    if (this.mode !== 'gameplay' || this.phase !== 'active') return;
    this.setNDC(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.ndc, this.camera);

    // 1. Check if user grabbed a riding bag
    const bagGroups = this.bags.filter((b) => b.state === 'riding').map((b) => b.visual.group);
    const bagHits = this.raycaster.intersectObjects(bagGroups, true);
    if (bagHits.length > 0) {
      const hitObj = bagHits[0].object;
      const found = this.bags.find((b) => {
        let cur: THREE.Object3D | null = hitObj;
        while (cur) {
          if (cur === b.visual.group) return true;
          cur = cur.parent;
        }
        return false;
      });
      if (found) {
        this.draggingBag = found;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragPointerMoved = false;
        return;
      }
    }

    // 2. Check if user tapped a side belt mesh directly
    const beltMeshes = this.sideBelts.map((b) => b.mesh);
    const beltHits = this.raycaster.intersectObjects(beltMeshes, false);
    if (beltHits.length > 0) {
      const beltId = beltHits[0].object.userData.beltId as string;
      this.sortActiveToBelt(beltId);
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.mode !== 'gameplay' || this.phase !== 'active') return;
    if (this.draggingBag) {
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (Math.hypot(dx, dy) > 12) this.dragPointerMoved = true;
      // Preview nearest belt highlight
      if (Math.abs(dx) > 28) {
        const side: 'left' | 'right' = dx < 0 ? 'left' : 'right';
        const candidates = this.sideBelts.filter((b) => b.def.side === side);
        if (candidates.length > 0) {
          candidates.sort((a, b) => Math.abs(a.z - this.draggingBag!.z) - Math.abs(b.z - this.draggingBag!.z));
          this.hoveredBeltId = candidates[0].def.id;
        }
      } else {
        this.hoveredBeltId = null;
      }
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.draggingBag) return;
    const bag = this.draggingBag;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    this.draggingBag = null;
    this.hoveredBeltId = null;

    if (this.mode !== 'gameplay' || this.phase !== 'active' || bag.state !== 'riding') return;

    // Tapped an Airport Item -> penalty! Players must leave it untouched to pass!
    if (!this.dragPointerMoved && bag.special === 'airport_item') {
      this.burnBoardingPass(bag.x, bag.z, 'Let airport items pass!');
      this.checkStageOutcome();
      return;
    }

    // Tapped a Contraband bag -> instantly reject!
    if (!this.dragPointerMoved && bag.special === 'contraband') {
      this.rejectBag(bag);
      return;
    }

    // Swiped down on Contraband -> reject!
    if (dy > 55 && bag.special === 'contraband') {
      this.rejectBag(bag);
      return;
    }

    // Swiped left/right -> send to closest matching side belt!
    if (Math.abs(dx) > 36) {
      const side: 'left' | 'right' = dx < 0 ? 'left' : 'right';
      const candidates = this.sideBelts.filter((b) => b.def.side === side);
      if (candidates.length > 0) {
        candidates.sort((a, b) => Math.abs(a.z - bag.z) - Math.abs(b.z - bag.z));
        this.sendBagToBelt(bag, candidates[0]);
      }
    }
  };

  private onKeyDown(e: KeyboardEvent): void {
    if (this.mode !== 'gameplay' || this.phase !== 'active') return;
    const key = e.key.toLowerCase();

    if (key === ' ' || key === 'x' || key === 'arrowdown') {
      e.preventDefault();
      this.rejectActiveContraband();
      return;
    }
    if (key === 'shift' || key === 'q') {
      e.preventDefault();
      this.activateSlowMo();
      return;
    }
    if (key === 'arrowleft' || key === 'a') {
      const left = this.sideBelts.find((b) => b.def.side === 'left');
      if (left && this.sideBelts.length === 2) {
        e.preventDefault();
        this.sortActiveToBelt(left.def.id);
      }
      return;
    }
    if (key === 'arrowright' || key === 'd') {
      const right = this.sideBelts.find((b) => b.def.side === 'right');
      if (right && this.sideBelts.length === 2) {
        e.preventDefault();
        this.sortActiveToBelt(right.def.id);
      }
      return;
    }
    const num = Number(key);
    if (num >= 1 && num <= this.sideBelts.length) {
      e.preventDefault();
      this.sortActiveToBelt(this.sideBelts[num - 1].def.id);
    }
  }

  private resize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;

    // Frame portrait phones so both side belts sit cleanly inside the viewport
    if (aspect < 0.62) {
      this.baseCamPos.set(0, 14.0, 10.8);
      this.baseCamLook.set(0, 0, 0.9);
    } else if (aspect < 1.0) {
      this.baseCamPos.set(0, 12.6, 9.4);
      this.baseCamLook.set(0, 0, 0.8);
    } else {
      this.baseCamPos.set(0, 11.4, 8.6);
      this.baseCamLook.set(0, 0, 0.5);
    }
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseCamLook);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private loop = (now: number) => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    // Micro-hitstop impact frame for FEVER, ×10, and Slow-Mo activation
    let simDt = dt;
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      simDt = dt * 0.15;
    }

    // Slow-Mo power-up countdown
    if (this.slowMoTimer > 0 && this.phase === 'active') {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
      if (this.slowMoTimer <= 0) {
        audio.playSlowMo(false);
      }
    }
    const slowMult = this.slowMoTimer > 0 ? 0.48 : 1.0;
    const stepDt = simDt * slowMult;

    // Periodic regional terminal twists during active gameplay
    const twist = this.stage.twist;
    if (
      this.mode === 'gameplay' &&
      this.phase === 'active' &&
      (twist === 'turbo_surge' || twist === 'golden_hour')
    ) {
      if (this.twistActiveTimer > 0) {
        this.twistActiveTimer = Math.max(0, this.twistActiveTimer - simDt);
        if (this.twistActiveTimer <= 0) {
          this.twistCycleTimer = twist === 'turbo_surge' ? 11.5 : 13.0;
        }
      } else {
        this.twistCycleTimer -= simDt;
        if (this.twistCycleTimer <= 0) {
          this.twistActiveTimer = twist === 'turbo_surge' ? 3.6 : 5.0;
          if (twist === 'turbo_surge') {
            audio.playTurboSurge();
            this.bannerText = 'SURGE +25!';
            this.bannerTone = 'rush';
            this.bannerClearTimer = 1.2;
          } else {
            audio.playAirportChime(0, 0.25);
            this.bannerText = 'GOLDEN 2× COINS!';
            this.bannerTone = 'golden';
            this.bannerClearTimer = 1.3;
          }
        }
      }
    }

    // Spin fan & scroll belts even during briefing for cozy living world!
    const beltMoving = this.phase !== 'paused';
    const rushBoost = this.finalRushActive ? 1.24 : 1.0;
    const surgeActive = twist === 'turbo_surge' && this.twistActiveTimer > 0;
    const goldenActive = twist === 'golden_hour' && this.twistActiveTimer > 0;
    const surgeMult = surgeActive ? 1.22 : 1.0;
    const endlessMult = this.stage.isEndless
      ? Math.min(1.65, 1 + Math.floor(this.sortedCorrect / 10) * 0.08)
      : 1.0;
    const speed = this.stage.beltSpeed * rushBoost * surgeMult * endlessMult * slowMult;

    // Pulse side rails for Slow-Mo (cyan), FEVER / Golden Hour (gold), or Final Rush / Surge (orange)
    if (this.slowMoTimer > 0) {
      const pulse = 0.52 + Math.sin(this.elapsed * 9) * 0.3;
      this.mainRailGoldMat.emissive.set('#06b6d4');
      this.mainRailGoldMat.emissiveIntensity = pulse;
    } else if (this.feverActive || goldenActive) {
      const pulse = 0.45 + Math.sin(this.elapsed * 12) * 0.35;
      this.mainRailGoldMat.emissive.set('#ffbf21');
      this.mainRailGoldMat.emissiveIntensity = pulse;
    } else if (this.finalRushActive || surgeActive) {
      const pulse = 0.45 + Math.sin(this.elapsed * 14) * 0.35;
      this.mainRailGoldMat.emissive.set('#ff5a29');
      this.mainRailGoldMat.emissiveIntensity = pulse;
    } else {
      this.mainRailGoldMat.emissiveIntensity = 0;
    }

    if (this.bannerClearTimer > 0) {
      this.bannerClearTimer -= dt;
      if (this.bannerClearTimer <= 0 && this.phase === 'active') {
        this.bannerText = null;
        this.bannerTone = 'normal';
      }
    }

    if (beltMoving) {
      this.emitterFan.rotation.y += stepDt * (this.phase === 'active' ? 6.5 : 3.2);
      this.mainBeltTex.offset.y += simDt * speed * 0.34;
      this.sideBelts.forEach((b) => {
        b.texture.offset.x += stepDt * 1.15 * (b.xDir === -1 ? 1 : -1);
        b.pulseRight = Math.max(0, b.pulseRight - dt);
        b.pulseWrong = Math.max(0, b.pulseWrong - dt);
      });

      // Animate airplane shadow sweeping diagonally across airport
      this.planeShadowT += stepDt;
      if (this.planeShadowT > 9.5) this.planeShadowT = -2;
      if (this.planeShadowT >= 0 && this.planeShadowT <= 4.2) {
        const u = this.planeShadowT / 4.2;
        this.planeShadow.position.set(14 - u * 28, 0.08, -9 + u * 22);
        this.planeShadow.visible = true;
      } else {
        this.planeShadow.visible = false;
      }
    }

    // Realistic per-strip hinged vinyl curtain physics (calibrated for tall 1.96u strips)!
    const stripStiff = 56;
    const stripDamp = 5.8;
    for (let sIdx = 0; sIdx < this.curtainStrips.length; sIdx++) {
      const strip = this.curtainStrips[sIdx];
      let contactAngle = 0; // negative X rotation swings strip outward (+Z) over emerging bag

      if (beltMoving) {
        for (let bIdx = 0; bIdx < this.bags.length; bIdx++) {
          const bag = this.bags[bIdx];
          if (bag.state !== 'riding') continue;
          const dx = Math.abs(bag.x - strip.x);
          const halfW = 0.68;
          if (dx > halfW) continue;

          // Bag moves from spawnZ (-3.85) outward past curtainWorldZ (-3.41)
          const frontZ = bag.z + 0.58;
          const backZ = bag.z - 0.52;
          if (frontZ > this.curtainWorldZ - 0.12 && backZ < this.curtainWorldZ + 0.16) {
            const widthFalloff = 1 - Math.pow(dx / halfW, 2) * 0.35;
            const depth = Math.min(1, (frontZ - (this.curtainWorldZ - 0.12)) / 0.56);
            const bagTopPush = bag.spriteId === 's3_8' ? 0.88 : 0.72;
            const push = -depth * bagTopPush * widthFalloff;
            if (push < contactAngle) contactAngle = push;
          }
        }
      }

      if (contactAngle < -0.02) {
        // Bag is physically pushing this strip outward — follow smoothly with slight flex resistance!
        const pushForce = (contactAngle - strip.angle) * 26;
        strip.vel += pushForce * dt;
        strip.angle += strip.vel * dt;
        if (strip.angle > contactAngle) {
          strip.angle = contactAngle;
          strip.vel = Math.min(0, strip.vel * 0.4);
        }
      } else {
        // Free damped spring flutter back to vertical without clipping into the tunnel mouth
        const rest = -0.012 + Math.sin(this.elapsed * 2.2 + sIdx * 0.5) * 0.008;
        const accel = -stripStiff * (strip.angle - rest) - stripDamp * strip.vel;
        strip.vel += accel * dt;
        strip.angle += strip.vel * dt;
      }

      strip.angle = Math.max(-1.08, Math.min(0.01, strip.angle));
      strip.pivot.rotation.x = strip.angle;

      // Subtle light catch on solid black matte industrial rubber strips
      const lit = Math.max(0, Math.min(1, -strip.angle / 0.75));
      const base = sIdx % 2 === 0 ? 0.08 : 0.05;
      const sheen = lit * 0.07;
      strip.mat.color.setRGB(base + sheen, base + sheen * 1.05, base + sheen * 1.18);
    }

    // Clear rip icon state after animation
    if (this.rippingPassIndex !== null) {
      this.ripClearTimer -= dt;
      if (this.ripClearTimer <= 0) this.rippingPassIndex = null;
    }

    // Countdown banner before bags start rolling
    if (this.mode === 'gameplay' && this.phase === 'countdown') {
      this.countdownTimer -= dt;
      if (this.countdownTimer <= 0) {
        this.phase = 'active';
        this.bannerText = null;
        this.bannerTone = 'normal';
        this.spawnGameplayBag();
        this.spawnTimer = this.stage.spawnInterval;
      }
    }

    // Active spawning
    if (this.phase === 'active') {
      this.spawnTimer -= stepDt;
      const canSpawn = this.stage.isEndless || this.spawnedCount < this.stage.totalBags;
      if (this.spawnTimer <= 0 && canSpawn) {
        this.spawnGameplayBag();
        if (this.stage.isEndless) {
          this.spawnTimer = Math.max(1.05, 2.0 - Math.floor(this.sortedCorrect / 10) * 0.09);
        } else if (
          this.stage.twist === 'convoy_pair' &&
          !this.convoyQueued &&
          this.spawnedCount % 5 === 3 &&
          this.spawnedCount < this.stage.totalBags
        ) {
          this.convoyQueued = true;
          this.spawnTimer = 0.72;
        } else {
          const ramp = 1 - (this.spawnedCount / this.stage.totalBags) * 0.16;
          const rushGap = this.finalRushActive ? 0.78 : 1.0;
          const breather = this.convoyQueued ? 1.18 : 1.0;
          this.convoyQueued = false;
          this.spawnTimer = this.stage.spawnInterval * ramp * rushGap * breather;
        }
      }
    }

    // Update bags
    const activeBag = this.getActiveBag();
    if (this.mode === 'gameplay' && activeBag && this.phase === 'active') {
      this.activeRing.visible = true;
      this.activeRing.position.set(activeBag.x, 0.34, activeBag.z);
      const s = 1 + Math.sin(this.elapsed * 6.5) * 0.08;
      this.activeRing.scale.set(s, s, 1);
    } else {
      this.activeRing.visible = false;
    }

    if (this.phase !== 'paused') {
      for (let i = this.bags.length - 1; i >= 0; i--) {
        const b = this.bags[i];
        b.bobPhase += stepDt * 4.5;

        // Special animations
        if (b.visual.beacon) {
          const bi = b.visual.beacon.material as THREE.MeshStandardMaterial;
          bi.emissiveIntensity = 0.55 + Math.sin(this.elapsed * 12) * 0.55;
        }
        if (b.visual.halo) {
          b.visual.halo.rotation.z += stepDt * 2.2;
        }

        if (b.state === 'riding') {
          b.z += simDt * speed;
          b.y = 0.3 + (this.reduceMotion ? 0 : Math.abs(Math.sin(b.bobPhase)) * 0.05);

          // Mystery bag reveals halfway down the belt!
          if (b.special === 'mystery' && !b.revealed && b.z > -1.0) {
            b.revealed = true;
            audio.playMysteryReveal();
            this.spawnParticles(b.x, 1.0, b.z, '#a78bfa', 8);
          }

          if (b.special === 'vip' && b.vipTimer > 0) {
            b.vipTimer = Math.max(0, b.vipTimer - stepDt);
          }

          // Showcase auto-sort neatly onto matching belt
          if (this.mode === 'showcase') {
            const matchBelt = this.sideBelts.find((sb) => sb.def.id === b.beltId);
            if (matchBelt && b.z >= matchBelt.z) {
              this.sendBagToBelt(b, matchBelt);
            }
          } else if (b.z >= this.dropZ) {
            // Reached the bottom chute!
            b.state = 'falling';
            b.sortT = 0;
            audio.playLuggageDrop();
            if (b.special === 'airport_item') {
              // Correctly allowed airport-owned equipment to pass untouched!
              this.chain++;
              this.bestChain = Math.max(this.bestChain, this.chain);
              this.sortedCorrect++;
              this.telAirportItemsPassed++;
              this.chargeSlowMo();
              if (!this.feverActive && this.chain >= 5) {
                this.feverActive = true;
                this.telFeverTriggered = true;
                if (!this.reduceMotion) this.hitstopTimer = 0.045;
                this.bannerText = 'FEVER ×2!';
                this.bannerTone = 'fever';
                this.bannerClearTimer = 1.35;
              } else if (this.chain === 10) {
                if (!this.reduceMotion) this.hitstopTimer = 0.045;
                this.bannerText = '×10 UNSTOPPABLE!';
                this.bannerTone = 'fever';
                this.bannerClearTimer = 1.5;
                this.spawnParticles(0, 1.5, this.dropZ - 0.8, '#ffd036', 24);
              }
              const pts = this.feverActive ? 240 : 120;
              this.score += pts;
              this.coinsEarned += goldenActive ? 12 : 6;
              audio.playCorrect(this.chain, false);
              this.spawnParticles(0, 0.9, this.dropZ - 0.8, '#10b981', 10);
              this.addPopup(0, 1.45, this.dropZ - 0.8, `+${pts}`, '#10b981', 'Passed safely!');
              this.checkEndlessMilestone();
            } else if (b.special === 'contraband') {
              // Safely dropped contraband into the reject bin!
              this.sortedCorrect++;
              this.chargeSlowMo();
              const pts = 120;
              this.score += pts;
              audio.playRejectGood();
              this.addPopup(0, 1.4, this.dropZ - 0.8, `+${pts}`, '#10b981', 'Rejected!');
              this.checkEndlessMilestone();
            } else {
              this.burnBoardingPass(0, this.dropZ - 0.6, 'Missed bag!');
            }
            this.processedCount++;
            this.maybeTriggerFinalRush();
            this.checkStageOutcome();
          }
        } else if (b.state === 'sorting' && b.targetBelt) {
          b.sortT += dt * 2.35;
          const t = Math.min(1, b.sortT);
          const ease = 1 - Math.pow(1 - t, 3);
          b.x = THREE.MathUtils.lerp(b.sortStartX, b.targetBelt.xDir * 6.8, ease);
          b.z = THREE.MathUtils.lerp(b.sortStartZ, b.targetBelt.z, Math.min(1, t * 2.2));
          b.y = 0.3 + Math.sin(t * Math.PI) * 0.42;
          if (t >= 1) {
            this.bagsGroup.remove(b.visual.group);
            this.bags.splice(i, 1);
            continue;
          }
        } else if (b.state === 'rejecting') {
          b.sortT += dt * 3.1;
          const t = Math.min(1, b.sortT);
          b.z = THREE.MathUtils.lerp(b.sortStartZ, 6.75, t);
          b.y = 0.3 + Math.sin(t * Math.PI) * 1.1;
          b.visual.group.scale.setScalar(1 - t * 0.35);
          if (t >= 1) {
            this.bagsGroup.remove(b.visual.group);
            this.bags.splice(i, 1);
            continue;
          }
        } else if (b.state === 'falling') {
          b.sortT += dt * 2.8;
          b.y = 0.3 - b.sortT * 2.2;
          b.z += dt * 1.4;
          b.visual.group.rotation.x += dt * 4.5;
          if (b.sortT >= 0.9) {
            this.bagsGroup.remove(b.visual.group);
            this.bags.splice(i, 1);
            continue;
          }
        }

        b.visual.group.position.set(b.x, b.y, b.z);
        if (b.state === 'riding' && !this.reduceMotion) {
          b.visual.group.rotation.z = Math.sin(b.bobPhase) * 0.04;
        }
      }

      // Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.vy -= 9.8 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += dt * 5;
        p.mesh.rotation.y += dt * 4;
        const k = Math.max(0, 1 - p.life / p.maxLife);
        p.mesh.scale.setScalar(k);
        if (p.life >= p.maxLife) {
          this.fxGroup.remove(p.mesh);
          this.particles.splice(i, 1);
        }
      }

      // Floating score popups
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.life += dt;
        pop.y -= dt * 42;
        if (pop.life > 0.95) this.popups.splice(i, 1);
      }
    }

    // Subtle camera shake on mistakes
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const amt = (this.shakeTime / 0.3) * this.shakeMag;
      this.camera.position.set(
        this.baseCamPos.x + (Math.random() - 0.5) * amt * 2,
        this.baseCamPos.y + (Math.random() - 0.5) * amt * 2,
        this.baseCamPos.z,
      );
    } else {
      this.camera.position.copy(this.baseCamPos);
    }
    this.camera.lookAt(this.baseCamLook);

    this.renderer.render(this.scene, this.camera);

    // Emit smooth projected HTML tags & HUD at ~60fps during gameplay, ~30fps on showcase
    this.hudEmitAccum += dt;
    const interval = this.mode === 'gameplay' ? 0.016 : 0.032;
    if (this.hudEmitAccum >= interval) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  };

  private emitHud(): void {
    const activeBag = this.getActiveBag();
    const tags: ProjectedBagTag[] = [];
    for (const b of this.bags) {
      if (b.state !== 'riding') continue;
      // Display city name tag cleanly BELOW the bag on the belt with a soft glow!
      const bob = this.reduceMotion ? 0 : Math.sin(b.bobPhase * 0.85) * 0.05;
      const proj = this.projectPoint(b.x, b.y + 0.04 + bob, b.z + 0.9);
      if (!proj.visible) continue;
      tags.push({
        id: b.id,
        x: proj.x,
        y: proj.y,
        scale: b === activeBag ? 1.08 : 0.94,
        visible: true,
        isActive: b === activeBag && this.mode === 'gameplay',
        city: b.city,
        flag: b.flag,
        color: b.color,
        textColor: b.textColor,
        shape: b.shape,
        special: b.special,
        revealed: b.revealed,
        vipProgress: b.special === 'vip' ? b.vipTimer / b.vipMax : 1,
        bobPhase: b.bobPhase,
        rejectHint: b.special === 'contraband',
        isDragging: b === this.draggingBag,
      });
    }

    const beltSigns: ProjectedBeltSign[] = this.sideBelts.map((sb, idx) => {
      const p = this.projectPoint(sb.signAnchor.x, sb.signAnchor.y, sb.signAnchor.z);
      return {
        beltId: sb.def.id,
        x: p.x,
        y: p.y,
        side: sb.def.side,
        city: sb.def.city,
        flag: sb.def.flag,
        color: sb.def.color,
        darkColor: sb.def.darkColor,
        textColor: sb.def.textColor,
        shape: sb.def.shape,
        row: sb.def.row,
        hotkey: `${idx + 1}`,
        highlighted: this.hoveredBeltId === sb.def.id,
        pulseRight: sb.pulseRight > 0,
        pulseWrong: sb.pulseWrong > 0,
      };
    });

    const twistActive =
      this.stage.twist === 'foggy_terminal' ||
      this.stage.twist === 'convoy_pair' ||
      this.stage.twist === 'hyper_hub'
        ? this.stage.twist
        : this.twistActiveTimer > 0
          ? this.stage.twist
          : 'none';
    const twistLabel =
      this.stage.twist !== 'none'
        ? TWIST_DESCRIPTIONS[this.stage.twist].badge
        : null;

    this.callbacks.onHudUpdate({
      score: this.score,
      chain: this.chain,
      bestChain: this.bestChain,
      passesLeft: this.passesLeft,
      rippingPassIndex: this.rippingPassIndex,
      sortedCorrect: this.sortedCorrect,
      processed: this.processedCount,
      totalBags: this.stage.totalBags,
      progress:
        this.stage.isEndless
          ? Math.min(1, (this.sortedCorrect % 10) / 10)
          : this.stage.totalBags > 0
            ? Math.min(1, this.processedCount / this.stage.totalBags)
            : 0,
      feverActive: this.feverActive,
      finalRushActive: this.finalRushActive,
      slowMoCharge: Math.min(1, this.slowMoPoints / this.slowMoTarget),
      slowMoActive: this.slowMoTimer > 0,
      slowMoLeft: Math.max(0, Math.min(1, this.slowMoTimer / this.slowMoDuration)),
      twistActive,
      twistLabel,
      isEndless: Boolean(this.stage.isEndless),
      isBoss: Boolean(this.stage.isBoss),
      coinsEarnedSoFar: this.coinsEarned,
      hasContrabandOnBelt: this.bags.some(
        (b) => b.state === 'riding' && b.special === 'contraband',
      ),
      bannerText: this.bannerText,
      bannerTone: this.bannerTone,
      tags,
      beltSigns,
      popups: this.popups.map((p) => ({
        id: p.id,
        x: p.x,
        y: p.y,
        text: p.text,
        subtext: p.subtext,
        color: p.color,
      })),
      beltCount: this.sideBelts.length,
    });
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('keydown', this.keyHandler);
    this.renderer.dispose();
    if (el.parentElement) el.parentElement.removeChild(el);
  }
}
