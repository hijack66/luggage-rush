import * as THREE from 'three';
import { AIRPORTS } from './airports';
import { audio } from './audio';
import { buildLandmark } from './landmarks';
import { getSkinById } from './skins';
import type { AirportStage, ProjectedGlobePin, StageRecord } from './types';
import { isLand, latLonToVec3Array } from './worldData';

const GLOBE_RADIUS = 2.18;

export interface GlobeSceneCallbacks {
  onPinsUpdate: (pins: ProjectedGlobePin[]) => void;
}

interface DotState {
  normal: THREE.Vector3;
  basePos: THREE.Vector3;
  baseQuat: THREE.Quaternion;
  pop: number;
  vel: number;
  colorIdx: number;
  colored: boolean;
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
  private pinMeshes: Map<number, THREE.Mesh> = new Map();
  private landmarkGroups: Map<number, THREE.Group> = new Map();
  private activeArcGroup = new THREE.Group();
  private planeGroup: THREE.Group;
  private planeArcT = 1;
  private planeStart = new THREE.Vector3(0, 1, 0);
  private planeEnd = new THREE.Vector3(0, 1, 0);

  // Minimal clean soft-white continent dots that pop playfully in color when touched!
  private dotMesh!: THREE.InstancedMesh;
  private dots: DotState[] = [];
  private dummy = new THREE.Object3D();
  private tmpPos = new THREE.Vector3();
  private baseDotColor = new THREE.Color('#f4f7f8');
  private popColors: THREE.Color[] = [];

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

  // Smooth zoom state (wheel + pinch + buttons)
  private baseZoom = 7.6;
  private targetZoom = 7.6;
  private currentZoom = 7.6;
  private activeTouches: Map<number, { x: number; y: number }> = new Map();
  private lastPinchDist: number | null = null;

  private selectedStage = 1;
  private unlockedStage = 1;
  private stageRecords: Record<string, StageRecord> = {};
  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private callbacks: GlobeSceneCallbacks;
  private colorTargetOcean = new THREE.Color('#0d5e5f');
  private colorTargetAtmo = new THREE.Color('#64f3cf');
  private equippedSkinId = 'classic';
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: GlobeSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    this.camera.position.set(0, 0.1, 7.2);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight('#ffffff', '#1b3a4b', 1.25);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight('#fffbe8', 1.4);
    dir.position.set(4, 6, 7);
    this.scene.add(dir);
    const rim = new THREE.DirectionalLight('#9ef6ff', 0.55);
    rim.position.set(-5, -2, 3);
    this.scene.add(rim);

    // Subtle soft atmospheric glow
    this.atmosphereMat = new THREE.MeshBasicMaterial({
      color: '#64f3cf',
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide,
    });
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS * 1.09, 32, 32),
      this.atmosphereMat,
    );
    this.scene.add(atmo);

    this.globePivot = new THREE.Group();
    this.scene.add(this.globePivot);

    // Smooth matte minimal ocean sphere
    this.oceanMat = new THREE.MeshStandardMaterial({
      color: '#0d5e5f',
      roughness: 0.62,
      metalness: 0.04,
    });
    this.oceanSphere = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS, 48, 48),
      this.oceanMat,
    );
    this.globePivot.add(this.oceanSphere);

    this.applyParticleColors(this.equippedSkinId);
    this.buildMinimalDots();
    this.globePivot.add(this.activeArcGroup);

    // Only 5 tiny, airy floating clouds so the globe feels playful without clutter!
    const cloudMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.9,
      transparent: true,
      opacity: 0.72,
    });
    for (let i = 0; i < 5; i++) {
      const cloud = new THREE.Group();
      for (let p = 0; p < 2; p++) {
        const s = 0.062 + p * 0.018;
        const m = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 8), cloudMat);
        m.position.set((p - 0.5) * 0.09, p * 0.02, 0);
        cloud.add(m);
      }
      const lat = -42 + i * 22;
      const lon = -140 + i * 72;
      const alt = GLOBE_RADIUS + 0.3;
      const [cx, cy, cz] = latLonToVec3Array(lat, lon, alt);
      cloud.position.set(cx, cy, cz);
      cloud.lookAt(cx * 2, cy * 2, cz * 2);
      cloud.userData = { lat, lon, speed: 0.65 + (i % 3) * 0.25, alt };
      this.clouds.push(cloud);
      this.globePivot.add(cloud);
    }

    // All 30 unique countries: 1 airport marker + 1 tiny neat iconic 3D landmark per country!
    const upAxis = new THREE.Vector3(0, 1, 0);
    AIRPORTS.forEach((ap) => {
      const [px, py, pz] = latLonToVec3Array(ap.lat, ap.lon, GLOBE_RADIUS + 0.016);
      const normal = new THREE.Vector3(px, py, pz).normalize();

      // Tiny minimal dot pin flush on the globe
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.048, 10, 10),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35 }),
      );
      head.position.copy(normal).multiplyScalar(GLOBE_RADIUS + 0.032);
      this.pinMeshes.set(ap.stage, head);
      this.globePivot.add(head);

      // Unique miniature 3D country landmark standing neatly upright on the surface
      const lmWrap = new THREE.Group();
      lmWrap.position.copy(normal).multiplyScalar(GLOBE_RADIUS + 0.012);
      lmWrap.quaternion.setFromUnitVectors(upAxis, normal);

      const lm = buildLandmark(ap.landmark, ap.theme.towerTrim);
      lm.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = false;
          child.receiveShadow = false;
        }
      });
      lm.scale.setScalar(0.088);
      lmWrap.add(lm);
      this.landmarkGroups.set(ap.stage, lmWrap);
      this.globePivot.add(lmWrap);
    });

    // Cute miniature airplane curving between the previous & selected country
    this.planeGroup = this.buildMiniPlane();
    this.globePivot.add(this.planeGroup);
    const startAirport = AIRPORTS[0];
    const [sx, sy, sz] = latLonToVec3Array(startAirport.lat, startAirport.lon, GLOBE_RADIUS + 0.3);
    this.planeStart.set(sx, sy, sz);
    this.planeEnd.set(sx, sy, sz);
    this.planeGroup.position.set(sx, sy, sz);

    const el = this.renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointercancel', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: false });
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

  private buildMinimalDots(): void {
    const golden = Math.PI * (3 - Math.sqrt(5));
    const samples = 2400; // crisp, airy spacing — much cleaner than dense 4600!
    const coords: THREE.Vector3[] = [];

    for (let i = 0; i < samples; i++) {
      const y = 1 - (i / (samples - 1)) * 2;
      const lat = Math.asin(y) * (180 / Math.PI);
      const theta = golden * i;
      const lon = ((((theta * 180) / Math.PI) + 180) % 360 + 360) % 360 - 180;
      if (!isLand(lat, lon)) continue;
      const [x, py, z] = latLonToVec3Array(lat, lon, 1);
      coords.push(new THREE.Vector3(x, py, z).normalize());
    }

    const geo = new THREE.CircleGeometry(0.036, 8);
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    this.dotMesh = new THREE.InstancedMesh(geo, mat, coords.length);

    const lookHelper = new THREE.Object3D();
    this.dots = coords.map((normal, idx) => {
      const basePos = normal.clone().multiplyScalar(GLOBE_RADIUS + 0.014);
      lookHelper.position.copy(basePos);
      lookHelper.lookAt(normal.clone().multiplyScalar(5));
      const baseQuat = lookHelper.quaternion.clone();

      this.dummy.position.copy(basePos);
      this.dummy.quaternion.copy(baseQuat);
      this.dummy.scale.setScalar(1);
      this.dummy.updateMatrix();
      this.dotMesh.setMatrixAt(idx, this.dummy.matrix);
      this.dotMesh.setColorAt(idx, this.baseDotColor);

      return {
        normal,
        basePos,
        baseQuat,
        pop: 0,
        vel: 0,
        colorIdx: idx,
        colored: false,
      };
    });

    this.dotMesh.instanceMatrix.needsUpdate = true;
    if (this.dotMesh.instanceColor) this.dotMesh.instanceColor.needsUpdate = true;
    this.globePivot.add(this.dotMesh);
  }

  public applyParticleColors(skinId: string): void {
    this.equippedSkinId = skinId;
    const skin = getSkinById(skinId);
    this.popColors = skin.palettes.map((p) => new THREE.Color(p.main));
  }

  private drawSingleFlightArc(fromAp: AirportStage, toAp: AirportStage): void {
    while (this.activeArcGroup.children.length > 0) {
      this.activeArcGroup.remove(this.activeArcGroup.children[0]);
    }
    if (fromAp.stage === toAp.stage) return;

    const [ax, ay, az] = latLonToVec3Array(fromAp.lat, fromAp.lon, GLOBE_RADIUS + 0.04);
    const [bx, by, bz] = latLonToVec3Array(toAp.lat, toAp.lon, GLOBE_RADIUS + 0.04);
    const vA = new THREE.Vector3(ax, ay, az);
    const vB = new THREE.Vector3(bx, by, bz);
    const mid = vA.clone().add(vB).multiplyScalar(0.5);
    const dist = vA.distanceTo(vB);
    mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.14 + Math.min(0.42, dist * 0.15));
    const curve = new THREE.QuadraticBezierCurve3(vA, mid, vB);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
    const mat = new THREE.LineBasicMaterial({
      color: '#ffcf2e',
      transparent: true,
      opacity: 0.78,
    });
    this.activeArcGroup.add(new THREE.Line(geo, mat));
  }

  private buildMiniPlane(): THREE.Group {
    const g = new THREE.Group();
    const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
    const red = new THREE.MeshStandardMaterial({ color: '#ef2c56', roughness: 0.3 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.18, 6, 10), white);
    body.rotation.x = Math.PI / 2;
    g.add(body);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.075), white);
    wings.position.z = 0.02;
    g.add(wings);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.05), red);
    tail.position.z = -0.095;
    g.add(tail);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.055), red);
    fin.position.set(0, 0.045, -0.095);
    g.add(fin);
    return g;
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

    this.drawSingleFlightArc(prevAirport, ap);

    const [sx, sy, sz] = latLonToVec3Array(prevAirport.lat, prevAirport.lon, GLOBE_RADIUS + 0.3);
    const [ex, ey, ez] = latLonToVec3Array(ap.lat, ap.lon, GLOBE_RADIUS + 0.3);
    this.planeStart.set(sx, sy, sz);
    this.planeEnd.set(ex, ey, ez);
    this.planeArcT = animatePlane && prevAirport.stage !== ap.stage ? 0 : 1;

    AIRPORTS.forEach((item) => {
      const head = this.pinMeshes.get(item.stage);
      const isLocked = item.stage > unlockedStage;
      const isSelected = item.stage === stage;

      if (head) {
        const mat = head.material as THREE.MeshStandardMaterial;
        if (isSelected) {
          mat.color.set('#ffcf2e');
          mat.emissive.set('#f59e0b');
          mat.emissiveIntensity = 0.7;
          head.scale.setScalar(1.45);
        } else if (isLocked) {
          mat.color.set('#94a3b8');
          mat.emissive.set('#000000');
          mat.emissiveIntensity = 0;
          head.scale.setScalar(0.65);
        } else {
          mat.color.set('#2ee6b8');
          mat.emissive.set('#0f766e');
          mat.emissiveIntensity = 0.3;
          head.scale.setScalar(0.95);
        }
      }

      // Highlight the selected country's landmark boldly; keep others neat & subtle!
      const lm = this.landmarkGroups.get(item.stage);
      if (lm) {
        lm.scale.setScalar(isSelected ? 1.55 : isLocked ? 0.62 : 0.92);
      }
    });
  }

  public zoomBy(delta: number): void {
    this.targetZoom = Math.max(4.0, Math.min(9.5, this.targetZoom + delta));
  }

  public resetZoom(): void {
    this.targetZoom = this.baseZoom;
  }

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.zoomBy(e.deltaY * 0.0045);
  };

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

  private rippleDotsAt(clientX: number, clientY: number, strength = 2.0): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObject(this.oceanSphere, false);
    if (hits.length === 0) return;

    this.invGlobeMat.copy(this.globePivot.matrixWorld).invert();
    this.localHit.copy(hits[0].point).applyMatrix4(this.invGlobeMat).normalize();

    let hitAny = false;
    for (let i = 0; i < this.dots.length; i++) {
      const p = this.dots[i];
      const dot = p.normal.dot(this.localHit);
      if (dot > 0.91) {
        const falloff = (dot - 0.91) / 0.09;
        p.vel += strength * (0.4 + falloff * 0.95);
        if (!p.colored && this.popColors.length > 0) {
          p.colored = true;
          this.dotMesh.setColorAt(i, this.popColors[p.colorIdx % this.popColors.length]);
          if (this.dotMesh.instanceColor) this.dotMesh.instanceColor.needsUpdate = true;
        }
        hitAny = true;
      }
    }

    if (hitAny && this.isDragging && performance.now() - this.lastPopSound > 260) {
      this.lastPopSound = performance.now();
      audio.playGlobeTick();
    }
  }

  private onPointerDown = (e: PointerEvent) => {
    this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.activeTouches.size === 2) {
      const pts = Array.from(this.activeTouches.values());
      this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      this.isDragging = false;
      return;
    }
    this.isDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.rippleDotsAt(e.clientX, e.clientY, 2.4);
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.activeTouches.has(e.pointerId)) {
      this.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.activeTouches.size === 2) {
        const pts = Array.from(this.activeTouches.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDist !== null) {
          this.zoomBy((this.lastPinchDist - dist) * 0.015);
        }
        this.lastPinchDist = dist;
        return;
      }
    }
    this.rippleDotsAt(e.clientX, e.clientY, this.isDragging ? 2.2 : 1.35);
  };

  private onWindowPointerMove = (e: PointerEvent) => {
    if (!this.isDragging || this.activeTouches.size >= 2) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.userDragOffsetLon = Math.max(-100, Math.min(100, this.userDragOffsetLon - dx * 0.34));
    this.userDragOffsetLat = Math.max(-45, Math.min(45, this.userDragOffsetLat + dy * 0.25));
    const ap = AIRPORTS[Math.max(0, this.selectedStage - 1)];
    this.updateTargetQuat(
      Math.max(-70, Math.min(70, ap.lat + this.userDragOffsetLat)),
      ap.lon + this.userDragOffsetLon,
    );
  };

  private onPointerUp = (e?: PointerEvent) => {
    if (e) this.activeTouches.delete(e.pointerId);
    if (this.activeTouches.size < 2) this.lastPinchDist = null;
    if (this.activeTouches.size === 0) this.isDragging = false;
  };

  private resize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    const aspect = w / h;
    if (aspect < 0.62) {
      this.baseZoom = 8.4;
      this.camera.position.y = -0.35;
    } else if (aspect < 0.9) {
      this.baseZoom = 7.4;
      this.camera.position.y = -0.2;
    } else {
      this.baseZoom = 6.6;
      this.camera.position.y = -0.1;
    }
    this.targetZoom = this.baseZoom;
    this.currentZoom = this.baseZoom;
    this.camera.position.z = this.baseZoom;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private loop = (now: number) => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.04, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    this.currentQuat.slerp(this.targetQuat, 1 - Math.exp(-dt * 5.2));
    this.currentZoom += (this.targetZoom - this.currentZoom) * (1 - Math.exp(-dt * 7.5));
    this.camera.position.z = this.currentZoom;
    this.globePivot.quaternion.copy(this.currentQuat);
    this.oceanMat.color.lerp(this.colorTargetOcean, 1 - Math.exp(-dt * 4.5));
    this.atmosphereMat.color.lerp(this.colorTargetAtmo, 1 - Math.exp(-dt * 4.5));

    // When zoomed in, gently reveal surrounding country landmarks neatly!
    const zoomFactor = Math.max(0, Math.min(1, (this.baseZoom - this.currentZoom) / 3.4));
    this.landmarkGroups.forEach((lm, stageNum) => {
      const isSelected = stageNum === this.selectedStage;
      const isLocked = stageNum > this.unlockedStage;
      const base = isSelected ? 1.55 : isLocked ? 0.42 + zoomFactor * 0.48 : 0.72 + zoomFactor * 0.36;
      const s = lm.scale.x + (base - lm.scale.x) * (1 - Math.exp(-dt * 7.5));
      lm.scale.setScalar(s);
    });

    // Spring-ripple touched dots & gracefully fade them back to clean minimal white when settled!
    let dirty = false;
    let colorDirty = false;
    const stiffness = 92;
    const damping = 10.5;
    for (let i = 0; i < this.dots.length; i++) {
      const p = this.dots[i];
      if (Math.abs(p.pop) < 0.0008 && Math.abs(p.vel) < 0.002) {
        if (p.colored) {
          p.colored = false;
          this.dotMesh.setColorAt(i, this.baseDotColor);
          colorDirty = true;
        }
        continue;
      }
      dirty = true;
      const accel = -stiffness * p.pop - damping * p.vel;
      p.vel += accel * dt;
      p.pop += p.vel * dt;
      if (p.pop > 0.18) p.pop = 0.18;
      if (p.pop < -0.02) p.pop = -0.02;

      this.tmpPos.copy(p.normal).multiplyScalar(GLOBE_RADIUS + 0.014 + Math.max(0, p.pop));
      this.dummy.position.copy(this.tmpPos);
      this.dummy.quaternion.copy(p.baseQuat);
      this.dummy.scale.setScalar(1 + Math.max(0, p.pop) * 3.8);
      this.dummy.updateMatrix();
      this.dotMesh.setMatrixAt(i, this.dummy.matrix);
    }
    if (dirty) this.dotMesh.instanceMatrix.needsUpdate = true;
    if (colorDirty && this.dotMesh.instanceColor) this.dotMesh.instanceColor.needsUpdate = true;

    for (const c of this.clouds) {
      c.userData.lon += dt * c.userData.speed;
      const [cx, cy, cz] = latLonToVec3Array(c.userData.lat, c.userData.lon, c.userData.alt);
      c.position.set(cx, cy, cz);
      c.lookAt(cx * 2, cy * 2, cz * 2);
    }

    if (this.planeArcT < 1) {
      this.planeArcT = Math.min(1, this.planeArcT + dt * 1.2);
      const t = this.planeArcT;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = new THREE.Vector3().copy(this.planeStart).lerp(this.planeEnd, ease);
      const lift = Math.sin(ease * Math.PI) * 0.56;
      p.normalize().multiplyScalar(GLOBE_RADIUS + 0.3 + lift);
      this.planeGroup.position.copy(p);
      const nextT = Math.min(1, ease + 0.05);
      const nextP = new THREE.Vector3().copy(this.planeStart).lerp(this.planeEnd, nextT);
      nextP.normalize().multiplyScalar(GLOBE_RADIUS + 0.3 + Math.sin(nextT * Math.PI) * 0.56);
      if (nextP.distanceToSquared(p) > 0.0001) {
        this.planeGroup.lookAt(nextP);
      }
    } else {
      const ap = AIRPORTS[Math.max(0, this.selectedStage - 1)];
      const [ex, ey, ez] = latLonToVec3Array(
        ap.lat + Math.sin(this.elapsed * 1.8) * 1.2,
        ap.lon + Math.cos(this.elapsed * 1.8) * 1.4,
        GLOBE_RADIUS + 0.42 + Math.sin(this.elapsed * 3.0) * 0.04,
      );
      this.planeGroup.position.set(ex, ey, ez);
      const [nx, ny, nz] = latLonToVec3Array(
        ap.lat + Math.sin(this.elapsed * 1.8 + 0.15) * 1.2,
        ap.lon + Math.cos(this.elapsed * 1.8 + 0.15) * 1.4,
        GLOBE_RADIUS + 0.42,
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
    const candidates: Array<ProjectedGlobePin & { dot: number }> = [];
    const zoomedIn = this.currentZoom < this.baseZoom - 1.2;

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
      const inBounds = sx >= 58 && sx <= w - 58 && sy >= 120 && sy <= h - 300;

      candidates.push({
        stage: ap.stage,
        id: ap.id,
        city: ap.city,
        flag: ap.flag,
        x: sx,
        y: sy,
        dot,
        visible: (isSelected && dot > 0.12 && proj.z < 1) || (zoomedIn && dot > 0.52 && proj.z < 1 && inBounds),
        locked: ap.stage > this.unlockedStage,
        selected: isSelected,
        stars: this.stageRecords[ap.id]?.stars ?? 0,
      });
    }

    // Minimal & spotless: ONLY selected pill at default zoom; up to 2 far-apart neighbors when zoomed in!
    candidates.sort((a, b) => (a.selected ? -1 : b.selected ? 1 : b.dot - a.dot));
    const placed: Array<{ x: number; y: number }> = [];
    let count = 0;
    const maxLabels = zoomedIn ? 3 : 1;
    const pins: ProjectedGlobePin[] = [];

    for (const c of candidates) {
      if (!c.visible || (!c.selected && count >= maxLabels)) {
        pins.push({ ...c, visible: false });
        continue;
      }
      const overlaps = placed.some(
        (p) => Math.abs(p.x - c.x) < 104 && Math.abs(p.y - c.y) < 42,
      );
      if (!c.selected && overlaps) {
        pins.push({ ...c, visible: false });
      } else {
        placed.push({ x: c.x, y: c.y });
        count++;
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
    el.removeEventListener('pointercancel', this.onPointerUp);
    el.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('pointermove', this.onWindowPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.dispose();
    if (el.parentElement) el.parentElement.removeChild(el);
  }
}
