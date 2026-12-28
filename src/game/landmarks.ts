import * as THREE from 'three';
import type { LandmarkKind } from './types';

function toyMat(color: string, roughness = 0.45): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.08,
  });
}

function addShadows(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

export function buildLandmark(kind: LandmarkKind, trimColor: string): THREE.Group {
  const g = new THREE.Group();
  const baseMat = toyMat('#f2ead8', 0.65);
  const creamMat = toyMat('#fffaf0', 0.4);
  const trimMat = toyMat(trimColor, 0.38);
  const darkMat = toyMat('#243041', 0.45);
  const goldMat = toyMat('#ffd046', 0.3);

  // Subtle plinth pad
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 2.0), baseMat);
  plinth.position.y = 0.11;
  g.add(plinth);

  switch (kind) {
    case 'azadi': {
      // Iconic stylized Azadi Tower inspired by the Tehran video
      const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.6), creamMat);
      leftLeg.position.set(-0.68, 1.1, 0);
      leftLeg.rotation.z = -0.22;
      g.add(leftLeg);

      const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.6), creamMat);
      rightLeg.position.set(0.68, 1.1, 0);
      rightLeg.rotation.z = 0.22;
      g.add(rightLeg);

      const crown = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 0.65), creamMat);
      crown.position.set(0, 2.3, 0);
      g.add(crown);

      const arch = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.95, 4), trimMat);
      arch.position.set(0, 1.18, 0.28);
      arch.rotation.y = Math.PI / 4;
      g.add(arch);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.2, 0.62), trimMat);
      cap.position.set(0, 2.82, 0);
      g.add(cap);

      for (let i = -2; i <= 2; i++) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.08), darkMat);
        slot.position.set(i * 0.16, 2.25, 0.34);
        g.add(slot);
      }
      break;
    }

    case 'burj': {
      const tiers = [
        { r: 0.72, h: 0.9, y: 0.65 },
        { r: 0.56, h: 0.9, y: 1.45 },
        { r: 0.42, h: 0.9, y: 2.2 },
        { r: 0.28, h: 0.85, y: 2.95 },
        { r: 0.14, h: 0.8, y: 3.6 },
      ];
      tiers.forEach((t, idx) => {
        const m = new THREE.Mesh(
          new THREE.CylinderGeometry(t.r * 0.78, t.r, t.h, 6),
          idx % 2 === 0 ? creamMat : trimMat,
        );
        m.position.y = t.y;
        g.add(m);
      });
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.07, 1.0, 6), goldMat);
      spire.position.y = 4.35;
      g.add(spire);
      break;
    }

    case 'galata': {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.66, 2.1, 14), creamMat);
      body.position.y = 1.25;
      g.add(body);
      const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.62, 0.25, 14), trimMat);
      balcony.position.y = 2.25;
      g.add(balcony);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.66, 1.25, 14), darkMat);
      roof.position.y = 2.98;
      g.add(roof);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
      finial.position.y = 3.66;
      g.add(finial);
      break;
    }

    case 'pyramid': {
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.1, 4), toyMat('#f2c14e', 0.55));
      pyr.position.set(-0.2, 1.25, 0);
      pyr.rotation.y = Math.PI / 4;
      g.add(pyr);

      const pyr2 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.25, 4), toyMat('#e3a73b', 0.58));
      pyr2.position.set(0.68, 0.82, 0.25);
      pyr2.rotation.y = Math.PI / 4;
      g.add(pyr2);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 4), goldMat);
      cap.position.set(-0.2, 2.08, 0);
      cap.rotation.y = Math.PI / 4;
      g.add(cap);
      break;
    }

    case 'eiffel': {
      const iron = toyMat('#d95a6f', 0.42);
      const base = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.5, 4), iron);
      base.position.y = 0.95;
      base.rotation.y = Math.PI / 4;
      g.add(base);
      const deck1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 1.0), creamMat);
      deck1.position.y = 1.45;
      g.add(deck1);
      const mid = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.35, 4), iron);
      mid.position.y = 2.1;
      mid.rotation.y = Math.PI / 4;
      g.add(mid);
      const deck2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.52), creamMat);
      deck2.position.y = 2.55;
      g.add(deck2);
      const top = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.25, 4), goldMat);
      top.position.y = 3.22;
      top.rotation.y = Math.PI / 4;
      g.add(top);
      break;
    }

    case 'bigben': {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.4, 0.92), toyMat('#e8d4b0', 0.5));
      tower.position.y = 1.4;
      g.add(tower);
      const clockBox = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.72, 1.04), creamMat);
      clockBox.position.y = 2.6;
      g.add(clockBox);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 16), goldMat);
      face.rotation.x = Math.PI / 2;
      face.position.set(0, 2.6, 0.54);
      g.add(face);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.15, 4), darkMat);
      roof.position.y = 3.5;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      break;
    }

    case 'hallgrim': {
      for (let i = -3; i <= 3; i++) {
        const h = 2.7 - Math.abs(i) * 0.45;
        const col = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, h, 0.58),
          Math.abs(i) === 0 ? trimMat : creamMat,
        );
        col.position.set(i * 0.27, h / 2 + 0.2, 0);
        g.add(col);
      }
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 4), creamMat);
      spire.position.set(0, 3.3, 0);
      spire.rotation.y = Math.PI / 4;
      g.add(spire);
      break;
    }

    case 'empire': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.0, 0.95), toyMat('#cbd5e1', 0.42));
      base.position.y = 0.7;
      g.add(base);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.9, 0.72), creamMat);
      body.position.y = 2.0;
      g.add(body);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.55, 8), trimMat);
      top.position.y = 3.15;
      g.add(top);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.9, 6), goldMat);
      ant.position.y = 3.8;
      g.add(ant);
      break;
    }

    case 'sugarloaf': {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), toyMat('#3aa856', 0.65));
      hill.scale.set(1.0, 1.25, 0.85);
      hill.position.y = 0.7;
      g.add(hill);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.15, 8), creamMat);
      body.position.y = 2.45;
      g.add(body);
      const arms = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 0.16), creamMat);
      arms.position.y = 2.82;
      g.add(arms);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), goldMat);
      head.position.y = 3.12;
      g.add(head);
      break;
    }

    case 'opera': {
      const shellConfigs = [
        { x: -0.58, s: 0.95, ry: 0.2 },
        { x: 0.0, s: 1.25, ry: 0.1 },
        { x: 0.62, s: 0.82, ry: -0.15 },
      ];
      shellConfigs.forEach((sc) => {
        const shell = new THREE.Mesh(
          new THREE.ConeGeometry(0.55 * sc.s, 1.45 * sc.s, 6),
          creamMat,
        );
        shell.position.set(sc.x, 0.75 * sc.s, 0);
        shell.rotation.z = -0.3;
        shell.rotation.y = sc.ry;
        g.add(shell);
      });
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.5), trimMat);
      strip.position.y = 0.22;
      g.add(strip);
      break;
    }

    case 'marina': {
      [-0.7, 0, 0.7].forEach((x) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.25, 0.56), creamMat);
        leg.position.set(x, 1.32, 0);
        g.add(leg);
      });
      const boat = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, 0.82), trimMat);
      boat.position.set(0, 2.58, 0);
      g.add(boat);
      const pool = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.45), toyMat('#38bdf8', 0.2));
      pool.position.set(0, 2.77, 0);
      g.add(pool);
      break;
    }

    case 'tokyotower': {
      const base = new THREE.Mesh(new THREE.ConeGeometry(0.92, 2.1, 4), toyMat('#ff3b5c', 0.38));
      base.position.y = 1.25;
      base.rotation.y = Math.PI / 4;
      g.add(base);
      const band1 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 0.82), creamMat);
      band1.position.y = 1.65;
      g.add(band1);
      const upper = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.5, 4), toyMat('#ff3b5c', 0.38));
      upper.position.y = 2.65;
      upper.rotation.y = Math.PI / 4;
      g.add(upper);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.9, 6), creamMat);
      ant.position.y = 3.7;
      g.add(ant);
      break;
    }
  }

  addShadows(g);
  return g;
}
