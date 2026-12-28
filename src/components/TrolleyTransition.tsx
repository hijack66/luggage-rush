import { useEffect, useRef } from 'react';
import { audio } from '../game/audio';
import { resolveSpriteUrl } from '../game/assets/themes';

interface TrolleyTransitionProps {
  active: boolean;
  label?: string;
}

// Curated vibrant mix of existing crisp luggage sprites for falling-pile transitions
const CASCADE_SPRITE_IDS = [
  's1_0', 's1_1', 's1_3', 's1_5', 's1_8', 's1_12', 's1_15', 's1_21',
  's2_1', 's2_4', 's2_9', 's2_15', 's2_20', 's2_33', 's2_48a', 's2_48b',
  's2_49', 's3_0', 's3_4', 's3_8', 's3_16', 's3_22',
];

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
  bounced: number;
  settled: boolean;
  delay: number;
}

// Replaces old horizontal trolley rows with a playful physics cascade where
// colorful suitcases fall, bounce, collide, pile up to cover the screen, then drop away!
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

    // Spawn enough overlapping suitcases arranged in staggered rows so the pile covers 100% of screen
    const cols = Math.max(4, Math.ceil(w / 92));
    const bagSize = Math.max(108, Math.min(165, (w / cols) * 1.38));
    const rows = Math.ceil(h / (bagSize * 0.62)) + 2;
    const bags: FallingBag[] = [];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col <= cols; col++) {
        const spriteId = CASCADE_SPRITE_IDS[(row * 5 + col * 3 + Math.floor(Math.random() * 4)) % CASCADE_SPRITE_IDS.length];
        const img = imageCache.get(spriteId);
        if (!img) continue;
        const baseX = (col / cols) * w + (row % 2 === 0 ? 0 : bagSize * 0.18) + (Math.random() - 0.5) * 32;
        const spawnY = -bagSize * (0.8 + row * 0.48) - Math.random() * 65;
        bags.push({
          img,
          x: Math.max(-bagSize * 0.18, Math.min(w + bagSize * 0.18, baseX)),
          y: spawnY,
          vx: (Math.random() - 0.5) * 90,
          vy: 180 + Math.random() * 140,
          r: bagSize * 0.36,
          size: bagSize * (0.94 + Math.random() * 0.18),
          angle: (Math.random() - 0.5) * 0.75,
          vAngle: (Math.random() - 0.5) * 3.8,
          bounced: 0,
          settled: false,
          delay: row * 0.042 + Math.random() * 0.035,
        });
      }
    }

    let raf = 0;
    const start = performance.now();
    let last = start;
    const DROP_START = 0.78; // pile stays full over switch, then cascades off bottom!
    const GRAVITY = 2800;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const elapsed = (now - start) / 1000;
      const floorOpen = elapsed >= DROP_START;

      // Subtle solid backdrop fading in as bags fill the viewport so zero gaps peek through
      const bgAlpha = !floorOpen
        ? Math.min(0.96, Math.max(0, (elapsed - 0.12) / 0.34))
        : Math.max(0, 0.96 * (1 - (elapsed - DROP_START) / 0.38));

      ctx.clearRect(0, 0, w, h);
      if (bgAlpha > 0.01) {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, `rgba(76, 196, 255, ${bgAlpha})`);
        grad.addColorStop(1, `rgba(36, 207, 166, ${bgAlpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Physics step
      for (let i = 0; i < bags.length; i++) {
        const b = bags[i];
        if (elapsed < b.delay) continue;

        b.vy += GRAVITY * dt * (floorOpen ? 1.25 : 1.0);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.vAngle * dt;

        // Soft horizontal walls keep the pile packed neatly on screen
        if (b.x < b.r * 0.25) {
          b.x = b.r * 0.25;
          b.vx = Math.abs(b.vx) * 0.45;
        } else if (b.x > w - b.r * 0.25) {
          b.x = w - b.r * 0.25;
          b.vx = -Math.abs(b.vx) * 0.45;
        }

        // Floor bounce before exit phase
        if (!floorOpen && b.y + b.r * 0.72 > h) {
          b.y = h - b.r * 0.72;
          if (Math.abs(b.vy) > 160 && b.bounced < 2) {
            audio.playLuggageBounce(Math.min(1, Math.abs(b.vy) / 950));
            b.vy = -b.vy * 0.38;
            b.vx *= 0.72;
            b.vAngle *= 0.55;
            b.bounced++;
          } else {
            b.vy = 0;
            b.vx *= 0.7;
            b.vAngle *= 0.5;
            b.settled = true;
          }
        }
      }

      // Simple playful pairwise circle collision so bags bump & stack organically!
      if (!floorOpen) {
        for (let i = 0; i < bags.length; i++) {
          const a = bags[i];
          if (elapsed < a.delay) continue;
          for (let j = i + 1; j < bags.length; j++) {
            const b = bags[j];
            if (elapsed < b.delay) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = (a.r + b.r) * 0.76;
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

              // Transfer playful bump momentum vertically
              const relVy = b.vy - a.vy;
              if (ny > 0.35 && relVy < -140) {
                a.vy = -Math.abs(relVy) * 0.22;
                b.vy = Math.abs(relVy) * 0.08;
                audio.playLuggageBounce(0.35);
              }
            }
          }
        }
      }

      // Draw suitcases with soft drop shadow
      for (let i = 0; i < bags.length; i++) {
        const b = bags[i];
        if (elapsed < b.delay || b.y > h + b.size) continue;
        if (!b.img.complete || b.img.naturalWidth === 0) continue;

        const aspect = b.img.naturalWidth / b.img.naturalHeight;
        const dw = aspect >= 1 ? b.size : b.size * aspect;
        const dh = aspect >= 1 ? b.size / aspect : b.size;

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(b.img, -dw / 2, -dh / 2, dw, dh);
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
