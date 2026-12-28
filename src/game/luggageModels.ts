import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { BagModelKind, SpecialKind } from './types';

// Crisp 3-step toon shading gradient map so luggage looks like vibrant illustrated cel-shaded art!
let cachedToonGrad: THREE.DataTexture | null = null;
function getToonGradient(): THREE.DataTexture {
  if (cachedToonGrad) return cachedToonGrad;
  const data = new Uint8Array([
    155, 155, 155, 255,
    218, 218, 218, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedToonGrad = tex;
  return tex;
}

const OUTLINE_COLOR = '#2a1f4d'; // Iconic deep indigo-purple cartoon outline from the reference art!
const outlineMat = new THREE.MeshBasicMaterial({
  color: OUTLINE_COLOR,
  side: THREE.BackSide,
});

function toonMat(color: string): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradient(),
  });
}

function addOutline(mesh: THREE.Mesh, thickness = 1.075): void {
  const hull = new THREE.Mesh(mesh.geometry, outlineMat);
  hull.scale.setScalar(thickness);
  mesh.add(hull);
}

export interface BagVisualHandle {
  group: THREE.Group;
  beacon?: THREE.Mesh;
  halo?: THREE.Mesh;
  bodyMeshes: THREE.Mesh[];
}

// Directly inspired by the user's vibrant blue, purple, orange illustrated suitcases!
const ILLUSTRATED_PALETTES = [
  { main: '#3b7cff', rib: '#1e50c9', accent: '#ff6d1f', handle: '#2f2559', spec: '#8dc0ff' }, // Cobalt Blue + Orange latch
  { main: '#8b46f5', rib: '#5e23ba', accent: '#ffcf2e', handle: '#5929b8', spec: '#c99eff' }, // Vivid Purple + Lavender sheen
  { main: '#ff7f1f', rib: '#d95308', accent: '#ffdf38', handle: '#ff6200', spec: '#ffc166' }, // Tangerine Orange + Yellow
  { main: '#ff4287', rib: '#c81d60', accent: '#43e0c6', handle: '#342254', spec: '#ff9ec2' }, // Berry Pink + Mint
  { main: '#16c99b', rib: '#0b9170', accent: '#ff6d1f', handle: '#283655', spec: '#80f5d4' }, // Tropical Mint + Coral
  { main: '#ffbe1a', rib: '#d48d00', accent: '#8b46f5', handle: '#2a1f4d', spec: '#ffe78a' }, // Sunny Gold + Purple
];

const PET_STYLES = [
  {
    name: 'cat',
    fur: '#ff9f43',
    earInner: '#ff75b5',
    nose: '#ff4d88',
    box: '#3b7cff',
    rim: '#ffcf2e',
    roof: '#8dc0ff',
    latch: '#ff6d1f',
  },
  {
    name: 'puppy',
    fur: '#c98842',
    earInner: '#6e3f1d',
    nose: '#2a1f4d',
    box: '#ff4287',
    rim: '#ffe14d',
    roof: '#ff99be',
    latch: '#3b7cff',
  },
  {
    name: 'bunny',
    fur: '#ffffff',
    earInner: '#ff9ac6',
    nose: '#ff5d9e',
    box: '#16c99b',
    rim: '#ff99be',
    roof: '#8ef5d8',
    latch: '#8b46f5',
  },
  {
    name: 'panda',
    fur: '#fffdf8',
    earInner: '#2a1f4d',
    nose: '#2a1f4d',
    box: '#8b46f5',
    rim: '#43e0c6',
    roof: '#c89eff',
    latch: '#ffcf2e',
  },
];

export function buildLuggageModel(
  kind: BagModelKind,
  _tintColor: string,
  special: SpecialKind,
): BagVisualHandle {
  const group = new THREE.Group();
  const bodyMeshes: THREE.Mesh[] = [];
  const pal = ILLUSTRATED_PALETTES[Math.floor(Math.random() * ILLUSTRATED_PALETTES.length)];

  const mainColor =
    special === 'contraband'
      ? '#2f2447'
      : special === 'mystery'
        ? '#8b46f5'
        : pal.main;
  const accentColor = special === 'vip' ? '#ffcf2e' : pal.accent;

  const bodyMat = toonMat(mainColor);
  const ribMat = toonMat(special === 'contraband' ? '#1c152e' : pal.rib);
  const accentMat = toonMat(accentColor);
  const specMat = toonMat(special === 'contraband' ? '#57467a' : pal.spec);
  const handleMat = toonMat(pal.handle);
  const creamMat = toonMat('#fffaf0');
  const darkMat = toonMat(OUTLINE_COLOR);
  const goldMat = toonMat('#ffd036');

  const track = (m: THREE.Mesh, outline = true, thickness = 1.075) => {
    m.castShadow = true;
    m.receiveShadow = true;
    if (outline) addOutline(m, thickness);
    bodyMeshes.push(m);
    group.add(m);
  };

  if (special === 'contraband') {
    const crate = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.9, 0.94, 3, 0.14), bodyMat);
    crate.position.y = 0.52;
    track(crate, true, 1.07);

    const stripeMat = toonMat('#ef2c56');
    [-0.28, 0, 0.28].forEach((zOff) => {
      const stripe = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.15, 0.12, 2, 0.04), stripeMat);
      stripe.position.set(0, 0.52, zOff);
      group.add(stripe);
    });

    [
      [-0.5, 0.92, -0.4],
      [0.5, 0.92, -0.4],
      [-0.5, 0.92, 0.4],
      [0.5, 0.92, 0.4],
    ].forEach(([x, y, z]) => {
      const bump = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.2, 0.2, 2, 0.05), goldMat);
      bump.position.set(x, y, z);
      addOutline(bump, 1.12);
      group.add(bump);
    });

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 14, 14),
      new THREE.MeshStandardMaterial({
        color: '#ff2e55',
        emissive: '#ff1e42',
        emissiveIntensity: 1.2,
        roughness: 0.2,
      }),
    );
    beacon.position.y = 1.12;
    addOutline(beacon, 1.12);
    group.add(beacon);

    return { group, beacon, bodyMeshes };
  }

  switch (kind) {
    case 'suitcase': {
      // Chunky rounded cartoon suitcase modeled directly after the user's illustration!
      const variant = Math.random();
      const isHorizontal = variant < 0.35; // like the orange horizontal-ribbed case
      const caseGeo = isHorizontal
        ? new RoundedBoxGeometry(1.1, 0.8, 1.06, 4, 0.16)
        : new RoundedBoxGeometry(1.06, 0.78, 1.28, 4, 0.16);
      const caseMesh = new THREE.Mesh(caseGeo, bodyMat);
      caseMesh.position.y = 0.5;
      track(caseMesh, true, 1.075);

      // Glossy top-edge cartoon highlight band (like the bright rim highlights in photo-1.jpg!)
      const sheen = new THREE.Mesh(
        new RoundedBoxGeometry(0.18, 0.06, isHorizontal ? 0.74 : 0.94, 2, 0.03),
        specMat,
      );
      sheen.position.set(-0.32, 0.88, -0.02);
      group.add(sheen);

      // Bold recessed-look cartoon ribs (vertical or horizontal!)
      if (isHorizontal) {
        [-0.3, -0.1, 0.1, 0.3].forEach((zOff) => {
          const rib = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.07, 0.08, 2, 0.03), ribMat);
          rib.position.set(0, 0.89, zOff);
          group.add(rib);
        });
      } else {
        [-0.28, 0, 0.28].forEach((xOff) => {
          const rib = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.07, 0.9, 2, 0.03), ribMat);
          rib.position.set(xOff, 0.89, 0);
          group.add(rib);
        });
      }

      // Bright side clasp/latch (just like the orange latch on the blue case!)
      const latch = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.2, 0.24, 2, 0.04), accentMat);
      latch.position.set(-0.56, 0.52, 0.0);
      addOutline(latch, 1.14);
      group.add(latch);

      // Chunky contrasting corner accent stripe
      const latchR = latch.clone();
      latchR.position.x = 0.56;
      group.add(latchR);

      // Telescoping rounded cartoon handle (like the tall purple suitcase!)
      const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.38, 10), creamMat);
      poleL.rotation.x = Math.PI / 2;
      poleL.position.set(-0.22, 0.52, isHorizontal ? -0.64 : -0.76);
      track(poleL, true, 1.18);
      const poleR = poleL.clone();
      poleR.position.x = 0.22;
      track(poleR, true, 1.18);

      const grip = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.14, 0.16, 2, 0.06), handleMat);
      grip.position.set(0, 0.52, isHorizontal ? -0.84 : -0.96);
      track(grip, true, 1.1);

      // Chunky rounded cartoon wheels
      const wz = isHorizontal ? 0.36 : 0.44;
      [
        [-0.36, 0.14, wz],
        [0.36, 0.14, wz],
        [-0.36, 0.14, -wz],
        [0.36, 0.14, -wz],
      ].forEach(([x, y, z]) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), darkMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(x, y, z);
        track(w, false);
      });
      break;
    }

    case 'cat': {
      // Super colorful cartoon Pet Carrier with thick dark-purple outline & 4 adorable critters!
      const pet = PET_STYLES[Math.floor(Math.random() * PET_STYLES.length)];
      const boxMat = toonMat(special === 'mystery' ? '#8b46f5' : pet.box);
      const rimMat = toonMat(pet.rim);
      const roofMat = toonMat(pet.roof);
      const latchMat = toonMat(pet.latch);
      const furMat = toonMat(pet.fur);
      const earMat = toonMat(pet.earInner);

      const lower = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.52, 1.1, 4, 0.14), boxMat);
      lower.position.y = 0.32;
      track(lower, true, 1.075);

      const midRim = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.16, 1.18, 3, 0.06), rimMat);
      midRim.position.y = 0.56;
      track(midRim, true, 1.06);

      const upper = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.34, 1.02, 4, 0.12), roofMat);
      upper.position.y = 0.76;
      track(upper, true, 1.07);

      // Cute side clasp latches
      [-0.63, 0.63].forEach((sx) => {
        const l = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.22, 0.2, 2, 0.05), latchMat);
        l.position.set(sx, 0.56, 0);
        addOutline(l, 1.15);
        group.add(l);
      });

      // Front grate window
      const win = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.42, 0.08, 2, 0.04), darkMat);
      win.position.set(0, 0.46, 0.55);
      group.add(win);
      [-0.22, 0, 0.22].forEach((bx) => {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8), creamMat);
        bar.position.set(bx, 0.46, 0.59);
        group.add(bar);
      });

      // Big expressive peeking critter head!
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), furMat);
      head.position.set(0, 1.08, 0.05);
      track(head, true, 1.09);

      if (pet.name === 'bunny') {
        const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 8, 12), furMat);
        earL.position.set(-0.16, 1.46, 0.02);
        earL.rotation.z = 0.16;
        track(earL, true, 1.12);
        const earR = earL.clone();
        earR.position.x = 0.16;
        earR.rotation.z = -0.16;
        track(earR, true, 1.12);
        const inL = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 4, 8), earMat);
        inL.position.set(-0.16, 1.44, 0.09);
        inL.rotation.z = 0.16;
        group.add(inL);
        const inR = inL.clone();
        inR.position.x = 0.16;
        inR.rotation.z = -0.16;
        group.add(inR);
      } else if (pet.name === 'puppy') {
        const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 8, 10), earMat);
        earL.position.set(-0.31, 1.02, 0.05);
        earL.rotation.z = 0.42;
        track(earL, true, 1.12);
        const earR = earL.clone();
        earR.position.x = 0.31;
        earR.rotation.z = -0.42;
        track(earR, true, 1.12);
        const tongue = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.13, 0.06, 2, 0.04), toonMat('#ff4d88'));
        tongue.position.set(0.04, 0.91, 0.36);
        group.add(tongue);
      } else if (pet.name === 'panda') {
        const earL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), darkMat);
        earL.position.set(-0.24, 1.35, 0.03);
        track(earL, false);
        const earR = earL.clone();
        earR.position.x = 0.24;
        track(earR, false);
        const patchL = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), darkMat);
        patchL.scale.set(1, 1.2, 0.5);
        patchL.position.set(-0.12, 1.11, 0.33);
        group.add(patchL);
        const patchR = patchL.clone();
        patchR.position.x = 0.12;
        group.add(patchR);
      } else {
        const earL = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4), furMat);
        earL.position.set(-0.21, 1.34, 0.04);
        earL.rotation.z = 0.28;
        track(earL, true, 1.14);
        const earR = earL.clone();
        earR.position.x = 0.21;
        earR.rotation.z = -0.28;
        track(earR, true, 1.14);
        const inL = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 4), earMat);
        inL.position.set(-0.2, 1.33, 0.1);
        inL.rotation.z = 0.28;
        group.add(inL);
        const inR = inL.clone();
        inR.position.x = 0.2;
        inR.rotation.z = -0.28;
        group.add(inR);
      }

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), darkMat);
      eyeL.position.set(-0.11, 1.12, 0.36);
      group.add(eyeL);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.11;
      group.add(eyeR);
      const glintL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), creamMat);
      glintL.position.set(-0.095, 1.14, 0.4);
      group.add(glintL);
      const glintR = glintL.clone();
      glintR.position.x = 0.125;
      group.add(glintR);

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), toonMat(pet.nose));
      nose.position.set(0, 1.03, 0.38);
      group.add(nose);

      const cheekMat = toonMat('#ff85b3');
      const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), cheekMat);
      cheekL.scale.set(1.25, 0.65, 0.4);
      cheekL.position.set(-0.21, 1.04, 0.33);
      group.add(cheekL);
      const cheekR = cheekL.clone();
      cheekR.position.x = 0.21;
      group.add(cheekR);
      break;
    }

    case 'golf': {
      const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.39, 1.2, 16), bodyMat);
      bag.rotation.x = -0.95;
      bag.position.set(0, 0.56, 0.05);
      track(bag, true, 1.08);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.39, 0.26, 16), accentMat);
      band.rotation.x = -0.95;
      band.position.set(0, 0.5, 0.14);
      addOutline(band, 1.06);
      group.add(band);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 16), creamMat);
      rim.rotation.x = -0.95;
      rim.position.set(0, 0.87, -0.37);
      track(rim, true, 1.08);
      const coverColors = ['#ff4287', '#ffcf2e', '#3b7cff'];
      [-0.15, 0, 0.15].forEach((xOff, i) => {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8), creamMat);
        shaft.rotation.x = -0.95;
        shaft.position.set(xOff, 1.02 + i * 0.04, -0.58);
        group.add(shaft);
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 12), toonMat(coverColors[i]));
        pom.position.set(xOff + 0.02, 1.21 + i * 0.02, -0.78);
        addOutline(pom, 1.14);
        group.add(pom);
      });
      break;
    }

    case 'gift': {
      const box = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.86, 1.08, 3, 0.12), bodyMat);
      box.position.y = 0.49;
      track(box, true, 1.075);
      const lid = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.24, 1.18, 3, 0.08), accentMat);
      lid.position.y = 0.84;
      track(lid, true, 1.07);
      const rib1 = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.96, 0.2, 2, 0.04), creamMat);
      rib1.position.y = 0.5;
      group.add(rib1);
      const rib2 = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.96, 1.22, 2, 0.04), creamMat);
      rib2.position.y = 0.5;
      group.add(rib2);
      const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.07, 10, 18), goldMat);
      bowL.position.set(-0.18, 1.1, 0);
      bowL.rotation.set(0.3, 0, 0.6);
      track(bowL, true, 1.12);
      const bowR = bowL.clone();
      bowR.position.x = 0.18;
      bowR.rotation.z = -0.6;
      track(bowR, true, 1.12);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
      knot.position.set(0, 1.05, 0);
      addOutline(knot, 1.14);
      group.add(knot);
      break;
    }

    case 'surfboard': {
      const board = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.9, 10, 16), bodyMat);
      board.scale.set(1.0, 1.0, 0.34);
      board.rotation.x = Math.PI / 2;
      board.position.y = 0.46;
      track(board, true, 1.08);
      const wave1 = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.24, 0.3, 2, 0.06), accentMat);
      wave1.position.set(0, 0.48, -0.2);
      group.add(wave1);
      const wave2 = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.24, 0.2, 2, 0.06), creamMat);
      wave2.position.set(0, 0.48, 0.16);
      group.add(wave2);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 4), goldMat);
      fin.position.set(0, 0.64, 0.36);
      track(fin, true, 1.14);
      break;
    }

    case 'duffel':
    default: {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.2, 18), bodyMat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.y = 0.46;
      track(cyl, true, 1.08);
      [-0.58, 0.58].forEach((capX) => {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.16, 18), accentMat);
        cap.rotation.z = Math.PI / 2;
        cap.position.set(capX, 0.46, 0);
        track(cap, true, 1.08);
      });
      [-0.28, 0.28].forEach((xOff) => {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.055, 8, 22), creamMat);
        strap.rotation.y = Math.PI / 2;
        strap.position.set(xOff, 0.46, 0);
        group.add(strap);
      });
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 10, 18, Math.PI), handleMat);
      arc.position.set(0, 0.78, 0);
      track(arc, true, 1.12);
      break;
    }
  }

  let halo: THREE.Mesh | undefined;
  if (special === 'vip') {
    halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.07, 10, 28),
      new THREE.MeshStandardMaterial({
        color: '#ffcf33',
        emissive: '#f59e0b',
        emissiveIntensity: 0.75,
        roughness: 0.2,
      }),
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.15;
    group.add(halo);
  } else if (special === 'fragile') {
    halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.06, 8, 24),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.55,
        roughness: 0.25,
      }),
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.15;
    group.add(halo);
  } else if (special === 'mystery') {
    halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.8, 0.06, 8, 24),
      new THREE.MeshStandardMaterial({
        color: '#c4b5fd',
        emissive: '#7c3aed',
        emissiveIntensity: 0.65,
        roughness: 0.3,
      }),
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.15;
    group.add(halo);
  }

  return { group, halo, bodyMeshes };
}
