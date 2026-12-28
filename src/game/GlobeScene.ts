import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { AIRPORTS } from './airports';
import { audio } from './audio';
import type { AirportStage, ProjectedGlobePin, StageRecord } from './types';
import { isLand, latLonToVec3Array } from './worldData';

const GLOBE_RADIUS = 2.16;

export interface GlobeSceneCallbacks {
  onPinsUpdate: (pins: ProjectedGlobePin[]) => void;
}

interface MiniBagItem {
  group: THREE.Group;
  normal: THREE.Vector3;
  baseRadius: number;
  pop: number;
  vel: number;
  phase: number;
  tiltSeed: number;
}

const BAG_COLORS = [
  '#3b7cff', // cobalt blue
  '#8b46f5', // vivid purple
  '#ff7f1f', // tangerine orange
  '#ff4287', // berry pink
  '#16c99b', // tropical mint
  '#ffcf2e', // sunny yellow
  '#ff5a5f', // coral red
  '#22b8cf', // bright aqua
];

const ACCENT_COLORS = ['#fffaf0', '#ffcf2e', '#ff6d1f', '#8dc0ff', '#ff9ec2', '#72efdd'];

let cachedToon: THREE.DataTexture | null = null;
function getToonGrad(): THREE.DataTexture {
  if (cachedToon) return cachedToon;
  const data = new Uint8Array([158, 158, 158, 255, 222, 222, 222, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedToon = tex;
  return tex;
}

const outlineMat = new THREE.MeshBasicMaterial({
  color: '#2a1f4d',
  side: THREE.BackSide,
});

function createSharedBagGeometries() {
  return {
    suitcaseBody: new RoundedBoxGeometry(0.145, 0.175, 0.085, 2, 0.025),
    suitcaseHandle: new THREE.BoxGeometry(0.068, 0.036, 0.03),
    backpackBody: new RoundedBoxGeometry(0.135, 0.175, 0.105, 2, 0.035),
    backpackPocket: new RoundedBoxGeometry(0.095, 0.08, 0.045, 2, 0.018),
    duffelBody: new THREE.CylinderGeometry(0.065, 0.065, 0.17, 8),
    duffelCap: new THREE.CylinderGeometry(0.067, 0.067, 0.028, 8),
    petBox: new RoundedBoxGeometry(0.14, 0.13, 0.11, 2, 0.026),
    petEar: new THREE.ConeGeometry(0.026, 0.055, 4),
  };
}

export class GlobeScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private globePivot: THREE.Group;
  private oceanSphere: THREE.Mesh;
  private oceanMat: THREE.MeshStandardMaterial;
  private atmosphereMat: THREE.MeshBasicMaterial;
  private clouds: THREE.Group[] = [];
  private miniBags: MiniBagItem[] = [];
  private pinMeshes: Map<number, THREE.Mesh> = new Map();
  private planeGroup: THREE.Group;
  private planeArcT = 1;
  private planeStart = new THREE.Vector3(0, 1, 0);
  private planeEnd = new THREE.Vector3(0, 1, 0);

  private targetQuat = new THREE.Quaternion();
  private currentQuat = new THREE.Quaternion();
  private userDragOffsetLat = 0;
  private userDragOffsetLon = 0;
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private lastPopSound = 0;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private invGlobeMat = new THREE.Matrix4();
  private localHit = new THREE.Vector3();

  private selectedStage = 1;
  private unlockedStage = 1;
  private stageRecords: Record<string, StageRecord> = {};
  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private callbacks: GlobeSceneCallbacks;
  private colorTargetOcean = new THREE.Color('#0d5e5f');
  private colorTargetAtmo = new THREE.Color('#64f3cf');

  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: GlobeSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    this.camera.position.set(0, 0.1, 7.1);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight('#ffffff', '#1b3a4b', 1.2);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight('#fffbe8', 1.45);
    dir.position.set(4, 6, 7);
    this.scene.add(dir);
    const rim = new THREE.DirectionalLight('#9ef6ff', 0.65);
    rim.position.set(-5, -2, 3);
    this.scene.add(rim);

    // Soft glowing halo
    this.atmosphereMat = new THREE.MeshBasicMaterial({
      color: '#64f3cf',
      transparent: true,
      opacity: 0.24,
      side: THREE.BackSide,
    });
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS * 1.13, 32, 32),
      this.atmosphereMat,
    );
    this.scene.add(atmo);

    this.globePivot = new THREE.Group();
    this.scene.add(this.globePivot);

    // Ocean core sphere
    this.oceanMat = new THREE.MeshStandardMaterial({
      color: '#0d5e5f',
      roughness: 0.5,
      metalness: 0.08,
    });
    this.oceanSphere = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS, 48, 48),
      this.oceanMat,
    );
    this.globePivot.add(this.oceanSphere);

    // Build colorful miniature 3D luggages, backpacks, duffels & pet boxes covering every continent!
    this.populateLuggageContinents();

    // Floating puffy clouds orbiting the globe
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.85,
      transparent: true,
      opacity: 0.88,
    });
    for (let i = 0; i < 12; i++) {
      const cloud = new THREE.Group();
      const puffs = 2 + (i % 2);
      for (let p = 0; p < puffs; p++) {
        const s = 0.08 + ((i * 17 + p * 7) % 10) * 0.01;
        const m = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 8), cloudMat);
        m.position.set((p - 0.5) * 0.12, (p % 2) * 0.035, 0);
        cloud.add(m);
      }
      const lat = ((i * 47) % 120) - 60;
      const lon = ((i * 73) % 360) - 180;
      const alt = GLOBE_RADIUS + 0.34 + (i % 3) * 0.08;
      const [cx, cy, cz] = latLonToVec3Array(lat, lon, alt);
      cloud.position.set(cx, cy, cz);
      cloud.lookAt(cx * 2, cy * 2, cz * 2);
      cloud.userData = { lat, lon, speed: 0.9 + (i % 4) * 0.35, alt };
      this.clouds.push(cloud);
      this.globePivot.add(cloud);
    }

    // Airport pins (raised cleanly above the luggage continents!)
    AIRPORTS.forEach((ap) => {
      const [px, py, pz] = latLonToVec3Array(ap.lat, ap.lon, GLOBE_RADIUS + 0.08);
      const pinGroup = new THREE.Group();
      pinGroup.position.set(px, py, pz);
      pinGroup.lookAt(px * 2, py * 2, pz * 2);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8),
        new THREE.MeshStandardMaterial({ color: '#fffdf8', roughness: 0.35 }),
      );
      stem.rotation.x = Math.PI / 2;
      stem.position.z = 0.17;
      pinGroup.add(stem);

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 14),
        new THREE.MeshStandardMaterial({
          color: '#b4a5d6',
          roughness: 0.25,
          metalness: 0.1,
        }),
      );
      head.position.z = 0.35;
      pinGroup.add(head);

      this.pinMeshes.set(ap.stage, head);
      this.globePivot.add(pinGroup);
    });

    // Cute miniature airplane arcing between selected airports
    this.planeGroup = this.buildMiniPlane();
    this.globePivot.add(this.planeGroup);
    const startAirport = AIRPORTS[0];
    const [sx, sy, sz] = latLonToVec3Array(startAirport.lat, startAirport.lon, GLOBE_RADIUS + 0.42);
    this.planeStart.set(sx, sy, sz);
    this.planeEnd.set(sx, sy, sz);
    this.planeGroup.position.set(sx, sy, sz);

    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointermove', this.onWindowPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.setSelectedStage(1, 1, {}, false);
    this.currentQuat.copy(this.targetQuat);
    this.globePivot.quaternion.copy(this.currentQuat);

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private populateLuggageContinents(): void {
    const geos = createSharedBagGeometries();
    const toon = getToonGrad();
    const colorMats = BAG_COLORS.map((c) => new THREE.MeshToonMaterial({ color: c, gradientMap: toon }));
    const accentMats = ACCENT_COLORS.map((c) => new THREE.MeshToonMaterial({ color: c, gradientMap: toon }));
    const darkMat = new THREE.MeshBasicMaterial({ color: '#2a1f4d' });

    const golden = Math.PI * (3 - Math.sqrt(5));
    const samples = 740;
    let placed = 0;

    for (let i = 0; i < samples; i++) {
      const y = 1 - (i / (samples - 1)) * 2;
      const lat = Math.asin(y) * (180 / Math.PI);
      const theta = golden * i;
      const lon = ((((theta * 180) / Math.PI) + 180) % 360 + 360) % 360 - 180;
      if (!isLand(lat, lon)) continue;

      const bagGroup = new THREE.Group();
      const mat = colorMats[placed % colorMats.length];
      const accent = accentMats[(placed * 3 + 1) % accentMats.length];
      const kind = placed % 4; // 0 suitcase, 1 backpack, 2 duffel, 3 pet box

      if (kind === 0) {
        const body = new THREE.Mesh(geos.suitcaseBody, mat);
        const outline = new THREE.Mesh(geos.suitcaseBody, outlineMat);
        outline.scale.setScalar(1.13);
        body.add(outline);
        const handle = new THREE.Mesh(geos.suitcaseHandle, darkMat);
        handle.position.set(0, 0.1, 0);
        body.add(handle);
        body.position.z = 0.042;
        bagGroup.add(body);
      } else if (kind === 1) {
        const body = new THREE.Mesh(geos.backpackBody, mat);
        const outline = new THREE.Mesh(geos.backpackBody, outlineMat);
        outline.scale.setScalar(1.13);
        body.add(outline);
        const pocket = new THREE.Mesh(geos.backpackPocket, accent);
        pocket.position.set(0, -0.028, 0.055);
        body.add(pocket);
        const topLoop = new THREE.Mesh(geos.suitcaseHandle, accent);
        topLoop.scale.set(0.65, 0.85, 0.9);
        topLoop.position.set(0, 0.098, 0);
        body.add(topLoop);
        body.position.z = 0.05;
        bagGroup.add(body);
      } else if (kind === 2) {
        const body = new THREE.Mesh(geos.duffelBody, mat);
        body.rotation.z = Math.PI / 2;
        const outline = new THREE.Mesh(geos.duffelBody, outlineMat);
        outline.scale.setScalar(1.14);
        body.add(outline);
        const capL = new THREE.Mesh(geos.duffelCap, accent);
        capL.position.y = 0.078;
        body.add(capL);
        const capR = capL.clone();
        capR.position.y = -0.078;
        body.add(capR);
        body.position.z = 0.058;
        bagGroup.add(body);
      } else {
        const body = new THREE.Mesh(geos.petBox, mat);
        const outline = new THREE.Mesh(geos.petBox, outlineMat);
        outline.scale.setScalar(1.13);
        body.add(outline);
        const earL = new THREE.Mesh(geos.petEar, accent);
        earL.position.set(-0.042, 0.088, 0);
        earL.rotation.z = 0.25;
        body.add(earL);
        const earR = earL.clone();
        earR.position.x = 0.042;
        earR.rotation.z = -0.25;
        body.add(earR);
        body.position.z = 0.05;
        bagGroup.add(body);
      }

      const [nx, ny, nz] = latLonToVec3Array(lat, lon, 1);
      const normal = new THREE.Vector3(nx, ny, nz).normalize();
      const baseRadius = GLOBE_RADIUS + 0.02;
      bagGroup.position.copy(normal).multiplyScalar(baseRadius);
      bagGroup.lookAt(normal.clone().multiplyScalar(5));
      bagGroup.rotateZ(((placed * 37) % 10 - 5) * 0.14);
      const baseScale = 1.15 + (placed % 3) * 0.1;
      bagGroup.scale.setScalar(baseScale);
      bagGroup.userData.baseScale = baseScale;

      this.globePivot.add(bagGroup);
      this.miniBags.push({
        group: bagGroup,
        normal,
        baseRadius,
        pop: 0,
        vel: 0,
        phase: placed * 0.43,
        tiltSeed: (placed % 2 === 0 ? 1 : -1) * 0.18,
      });
      placed++;
    }
  }

  private buildMiniPlane(): THREE.Group {
    const g = new THREE.Group();
    const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
    const red = new THREE.MeshStandardMaterial({ color: '#ef2c56', roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.24, 6, 10), white);
    body.rotation.x = Math.PI / 2;
    g.add(body);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.028, 0.095), white);
    wings.position.z = 0.02;
    g.add(wings);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.024, 0.065), red);
    tail.position.z = -0.12;
    g.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.12, 0.075), red);
    fin.position.set(0, 0.06, -0.12);
    g.add(fin);
    return g;
  }

  public triggerWaveImpulse(strength = 2.6): void {
    for (const mb of this.miniBags) {
      mb.vel += strength * (0.4 + Math.random() * 0.6);
    }
  }

  public setSelectedStage(
    stage: number,
    unlockedStage: number,
    stageRecords: Record<string, StageRecord>,
    animatePlane = true,
  ): void {
    const prevAirport = AIRPORTS[Math.max(0, this.selectedStage - 1)];
    this.selectedStage = stage;
    this.unlockedStage = unlockedStage;
    this.stageRecords = stageRecords;
    const ap: AirportStage = AIRPORTS[Math.max(0, stage - 1)];

    this.userDragOffsetLat = 0;
    this.userDragOffsetLon = 0;
    this.updateTargetQuat(ap.lat, ap.lon);
    this.colorTargetOcean.set(ap.theme.ocean);
    this.colorTargetAtmo.set(ap.theme.bgTop);

    // Subtle pop ripple when switching airports
    if (animatePlane) {
      this.triggerWaveImpulse(1.3);
    }

    const [sx, sy, sz] = latLonToVec3Array(prevAirport.lat, prevAirport.lon, GLOBE_RADIUS + 0.44);
    const [ex, ey, ez] = latLonToVec3Array(ap.lat, ap.lon, GLOBE_RADIUS + 0.44);
    this.planeStart.set(sx, sy, sz);
    this.planeEnd.set(ex, ey, ez);
    this.planeArcT = animatePlane && prevAirport.stage !== ap.stage ? 0 : 1;

    AIRPORTS.forEach((item) => {
      const head = this.pinMeshes.get(item.stage);
      if (!head) return;
      const mat = head.material as THREE.MeshStandardMaterial;
      const isLocked = item.stage > unlockedStage;
      const isSelected = item.stage === stage;
      if (isSelected) {
        mat.color.set('#ffcf2e');
        mat.emissive.set('#f59e0b');
        mat.emissiveIntensity = 0.6;
        head.scale.setScalar(1.35);
      } else if (isLocked) {
        mat.color.set('#7a7d99');
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
        head.scale.setScalar(0.85);
      } else {
        mat.color.set('#2ee6b8');
        mat.emissive.set('#0f766e');
        mat.emissiveIntensity = 0.3;
        head.scale.setScalar(1.1);
      }
    });
  }

  private updateTargetQuat(lat: number, lon: number): void {
    const [x, y, z] = latLonToVec3Array(lat, lon, 1);
    const v = new THREE.Vector3(x, y, z).normalize();
    const yaw = Math.atan2(v.x, v.z);
    const horiz = Math.sqrt(v.x * v.x + v.z * v.z);
    const pitch = Math.atan2(v.y, horiz);
    const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -yaw);
    const qPitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pitch - 0.08);
    this.targetQuat.multiplyQuaternions(qPitch, qYaw);
  }

  private popBagsAtPointer(clientX: number, clientY: number, strength = 4.2): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObject(this.oceanSphere, false);
    if (hits.length === 0) return;

    this.invGlobeMat.copy(this.globePivot.matrixWorld).invert();
    this.localHit.copy(hits[0].point).applyMatrix4(this.invGlobeMat).normalize();

    let poppedAny = false;
    for (const mb of this.miniBags) {
      const dot = mb.normal.dot(this.localHit);
      if (dot > 0.87) {
        const falloff = (dot - 0.87) / 0.13;
        mb.vel += strength * (0.45 + falloff * 0.9);
        poppedAny = true;
      }
    }

    if (poppedAny && performance.now() - this.lastPopSound > 160) {
      this.lastPopSound = performance.now();
      audio.playGlobeTick();
    }
  }

  private onPointerDown = (e: PointerEvent) => {
    this.isDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.popBagsAtPointer(e.clientX, e.clientY, 5.2);
  };

  private onPointerMove = (e: PointerEvent) => {
    // Gentle pop wave even on hover / light brush across the globe!
    this.popBagsAtPointer(e.clientX, e.clientY, this.isDragging ? 4.8 : 2.8);
  };

  private onWindowPointerMove = (e: PointerEvent) => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.userDragOffsetLon = Math.max(-90, Math.min(90, this.userDragOffsetLon - dx * 0.34));
    this.userDragOffsetLat = Math.max(-42, Math.min(42, this.userDragOffsetLat + dy * 0.25));
    const ap = AIRPORTS[Math.max(0, this.selectedStage - 1)];
    this.updateTargetQuat(
      Math.max(-70, Math.min(70, ap.lat + this.userDragOffsetLat)),
      ap.lon + this.userDragOffsetLon,
    );
  };

  private onPointerUp = () => {
    this.isDragging = false;
  };

  private resize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    // Center globe cleanly between the floating Luggage Rush logo at top and stage card at bottom!
    const aspect = w / h;
    if (aspect < 0.62) {
      this.camera.position.z = 8.4;
      this.camera.position.y = -0.35;
    } else if (aspect < 0.9) {
      this.camera.position.z = 7.4;
      this.camera.position.y = -0.2;
    } else {
      this.camera.position.z = 6.7;
      this.camera.position.y = -0.1;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private loop = (now: number) => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.04, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    // Smoothly rotate globe & blend colors
    this.currentQuat.slerp(this.targetQuat, 1 - Math.exp(-dt * 5.2));
    this.globePivot.quaternion.copy(this.currentQuat);
    this.oceanMat.color.lerp(this.colorTargetOcean, 1 - Math.exp(-dt * 4.5));
    this.atmosphereMat.color.lerp(this.colorTargetAtmo, 1 - Math.exp(-dt * 4.5));

    // Animate damped spring pop-up physics for every luggage & backpack on the continents!
    const stiffness = 120;
    const damping = 11.5;
    for (const mb of this.miniBags) {
      const accel = -stiffness * mb.pop - damping * mb.vel;
      mb.vel += accel * dt;
      mb.pop += mb.vel * dt;
      mb.pop = Math.max(-0.04, Math.min(0.42, mb.pop));

      const idleBreath = Math.sin(this.elapsed * 1.9 + mb.phase) * 0.012;
      const dist = mb.baseRadius + Math.max(0, mb.pop) + idleBreath;
      mb.group.position.copy(mb.normal).multiplyScalar(dist);
      const baseScale = mb.group.userData.baseScale as number;
      const popScale = baseScale * (1 + Math.max(0, mb.pop) * 1.15);
      mb.group.scale.setScalar(popScale);
    }

    // Drift puffy clouds gently
    for (const c of this.clouds) {
      c.userData.lon += dt * c.userData.speed;
      const [cx, cy, cz] = latLonToVec3Array(c.userData.lat, c.userData.lon, c.userData.alt);
      c.position.set(cx, cy, cz);
      c.lookAt(cx * 2, cy * 2, cz * 2);
    }

    // Animate plane along spherical arc
    if (this.planeArcT < 1) {
      this.planeArcT = Math.min(1, this.planeArcT + dt * 1.15);
      const t = this.planeArcT;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = new THREE.Vector3().copy(this.planeStart).lerp(this.planeEnd, ease);
      const lift = Math.sin(ease * Math.PI) * 0.68;
      p.normalize().multiplyScalar(GLOBE_RADIUS + 0.44 + lift);
      this.planeGroup.position.copy(p);
      const nextT = Math.min(1, ease + 0.05);
      const nextP = new THREE.Vector3().copy(this.planeStart).lerp(this.planeEnd, nextT);
      nextP.normalize().multiplyScalar(GLOBE_RADIUS + 0.44 + Math.sin(nextT * Math.PI) * 0.68);
      if (nextP.distanceToSquared(p) > 0.0001) {
        this.planeGroup.lookAt(nextP);
      }
    } else {
      const ap = AIRPORTS[Math.max(0, this.selectedStage - 1)];
      const [ex, ey, ez] = latLonToVec3Array(
        ap.lat + Math.sin(this.elapsed * 1.8) * 1.4,
        ap.lon + Math.cos(this.elapsed * 1.8) * 1.6,
        GLOBE_RADIUS + 0.52 + Math.sin(this.elapsed * 3.0) * 0.05,
      );
      this.planeGroup.position.set(ex, ey, ez);
      const [nx, ny, nz] = latLonToVec3Array(
        ap.lat + Math.sin(this.elapsed * 1.8 + 0.15) * 1.4,
        ap.lon + Math.cos(this.elapsed * 1.8 + 0.15) * 1.6,
        GLOBE_RADIUS + 0.52,
      );
      this.planeGroup.lookAt(nx, ny, nz);
    }

    this.renderer.render(this.scene, this.camera);
    this.projectPins();
  };

  private projectPins(): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return;

    const worldPos = new THREE.Vector3();
    const camPos = this.camera.position;
    const globeCenter = new THREE.Vector3(0, 0, 0);
    const pins: ProjectedGlobePin[] = [];
    const candidates: Array<ProjectedGlobePin & { dot: number }> = [];

    for (const ap of AIRPORTS) {
      const head = this.pinMeshes.get(ap.stage);
      if (!head) continue;
      head.getWorldPosition(worldPos);
      const normal = worldPos.clone().sub(globeCenter).normalize();
      const toCam = camPos.clone().sub(worldPos).normalize();
      const dot = normal.dot(toCam);
      const proj = worldPos.clone().project(this.camera);
      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;
      const isSelected = ap.stage === this.selectedStage;
      const inBounds = sx >= 58 && sx <= w - 58 && sy >= 145 && sy <= h - 270;

      candidates.push({
        stage: ap.stage,
        id: ap.id,
        city: ap.city,
        flag: ap.flag,
        x: sx,
        y: sy,
        dot,
        visible: (isSelected && dot > 0.1 && proj.z < 1) || (dot > 0.36 && proj.z < 1 && inBounds),
        locked: ap.stage > this.unlockedStage,
        selected: isSelected,
        stars: this.stageRecords[ap.id]?.stars ?? 0,
      });
    }

    candidates.sort((a, b) => (a.selected ? -1 : b.selected ? 1 : b.dot - a.dot));
    const placed: Array<{ x: number; y: number }> = [];
    for (const c of candidates) {
      if (!c.visible) {
        pins.push(c);
        continue;
      }
      const overlaps = placed.some(
        (p) => Math.abs(p.x - c.x) < 76 && Math.abs(p.y - c.y) < 30,
      );
      if (!c.selected && overlaps) {
        pins.push({ ...c, visible: false });
      } else {
        placed.push({ x: c.x, y: c.y });
        pins.push(c);
      }
    }

    this.callbacks.onPinsUpdate(pins);
  }

  public dispose(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointermove', this.onWindowPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.dispose();
    if (el.parentElement) el.parentElement.removeChild(el);
  }
}
