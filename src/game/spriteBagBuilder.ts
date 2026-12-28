import * as THREE from 'three';
import { resolvePropUrl, resolveSpriteUrl } from './assets/themes';
import type { SpecialKind } from './types';

export interface SpriteBagHandle {
  group: THREE.Group;
  spriteMesh: THREE.Mesh;
  beacon?: THREE.Mesh;
  halo?: THREE.Mesh;
}

const texLoader = new THREE.TextureLoader();
const textureCache = new Map<string, THREE.Texture>();
const aspectCache = new Map<string, { w: number; h: number }>();
const planeGeo = new THREE.PlaneGeometry(1, 1);
const shadowGeo = new THREE.CircleGeometry(0.62, 20);
const shadowMat = new THREE.MeshBasicMaterial({
  color: '#1b1d33',
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});

function getPngTexture(url: string, onDims?: (w: number, h: number) => void): THREE.Texture {
  const cached = textureCache.get(url);
  if (cached) {
    const dims = aspectCache.get(url);
    if (dims && onDims) onDims(dims.w, dims.h);
    return cached;
  }
  const tex = texLoader.load(url, (loaded) => {
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.minFilter = THREE.LinearMipmapLinearFilter;
    loaded.magFilter = THREE.LinearFilter;
    loaded.anisotropy = 8;
    loaded.needsUpdate = true;
    const img = loaded.image as HTMLImageElement | undefined;
    if (img && img.width > 0) {
      aspectCache.set(url, { w: img.width, h: img.height });
      if (onDims) onDims(img.width, img.height);
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(url, tex);
  return tex;
}

export function buildSpriteBag(spriteId: string, special: SpecialKind): SpriteBagHandle {
  const group = new THREE.Group();

  // Soft oval shadow right on the conveyor belt
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.06, 0.7, 1);
  shadow.position.y = 0.03;
  group.add(shadow);

  // Subtle special floor ring beneath the standee
  let halo: THREE.Mesh | undefined;
  if (special === 'vip') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.64, 0.82, 28),
      new THREE.MeshBasicMaterial({ color: '#ffcf2e', side: THREE.DoubleSide, transparent: true, opacity: 0.94 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  } else if (special === 'fragile') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.64, 0.8, 28),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  } else if (special === 'mystery') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.64, 0.8, 28),
      new THREE.MeshBasicMaterial({ color: '#a855f7', side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  } else if (special === 'contraband') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.64, 0.84, 28),
      new THREE.MeshBasicMaterial({ color: '#ef2c56', side: THREE.DoubleSide, transparent: true, opacity: 0.95 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  }

  const maxWorld = 1.44; // sized with generous headroom beneath the tall 2.22 emitter curtain!
  const spriteMat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
    color:
      special === 'contraband'
        ? '#ffd1db'
        : special === 'mystery'
          ? '#e8d5ff'
          : '#ffffff',
  });

  const spriteMesh = new THREE.Mesh(planeGeo, spriteMat);
  spriteMesh.scale.set(maxWorld * 0.9, maxWorld * 0.9, 1);
  spriteMesh.rotation.x = -0.58;
  spriteMesh.position.set(0, 0.62, 0);
  group.add(spriteMesh);

  const applyAspect = (iw: number, ih: number) => {
    if (!iw || !ih) return;
    if (iw >= ih) {
      const h = maxWorld * (ih / iw);
      spriteMesh.scale.set(maxWorld, h, 1);
      spriteMesh.position.y = h * 0.44;
    } else {
      const w = maxWorld * (iw / ih);
      spriteMesh.scale.set(w, maxWorld, 1);
      spriteMesh.position.y = maxWorld * 0.44;
    }
  };

  spriteMat.map = getPngTexture(resolveSpriteUrl(spriteId), applyAspect);
  spriteMat.needsUpdate = true;

  let beacon: THREE.Mesh | undefined;
  if (special === 'contraband') {
    beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 12),
      new THREE.MeshStandardMaterial({
        color: '#ff2e55',
        emissive: '#ff1e42',
        emissiveIntensity: 1.35,
        roughness: 0.2,
      }),
    );
    beacon.position.set(0, 1.24, 0.14);
    group.add(beacon);
  }

  return { group, spriteMesh, beacon, halo };
}

// Airport ground prop standee builder (sliced from the user's crisp airport props sheet!)
export function buildAirportProp(propId: string, maxWorld: number): THREE.Group {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(maxWorld * 0.62, maxWorld * 0.34, 1);
  shadow.position.y = 0.025;
  group.add(shadow);

  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(planeGeo, mat);
  mesh.scale.set(maxWorld, maxWorld, 1);
  mesh.rotation.x = -0.58;
  mesh.position.y = maxWorld * 0.4;
  group.add(mesh);

  const applyAspect = (iw: number, ih: number) => {
    if (!iw || !ih) return;
    if (iw >= ih) {
      const h = maxWorld * (ih / iw);
      mesh.scale.set(maxWorld, h, 1);
      mesh.position.y = h * 0.42;
      shadow.scale.set(maxWorld * 0.66, maxWorld * 0.32, 1);
    } else {
      const w = maxWorld * (iw / ih);
      mesh.scale.set(w, maxWorld, 1);
      mesh.position.y = maxWorld * 0.42;
      shadow.scale.set(w * 0.72, w * 0.36, 1);
    }
  };

  mat.map = getPngTexture(resolvePropUrl(propId), applyAspect);
  mat.needsUpdate = true;
  return group;
}

// Progressive pool of airport-owned items that must pass through the belt untouched!
export function pickAirportItemPropForStage(stageNum: number): string {
  const pool: string[] = ['prop_10', 'prop_3']; // Terminal plant, empty push trolley (Stage 1+)
  if (stageNum >= 4) pool.push('prop_6', 'prop_16'); // Queue stanchion, baggage scale
  if (stageNum >= 7) pool.push('prop_15', 'prop_20'); // Floor scrubber, safety cone cart
  if (stageNum >= 12) pool.push('prop_9', 'prop_7'); // Gate signpost, terminal bench
  if (stageNum >= 18) pool.push('prop_11', 'prop_17'); // Tug tractor, belt loader truck
  return pool[Math.floor(Math.random() * pool.length)];
}

export function buildAirportItemOnBelt(propId: string): SpriteBagHandle {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.06, 0.72, 1);
  shadow.position.y = 0.03;
  group.add(shadow);

  // Distinct cool slate-blue pass-through floor ring (visual cue: airport-owned, do NOT sort!)
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.66, 0.84, 24),
    new THREE.MeshBasicMaterial({
      color: '#475569',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    }),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.05;
  group.add(halo);

  const maxWorld = 1.46;
  const spriteMat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
  });
  const spriteMesh = new THREE.Mesh(planeGeo, spriteMat);
  spriteMesh.scale.set(maxWorld * 0.92, maxWorld * 0.92, 1);
  spriteMesh.rotation.x = -0.58;
  spriteMesh.position.set(0, 0.62, 0);
  group.add(spriteMesh);

  const applyAspect = (iw: number, ih: number) => {
    if (!iw || !ih) return;
    if (iw >= ih) {
      const h = maxWorld * (ih / iw);
      spriteMesh.scale.set(maxWorld, h, 1);
      spriteMesh.position.y = h * 0.44;
    } else {
      const w = maxWorld * (iw / ih);
      spriteMesh.scale.set(w, maxWorld, 1);
      spriteMesh.position.y = maxWorld * 0.44;
    }
  };

  spriteMat.map = getPngTexture(resolvePropUrl(propId), applyAspect);
  spriteMat.needsUpdate = true;

  return { group, spriteMesh, halo };
}

