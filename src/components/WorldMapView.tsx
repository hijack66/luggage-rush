import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Lock } from 'lucide-react';
import { AIRPORTS } from '../game/airports';
import { MapAirlinerSVG, MapLandmarkSVG } from '../game/mapLandmarks';
import { getSkinById } from '../game/skins';
import type { AirportStage, StageRecord } from '../game/types';
import { isLand, LAND_POLYS } from '../game/worldData';
import { CountryFlag } from './CountryFlag';

const MAP_W = 1600;
const MAP_H = 840;

export interface WorldMapHandle {
  zoomBy: (delta: number) => void;
  resetView: () => void;
}

interface WorldMapViewProps {
  selectedStage: number;
  unlockedStage: number;
  equippedSkin: string;
  stageRecords: Record<string, StageRecord>;
  onSelectStage: (stage: number) => void;
}

// Generous display offsets for dense European / Middle-East hubs so upright landmarks & rings never overlap!
const CITY_NUDGE: Record<string, [number, number]> = {
  london: [-60, -34],
  amsterdam: [40, -44],
  paris: [-2, 12],
  barcelona: [-48, 46],
  rome: [52, 34],
  istanbul: [4, -28],
  amman: [-22, -2],
  cairo: [-32, 48],
  riyadh: [6, 56],
  doha: [46, 20],
  dubai: [74, 40],
  tehran: [48, -26],
  seoul: [-22, -16],
  tokyo: [38, -2],
};

function projectToMap(lat: number, lon: number, id?: string): [number, number] {
  const x = ((lon + 172) / 352) * MAP_W;
  const clampedLat = Math.max(-56, Math.min(76, lat));
  const y = ((76 - clampedLat) / 132) * MAP_H;
  const nudge = id ? CITY_NUDGE[id] : undefined;
  return [x + (nudge?.[0] ?? 0), y + (nudge?.[1] ?? 0)];
}

interface MicroDot {
  x: number;
  y: number;
  pop: number;
  colorIdx: number;
}

export const WorldMapView = forwardRef<WorldMapHandle, WorldMapViewProps>(
  function WorldMapView(
    { selectedStage, unlockedStage, equippedSkin, stageRecords, onSelectStage },
    ref,
  ) {
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const dotCanvasRef = useRef<HTMLCanvasElement | null>(null);

    const [size, setSize] = useState({ w: 420, h: 860 });
    const [cam, setCam] = useState({ x: 860, y: 310, zoom: 1.55 });
    const targetCamRef = useRef({ x: 860, y: 310, zoom: 1.55 });
    const camRef = useRef({ x: 860, y: 310, zoom: 1.55 });

    // Static airliner glide state (ZERO rotation — always crisp upright side view!)
    const [planePos, setPlanePos] = useState<{ x: number; y: number; lift: number }>(() => {
      const [x, y] = projectToMap(AIRPORTS[0].lat, AIRPORTS[0].lon, AIRPORTS[0].id);
      return { x, y, lift: 0 };
    });
    const planeAnimRef = useRef({
      fromX: 0,
      fromY: 0,
      toX: 0,
      toY: 0,
      t: 1,
    });
    const prevStageRef = useRef(selectedStage);

    // Drag / pinch state
    const touchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());
    const lastPinchRef = useRef<number | null>(null);
    const lastDragRef = useRef<{ x: number; y: number } | null>(null);
    const movedDuringPointerRef = useRef(false);

    // Ultra-fine micro-dots inside every continent!
    const microDots = useMemo<MicroDot[]>(() => {
      const list: MicroDot[] = [];
      let idx = 0;
      for (let lat = -54; lat <= 74; lat += 4.2) {
        for (let lon = -168; lon <= 176; lon += 4.6) {
          if (!isLand(lat, lon)) continue;
          const [x, y] = projectToMap(lat, lon);
          list.push({ x, y, pop: 0, colorIdx: idx++ });
        }
      }
      return list;
    }, []);

    // Rounded continent SVG path strings with crisp borders
    const continentPaths = useMemo(() => {
      return LAND_POLYS.map((poly) =>
        poly
          .map(([lon, lat], idx) => {
            const [x, y] = projectToMap(lat, lon);
            return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(' ') + ' Z',
      );
    }, []);

    // Airport map coordinates
    const mapAirports = useMemo(() => {
      return AIRPORTS.map((ap) => {
        const [x, y] = projectToMap(ap.lat, ap.lon, ap.id);
        return { ap, x, y };
      });
    }, []);

    const skinColors = useMemo(() => getSkinById(equippedSkin).palettes.map((p) => p.main), [equippedSkin]);
    const skinColorsRef = useRef(skinColors);
    skinColorsRef.current = skinColors;

    const getMinZoom = (w: number, h: number) => Math.max(w / MAP_W, (h * 0.65) / MAP_H, 0.52);

    const clampTarget = (tx: number, ty: number, tz: number) => {
      const z = Math.max(getMinZoom(size.w, size.h), Math.min(2.8, tz));
      const x = Math.max(80, Math.min(MAP_W - 80, tx));
      const y = Math.max(60, Math.min(MAP_H - 60, ty));
      return { x, y, zoom: z };
    };

    // Expose zoom buttons to parent GlobeScreen
    useImperativeHandle(ref, () => ({
      zoomBy: (delta: number) => {
        const cur = targetCamRef.current;
        targetCamRef.current = clampTarget(cur.x, cur.y, cur.zoom + delta);
      },
      resetView: () => {
        const entry = mapAirports[Math.max(0, selectedStage - 1)];
        const idealZoom = size.w < 540 ? 1.48 : 1.15;
        targetCamRef.current = clampTarget(entry.x, entry.y + 40, idealZoom);
      },
    }));

    // Track viewport size
    useEffect(() => {
      if (!viewportRef.current) return;
      const ro = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect) return;
        setSize({ w: Math.max(1, rect.width), h: Math.max(1, rect.height) });
      });
      ro.observe(viewportRef.current);
      return () => ro.disconnect();
    }, []);

    // Glide camera & static white-and-blue airliner smoothly whenever selectedStage changes!
    useEffect(() => {
      const fromEntry = mapAirports[Math.max(0, prevStageRef.current - 1)];
      const toEntry = mapAirports[Math.max(0, selectedStage - 1)];
      prevStageRef.current = selectedStage;

      // Bias Y down so the landmark sits centered comfortably above the bottom stage card
      const idealZoom = size.w < 540 ? Math.max(targetCamRef.current.zoom, 1.18) : targetCamRef.current.zoom;
      targetCamRef.current = clampTarget(toEntry.x, toEntry.y + 110 / idealZoom, idealZoom);

      if (fromEntry.ap.stage === toEntry.ap.stage) {
        planeAnimRef.current = {
          fromX: toEntry.x,
          fromY: toEntry.y,
          toX: toEntry.x,
          toY: toEntry.y,
          t: 1,
        };
        setPlanePos({ x: toEntry.x, y: toEntry.y, lift: 0 });
      } else {
        planeAnimRef.current = {
          fromX: fromEntry.x,
          fromY: fromEntry.y,
          toX: toEntry.x,
          toY: toEntry.y,
          t: 0,
        };
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedStage, mapAirports]);

    // Lightweight 60fps animation loop for smooth camera glide, static airliner flight, & micro-dot ripples
    useEffect(() => {
      let raf = 0;
      let last = performance.now();

      const drawDots = () => {
        const canvas = dotCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, MAP_W, MAP_H);
        const palette = skinColorsRef.current;

        for (let i = 0; i < microDots.length; i++) {
          const d = microDots[i];
          const r = 1.65 + d.pop * 2.6;
          if (d.pop > 0.04) {
            ctx.fillStyle = palette[d.colorIdx % palette.length];
            ctx.globalAlpha = 0.45 + Math.min(0.5, d.pop * 0.6);
          } else {
            ctx.fillStyle = '#5daec4';
            ctx.globalAlpha = 0.34;
          }
          ctx.beginPath();
          ctx.arc(d.x, d.y - d.pop * 4.5, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };

      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        // Smooth camera easing
        const k = 1 - Math.exp(-dt * 7.5);
        const c = camRef.current;
        const t = targetCamRef.current;
        if (
          Math.abs(t.x - c.x) > 0.1 ||
          Math.abs(t.y - c.y) > 0.1 ||
          Math.abs(t.zoom - c.zoom) > 0.002
        ) {
          c.x += (t.x - c.x) * k;
          c.y += (t.y - c.y) * k;
          c.zoom += (t.zoom - c.zoom) * k;
          setCam({ x: c.x, y: c.y, zoom: c.zoom });
        }

        // Static airliner linear/arc glide (ZERO rotation!)
        const pa = planeAnimRef.current;
        if (pa.t < 1) {
          pa.t = Math.min(1, pa.t + dt * 0.92);
          const ease = pa.t < 0.5 ? 2 * pa.t * pa.t : 1 - Math.pow(-2 * pa.t + 2, 2) / 2;
          const x = pa.fromX + (pa.toX - pa.fromX) * ease;
          const y = pa.fromY + (pa.toY - pa.fromY) * ease;
          const lift = Math.sin(ease * Math.PI) * 34;
          setPlanePos({ x, y, lift });
        }

        // Decay micro-dot ripples smoothly
        let anyPop = false;
        for (let i = 0; i < microDots.length; i++) {
          const d = microDots[i];
          if (d.pop > 0.005) {
            d.pop = Math.max(0, d.pop - dt * 2.2);
            anyPop = true;
          }
        }
        if (anyPop || now < 1500) {
          drawDots();
        }
      };

      drawDots();
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [microDots]);

    const rippleAtScreen = (clientX: number, clientY: number) => {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      const c = camRef.current;
      const mx = (sx - size.w / 2) / c.zoom + c.x;
      const my = (sy - size.h / 2) / c.zoom + c.y;
      const radiusSq = 70 * 70;
      for (let i = 0; i < microDots.length; i++) {
        const d = microDots[i];
        const dx = d.x - mx;
        const dy = d.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < radiusSq) {
          const f = 1 - Math.sqrt(d2) / 70;
          d.pop = Math.min(1, Math.max(d.pop, f));
        }
      }
    };

    const handlePointerDown = (e: React.PointerEvent) => {
      touchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touchesRef.current.size === 2) {
        const pts = Array.from(touchesRef.current.values());
        lastPinchRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        lastDragRef.current = null;
        return;
      }
      lastDragRef.current = { x: e.clientX, y: e.clientY };
      movedDuringPointerRef.current = false;
      rippleAtScreen(e.clientX, e.clientY);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
      rippleAtScreen(e.clientX, e.clientY);
      if (touchesRef.current.has(e.pointerId)) {
        touchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touchesRef.current.size === 2) {
          const pts = Array.from(touchesRef.current.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (lastPinchRef.current !== null) {
            const delta = (dist - lastPinchRef.current) * 0.0045;
            const cur = targetCamRef.current;
            targetCamRef.current = clampTarget(cur.x, cur.y, cur.zoom + delta);
          }
          lastPinchRef.current = dist;
          return;
        }
      }
      if (!lastDragRef.current) return;
      const dx = e.clientX - lastDragRef.current.x;
      const dy = e.clientY - lastDragRef.current.y;
      if (Math.hypot(dx, dy) > 4) movedDuringPointerRef.current = true;
      lastDragRef.current = { x: e.clientX, y: e.clientY };
      const cur = targetCamRef.current;
      targetCamRef.current = clampTarget(cur.x - dx / cur.zoom, cur.y - dy / cur.zoom, cur.zoom);
    };

    const handlePointerUp = (e: React.PointerEvent) => {
      touchesRef.current.delete(e.pointerId);
      if (touchesRef.current.size < 2) lastPinchRef.current = null;
      if (touchesRef.current.size === 0) lastDragRef.current = null;
    };

    const handleWheel = (e: React.WheelEvent) => {
      const cur = targetCamRef.current;
      targetCamRef.current = clampTarget(cur.x, cur.y, cur.zoom - e.deltaY * 0.0014);
    };

    // Active flight dotted trail curve
    const pa = planeAnimRef.current;
    const arcPath =
      pa.fromX !== pa.toX || pa.fromY !== pa.toY
        ? `M ${pa.fromX} ${pa.fromY} Q ${(pa.fromX + pa.toX) / 2} ${
            Math.min(pa.fromY, pa.toY) - 48
          } ${pa.toX} ${pa.toY}`
        : '';

    const zoomedIn = cam.zoom >= 1.55;

    return (
      <div
        ref={viewportRef}
        className="world-map-viewport"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <div
          className="world-map-stage"
          style={{
            width: MAP_W,
            height: MAP_H,
            transform: `translate(${size.w / 2 - cam.x * cam.zoom}px, ${
              size.h / 2 - cam.y * cam.zoom
            }px) scale(${cam.zoom})`,
          }}
        >
          {/* Pastel Continent Polygons with Crisp Rounded Borders */}
          <svg
            className="world-map-svg"
            width={MAP_W}
            height={MAP_H}
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            aria-hidden="true"
          >
            {/* Subtle ocean wave dashes */}
            {[
              [180, 290], [260, 560], [640, 460], [520, 210],
              [1050, 540], [1340, 360], [1420, 620], [820, 690],
            ].map(([wx, wy], i) => (
              <path
                key={i}
                d={`M${wx} ${wy} q14 -7 28 0 t28 0`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.45"
              />
            ))}

            {/* Soft drop shadow underneath continents */}
            <g transform="translate(0, 7)" opacity="0.16">
              {continentPaths.map((d, i) => (
                <path key={`sh-${i}`} d={d} fill="#1b5d78" stroke="#1b5d78" strokeWidth="10" strokeLinejoin="round" />
              ))}
            </g>

            {/* Clean continent-colored landmasses with crisp coastline borders */}
            {continentPaths.map((d, i) => {
              // Subtle pastel palette differentiating continents while preserving bright playful identity
              const fill =
                i <= 3
                  ? '#ecf8ef' // North America & Caribbean (soft sage-mint)
                  : i === 4
                    ? '#f3f7e8' // South America (soft warm lime-cream)
                    : i <= 7
                      ? '#f2f0fb' // Europe, UK & Ireland (soft airy lavender-cream)
                      : i <= 9
                        ? '#fdf4e7' // Africa & Madagascar (soft warm sand-cream)
                        : i <= 16
                          ? '#eaf8f4' // Asia & Islands (fresh mint-cream)
                          : i <= 20
                            ? '#e7f5fa' // Australia, NZ & Oceania (soft aqua-cream)
                            : '#f0f7fb'; // Antarctica
              const stroke =
                i <= 3
                  ? '#5fa69f'
                  : i === 4
                    ? '#73a67d'
                    : i <= 7
                      ? '#7888b8'
                      : i <= 9
                        ? '#c49b6c'
                        : i <= 16
                          ? '#55a69b'
                          : '#589db8';
              return (
                <path
                  key={`land-${i}`}
                  d={d}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="4.6"
                  strokeLinejoin="round"
                />
              );
            })}

            {/* Subtle dashed regional / country border hints inside major continents */}
            {[
              // North America (Canada / US / Mexico hints)
              'M 185 215 L 445 215',
              'M 280 285 L 390 295',
              // South America
              'M 425 490 L 495 510 L 535 460',
              'M 445 585 L 545 605',
              // Europe / Middle East / Asia separation
              'M 785 205 L 820 260 L 795 295',
              'M 865 180 L 915 245 L 950 250',
              'M 950 250 L 985 335 L 1060 355',
              'M 1035 205 L 1160 225 L 1245 215',
              // Africa sub-regions
              'M 740 385 L 930 390',
              'M 855 390 L 875 515 L 925 545',
            ].map((bd, i) => (
              <path
                key={`bdr-${i}`}
                d={bd}
                fill="none"
                stroke="#64748b"
                strokeWidth="2.1"
                strokeDasharray="6 6"
                strokeLinecap="round"
                opacity="0.28"
              />
            ))}

            {/* Quiet uppercase continent names for clean geographical readability */}
            {[
              { x: 300, y: 175, label: 'NORTH AMERICA' },
              { x: 485, y: 545, label: 'SOUTH AMERICA' },
              { x: 830, y: 172, label: 'EUROPE' },
              { x: 840, y: 455, label: 'AFRICA' },
              { x: 1120, y: 195, label: 'ASIA' },
              { x: 1315, y: 635, label: 'OCEANIA' },
            ].map((c) => (
              <text
                key={c.label}
                x={c.x}
                y={c.y}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                letterSpacing="2.4"
                fill="#334155"
                opacity="0.28"
                style={{ fontFamily: 'var(--font-ui)', pointerEvents: 'none' }}
              >
                {c.label}
              </text>
            ))}

            {/* Subtle dotted flight route arc between previous & selected city */}
            {arcPath && (
              <path
                d={arcPath}
                fill="none"
                stroke="#2b82f6"
                strokeWidth="3.5"
                strokeDasharray="8 9"
                strokeLinecap="round"
                opacity="0.72"
              />
            )}
          </svg>

          {/* Ultra-fine micro-particle dot stippling canvas inside continents */}
          <canvas
            ref={dotCanvasRef}
            width={MAP_W}
            height={MAP_H}
            className="world-map-dots"
            aria-hidden="true"
          />

          {/* 30 Countries: Crisp Node Border Ring + Upright Side-Profile Famous Landmark! */}
          {mapAirports.map(({ ap, x, y }: { ap: AirportStage; x: number; y: number }) => {
            const isSelected = ap.stage === selectedStage;
            const isLocked = ap.stage > unlockedStage;
            const hasStars = (stageRecords[ap.id]?.stars ?? 0) > 0;
            const showLabel = isSelected || zoomedIn;
            const lmSize = isSelected ? 46 : zoomedIn ? 34 : 26;

            return (
              <button
                key={ap.id}
                className={`map-city-node ${isSelected ? 'selected' : isLocked ? 'locked' : 'unlocked'}`}
                style={{ left: x, top: y }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!movedDuringPointerRef.current) {
                    onSelectStage(ap.stage);
                  }
                }}
                aria-label={`${ap.city}, ${ap.country} ${isLocked ? '(Locked)' : '(Unlocked)'}`}
              >
                <span className="map-city-ring" aria-hidden="true">
                  <span className="map-landmark-holder">
                    <MapLandmarkSVG kind={ap.landmark} accent={ap.theme.towerTrim} size={lmSize} />
                  </span>
                  {!showLabel && (
                    <span className="map-ring-flag">
                      <CountryFlag flag={ap.flag} size={13} title={ap.country} />
                    </span>
                  )}
                </span>

                {showLabel && (
                  <span className={`map-city-pill ${isSelected ? 'selected' : ''}`}>
                    <CountryFlag flag={ap.flag} size={14} title={ap.country} />
                    <span>{ap.city}</span>
                    {isLocked && <Lock size={9} className="map-mini-lock" aria-hidden="true" />}
                    {hasStars && <span className="map-mini-star">★</span>}
                  </span>
                )}
              </button>
            );
          })}

          {/* Static Upright White & Blue Airliner with Cabin Windows (NO rotation!) */}
          <div
            className="map-airliner"
            style={{
              left: planePos.x,
              top: planePos.y - 62 - planePos.lift,
            }}
            aria-hidden="true"
          >
            <div
              className="map-airliner-shadow"
              style={{
                transform: `translate(-50%, ${planePos.lift + 54}px) scale(${
                  1 - planePos.lift / 110
                })`,
                opacity: 0.22 - planePos.lift / 220,
              }}
            />
            <MapAirlinerSVG width={58} />
          </div>
        </div>
      </div>
    );
  },
);
