import * as THREE from 'three';
import type { SpecialKind } from './types';

export interface SpriteBagHandle {
  group: THREE.Group;
  spriteMesh: THREE.Mesh;
  beacon?: THREE.Mesh;
  halo?: THREE.Mesh;
}

const texLoader = new THREE.TextureLoader();
const textureCache = new Map<string, THREE.Texture>();
const planeGeo = new THREE.PlaneGeometry(1, 1);
const shadowGeo = new THREE.CircleGeometry(0.62, 20);
const shadowMat = new THREE.MeshBasicMaterial({
  color: '#1b1d33',
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});

function getSpriteTexture(spriteId: string): THREE.Texture {
  const cached = textureCache.get(spriteId);
  if (cached) return cached;
  const tex = texLoader.load(`./sprites/${spriteId}.webp`, (loaded) => {
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.minFilter = THREE.LinearMipmapLinearFilter;
    loaded.magFilter = THREE.LinearFilter;
    loaded.needsUpdate = true;
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(spriteId, tex);
  return tex;
}

export function buildSpriteBag(spriteId: string, special: SpecialKind): SpriteBagHandle {
  const group = new THREE.Group();

  // Crisp soft oval ground shadow right on the conveyor belt
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.1, 0.72, 1);
  shadow.position.y = 0.03;
  group.add(shadow);

  // Subtle special floor ring beneath the standee
  let halo: THREE.Mesh | undefined;
  if (special === 'vip') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.86, 28),
      new THREE.MeshBasicMaterial({ color: '#ffcf2e', side: THREE.DoubleSide, transparent: true, opacity: 0.92 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  } else if (special === 'fragile') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.84, 28),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  } else if (special === 'mystery') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.84, 28),
      new THREE.MeshBasicMaterial({ color: '#a855f7', side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  } else if (special === 'contraband') {
    halo = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 28),
      new THREE.MeshBasicMaterial({ color: '#ef2c56', side: THREE.DoubleSide, transparent: true, opacity: 0.95 }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.05;
    group.add(halo);
  }

  // Upright crisp 2.5D illustrated standee tilted toward the camera for perfect readability!
  const tex = getSpriteTexture(spriteId);
  const spriteMat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.06,
    side: THREE.DoubleSide,
    color:
      special === 'contraband'
        ? '#ffd1db'
        : special === 'mystery'
          ? '#e8d5ff'
          : '#ffffff',
  });

  const spriteMesh = new THREE.Mesh(planeGeo, spriteMat);
  spriteMesh.scale.set(1.52, 1.52, 1);
  // Slight backward tilt matches our high-angle conveyor camera (~35–42 deg)
  spriteMesh.rotation.x = -0.62;
  spriteMesh.position.set(0, 0.68, 0);
  group.add(spriteMesh);

  let beacon: THREE.Mesh | undefined;
  if (special === 'contraband') {
    beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      new THREE.MeshStandardMaterial({
        color: '#ff2e55',
        emissive: '#ff1e42',
        emissiveIntensity: 1.35,
        roughness: 0.2,
      }),
    );
    beacon.position.set(0, 1.28, 0.15);
    group.add(beacon);
  }

  // Resize standee cleanly to true image aspect ratio once texture loads
  const img = tex.image as HTMLImageElement | undefined;
  const applyAspect = (iw: number, ih: number) => {
    if (!iw || !ih) return;
    const maxWorld = 1.62;
    if (iw >= ih) {
      spriteMesh.scale.set(maxWorld, maxWorld * (ih / iw), 1);
      spriteMesh.position.y = (maxWorld * (ih / iw)) * 0.44;
    } else {
      spriteMesh.scale.set(maxWorld * (iw / ih), maxWorld, 1);
      spriteMesh.position.y = maxWorld * 0.44;
    }
  };
  if (img && img.width > 0) {
    applyAspect(img.width, img.height);
  } else {
    texLoader.load(`./sprites/${spriteId}.webp`, (loaded) => {
      const li = loaded.image as HTMLImageElement;
      applyAspect(li.width, li.height);
    });
  }

  return { group, spriteMesh, beacon, halo };
}
