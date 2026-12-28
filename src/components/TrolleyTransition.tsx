import { useEffect, useRef } from 'react';
import { audio } from '../game/audio';
import { resolveSpriteUrl } from '../game/assets/themes';

interface TrolleyTransitionProps {
  active: boolean;
  label?: string;
}

// Rich vibrant collection of colorful luggage, backpacks, pet carriers, gifts & vacation gear
const CASCADE_SPRITE_IDS = [
  's1_0', 's1_1', 's1_2', 's1_3', 's1_5', 's1_6', 's1_8', 's1_10', 's1_12', 's1_15', 's1_18', 's1_21',
  's2_1', 's2_4', 's2_9', 's2_12', 's2_15', 's2_20', 's2_26', 's2_33', 's2_48a', 's2_48b', 's2_49',
  's3_0', 's3_4', 's3_8', 's3_12', 's3_16', 's3_22', 's3_30',
];

const POP_COLORS = ['#ff4069', '#ffcf2e', '#38bdf8', '#34d399', '#a78bfa', '#fb923c', '#ffffff'];

const imageCache = new Map<string, HTMLImageElement>();

function preloadCascadeSprites(): void {
  if (typeof window === 'undefined') return;
  CASCADE_SPRITE_IDS.forEach((id) => {
    if (imageCache.has(id)) return;
    const img = new Image();
    img.src = resolveSpriteUrl(id);
    imageCache.set(id, img);
  });
}

interface FallingBag {
  img: HTMLImageElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  size: number;
  angle: number;
  vAngle: number;
  squash: number; // elastic squash-and-stretch factor (>0 flattens wider/shorter)
  bounced: number;
  delay: number;
}

interface SparkPop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

// Joyful, energetic falling-luggage physics cascade:
// Colorful suitcases fall, bounce with squash-and-stretch, pop colorful sparkles,
// collide and pile up to cover the entire viewport, then cascade smoothly away!
export function TrolleyTransition({ active, label }: TrolleyTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    preloadCascadeSprites();
  }, []);

  useEffect(() => {
    if (!active) return;
    preloadCascadeSprites();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Dense staggered grid guarantees joyful full-screen coverage with zero dull gaps
    const cols = Math.max(4, Math.ceil(w / 84));
    const bagSize = Math.max(114, Math.min(172, (w / cols) * 1.44));
    const rows = Math.ceil(h / (bagSize * 0.56)) + 3;
    const bags: FallingBag[] = [];
    const sparks: SparkPop[] = [];

    const spawnBurst = (x: number, y: number, count = 4) => {
      for (let k = 0; k < count; k++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 75 + Math.random() * 165;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 65,
          r: 4 + Math.random() * 5,
          color: POP_COLORS[Math.floor(Math.random() * POP_COLORS.length)],
          life: 0,
          maxLife: 0.34 + Math.random() * 0.2,
        });
      }
    };

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col <= cols; col++) {
        const spriteId =
          CASCADE_SPRITE_IDS[
            (row * 7 + col * 5 + Math.floor(Math.random() * 7)) % CASCADE_SPRITE_IDS.length
          ];
        const img = imageCache.get(spriteId);
        if (!img) continue;
        const baseX =
          (col / cols) * w +
          (row % 2 === 0 ? -bagSize * 0.08 : bagSize * 0.16) +
          (Math.random() - 0.5) * 34;
        const spawnY = -bagSize * (0.75 + row * 0.44) - Math.random() * 55;
        bags.push({
          img,
          x: Math.max(-bagSize * 0.16, Math.min(w + bagSize * 0.16, baseX)),
          y: spawnY,
          vx: (Math.random() - 0.5) * 145,
          vy: 240 + Math.random() * 190,
          r: bagSize * 0.36,
          size: bagSize * (0.94 + Math.random() * 0.22),
          angle: (Math.random() - 0.5) * 0.9,
          vAngle: (Math.random() - 0.5) * 5.2,
          squash: 0,
          bounced: 0,
          delay: row * 0.036 + Math.random() * 0.028,
        });
      }
    }

    let raf = 0;
    const start = performance.now();
    let last = start;
    const DROP_START = 0.86; // lively pile stays fully covered during screen switch, then drops joyfully
    const GRAVITY = 3100;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const elapsed = (now - start) / 1000;
      const floorOpen = elapsed >= DROP_START;

      // Soft sky-blue to mint-teal curtain backdrop behind the piling suitcases
      const bgAlpha = !floorOpen
        ? Math.min(0.96, Math.max(0, (elapsed - 0.08) / 0.3))
        : Math.max(0, 0.96 * (1 - (elapsed - DROP_START) / 0.38));

      ctx.clearRect(0, 0, w, h);
      if (bgAlpha > 0.01) {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, `rgba(76, 196, 255, ${bgAlpha})`);
        grad.addColorStop(0.55, `rgba(98, 212, 248, ${bgAlpha})`);
        grad.addColorStop(1, `rgba(36, 207, 166, ${bgAlpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Physics update
      for (let i = 0; i < bags.length; i++) {
        const b = bags[i];
        if (elapsed < b.delay) continue;

        b.vy += GRAVITY * dt * (floorOpen ? 1.32 : 1.0);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.vAngle * dt;
        b.squash *= Math.exp(-dt * 12);

        // Soft side walls keep the playful pile neatly packed inside the phone screen
        if (b.x < b.r * 0.25) {
          b.x = b.r * 0.25;
          b.vx = Math.abs(b.vx) * 0.52;
        } else if (b.x > w - b.r * 0.25) {
          b.x = w - b.r * 0.25;
          b.vx = -Math.abs(b.vx) * 0.52;
        }

        // Lively elastic floor bounce before drop-away
        if (!floorOpen && b.y + b.r * 0.68 > h) {
          b.y = h - b.r * 0.68;
          if (Math.abs(b.vy) > 150 && b.bounced < 3) {
            const impact = Math.min(1, Math.abs(b.vy) / 920);
            audio.playLuggageBounce(impact);
            b.squash = Math.min(0.28, impact * 0.28);
            b.vy = -b.vy * 0.44;
            b.vx *= 0.74;
            b.vAngle += (Math.random() - 0.5) * 2.2;
            b.bounced++;
            if (b.bounced === 1 && sparks.length < 48) {
              spawnBurst(b.x, h - 18, 3);
            }
          } else {
            b.vy = 0;
            b.vx *= 0.72;
            b.vAngle *= 0.45;
          }
        }
      }

      // Pairwise playful collision + bounce transfer + sparkle pop
      if (!floorOpen) {
        for (let i = 0; i < bags.length; i++) {
          const a = bags[i];
          if (elapsed < a.delay) continue;
          for (let j = i + 1; j < bags.length; j++) {
            const b = bags[j];
            if (elapsed < b.delay) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = (a.r + b.r) * 0.74;
            const d2 = dx * dx + dy * dy;
            if (d2 > 0.1 && d2 < minDist * minDist) {
              const d = Math.sqrt(d2);
              const nx = dx / d;
              const ny = dy / d;
              const overlap = (minDist - d) * 0.5;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const relVy = b.vy - a.vy;
              if (Math.abs(relVy) > 170) {
                const kick = Math.min(1, Math.abs(relVy) / 900);
                a.vy = Math.min(a.vy, -Math.abs(relVy) * 0.24);
                b.vy = Math.max(b.vy, Math.abs(relVy) * 0.12);
                a.squash = Math.max(a.squash, kick * 0.18);
                b.squash = Math.max(b.squash, kick * 0.18);
                a.vAngle += nx * 1.4;
                b.vAngle -= nx * 1.4;
                audio.playLuggageBounce(kick * 0.55);
                if (sparks.length < 44 && Math.random() < 0.28) {
                  spawnBurst((a.x + b.x) / 2, (a.y + b.y) / 2, 2);
                }
              }
            }
          }
        }
      }

      // Draw suitcases with playful squash-and-stretch + crisp drop shadow
      for (let i = 0; i < bags.length; i++) {
        const b = bags[i];
        if (elapsed < b.delay || b.y > h + b.size) continue;
        if (!b.img.complete || b.img.naturalWidth === 0) continue;

        const aspect = b.img.naturalWidth / b.img.naturalHeight;
        const dw = aspect >= 1 ? b.size : b.size * aspect;
        const dh = aspect >= 1 ? b.size / aspect : b.size;
        const sx = 1 + b.squash;
        const sy = 1 - b.squash * 0.85;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.scale(sx, sy);
        ctx.shadowColor = 'rgba(15, 23, 42, 0.26)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(b.img, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      }

      // Draw cheerful landing sparkle pops
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.vy += 420 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  if (!active) return null;
  return (
    <div className="cascade-transition" aria-hidden="true">
      <canvas ref={canvasRef} className="cascade-canvas" />
      {label && <div className="trolley-label-pill cascade-label">{label}</div>}
    </div>
  );
}

export { TrolleyTransition as LuggageCascadeTransition };
