import type { LandmarkKind } from './types';

const STROKE = '#2a1f4d';

export function MapAirlinerSVG({ width = 68 }: { width?: number }) {
  const height = Math.round(width * 0.44);
  return (
    <svg width={width} height={height} viewBox="0 0 110 48" aria-hidden="true">
      {/* Blue rear tail fin */}
      <path
        d="M14 25 L6 7 L19 7 L29 22 Z"
        fill="#2b82f6"
        stroke={STROKE}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Back wing tip */}
      <path
        d="M46 21 L54 13 L63 14 L56 22 Z"
        fill="#1f6ae0"
        stroke={STROKE}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* White fuselage body */}
      <path
        d="M10 28 C10 22 16 19 25 19 H80 C93 19 104 24 104 29 C104 33 95 36 82 36 H22 C14 36 10 33 10 28 Z"
        fill="#ffffff"
        stroke={STROKE}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Blue airline belly stripe */}
      <path
        d="M14 31 H99 C96 34 89 35.5 82 35.5 H22 C18 35.5 15 33.5 14 31 Z"
        fill="#2b82f6"
      />
      {/* Cockpit windshield */}
      <path d="M86 22 C92 22 97 24 99 27 H86 Z" fill="#1e3a5f" />
      {/* Tiny crisp cabin windows */}
      {[30, 38, 46, 54, 62, 70, 78].map((wx) => (
        <rect key={wx} x={wx} y="24" width="5" height="4.2" rx="1.6" fill="#2b528c" />
      ))}
      {/* Main front wing (blue + white trim) */}
      <path
        d="M42 31 L62 31 L48 43 L37 42 Z"
        fill="#3b94ff"
        stroke={STROKE}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Little engine pod */}
      <rect
        x="48"
        y="34"
        width="13"
        height="5.5"
        rx="2.6"
        fill="#e2e8f0"
        stroke={STROKE}
        strokeWidth="2.1"
      />
    </svg>
  );
}

export function MapLandmarkSVG({
  kind,
  accent,
  size = 44,
}: {
  kind: LandmarkKind;
  accent: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {renderLandmarkShape(kind, accent)}
    </svg>
  );
}

function renderLandmarkShape(kind: LandmarkKind, accent: string) {
  switch (kind) {
    case 'azadi':
      return (
        <>
          <path d="M10 42 L17 18 H31 L38 42 H31 L27 28 Q24 23 21 28 L17 42 Z" fill="#fffaf0" stroke={STROKE} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M19 18 V11 H29 V18" fill={accent} stroke={STROKE} strokeWidth="2.2" />
          <path d="M21 42 Q24 31 27 42 Z" fill={accent} />
        </>
      );
    case 'burj':
      return (
        <>
          <path d="M24 3 V14" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M21 14 H27 L29 22 H19 Z" fill={accent} stroke={STROKE} strokeWidth="2.2" />
          <path d="M18 22 H30 L32 31 H16 Z" fill="#fffaf0" stroke={STROKE} strokeWidth="2.2" />
          <path d="M14 31 H34 L36 42 H12 Z" fill="#7dd3fc" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
        </>
      );
    case 'galata':
      return (
        <>
          <rect x="17" y="21" width="14" height="21" rx="2" fill="#f5e6cc" stroke={STROKE} strokeWidth="2.4" />
          <rect x="15" y="18" width="18" height="4" rx="1.5" fill={accent} stroke={STROKE} strokeWidth="2" />
          <path d="M16 18 L24 5 L32 18 Z" fill="#475569" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="24" cy="5" r="2" fill="#ffcf2e" />
        </>
      );
    case 'pearl':
      return (
        <>
          <ellipse cx="24" cy="40" rx="15" ry="4" fill="#38bdf8" stroke={STROKE} strokeWidth="2.2" />
          <path d="M12 37 Q8 18 21 18 Q21 30 12 37 Z" fill="#fffaf0" stroke={STROKE} strokeWidth="2.3" />
          <path d="M36 37 Q40 18 27 18 Q27 30 36 37 Z" fill="#fffaf0" stroke={STROKE} strokeWidth="2.3" />
          <circle cx="24" cy="28" r="8" fill="#ffffff" stroke={STROKE} strokeWidth="2.4" />
          <circle cx="21" cy="25" r="2" fill="#bae6fd" />
        </>
      );
    case 'kingdom':
      return (
        <>
          <path d="M14 42 V11 H20 V19 Q24 23 28 19 V11 H34 V42 Z" fill="#e0f2fe" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="18" y="11" width="12" height="3.5" rx="1" fill="#ffcf2e" stroke={STROKE} strokeWidth="1.8" />
          <rect x="20" y="25" width="8" height="17" fill={accent} opacity="0.65" />
        </>
      );
    case 'petra':
      return (
        <>
          <rect x="9" y="11" width="30" height="31" rx="2" fill="#e07a5f" stroke={STROKE} strokeWidth="2.5" />
          <path d="M13 18 L24 11 L35 18 Z" fill="#c95b40" stroke={STROKE} strokeWidth="2" />
          <circle cx="24" cy="10" r="3" fill="#ffcf2e" stroke={STROKE} strokeWidth="1.6" />
          {[14, 20, 28, 34].map((x) => (
            <line key={x} x1={x} y1="20" x2={x} y2="41" stroke="#fff3e0" strokeWidth="2.6" />
          ))}
          <rect x="21" y="31" width="6" height="11" fill={STROKE} />
        </>
      );
    case 'pyramid':
      return (
        <>
          <path d="M5 41 L20 12 L35 41 Z" fill="#f7c948" stroke={STROKE} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M20 12 L35 41 H23 Z" fill="#d99b1f" opacity="0.7" />
          <path d="M22 41 L33 21 L44 41 Z" fill="#ffd966" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M17.2 17.5 L20 12 L22.8 17.5 Z" fill="#fff8d6" />
        </>
      );
    case 'hassan':
      return (
        <>
          <rect x="9" y="26" width="22" height="16" rx="2" fill="#fffaf0" stroke={STROKE} strokeWidth="2.4" />
          <path d="M8 26 H32 L28 21 H12 Z" fill="#14b885" stroke={STROKE} strokeWidth="2" />
          <rect x="27" y="10" width="11" height="32" rx="1.5" fill="#fffaf0" stroke={STROKE} strokeWidth="2.5" />
          <path d="M26 10 L32.5 4 L39 10 Z" fill="#14b885" stroke={STROKE} strokeWidth="2" />
        </>
      );
    case 'kilimanjaro':
      return (
        <>
          <path d="M5 41 L21 12 L37 41 Z" fill="#64748b" stroke={STROKE} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M14 24 L21 12 L28 24 L24 21 L21 25 L18 21 Z" fill="#ffffff" stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="36" y1="41" x2="36" y2="29" stroke="#7c4d2e" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="36" cy="27" rx="8" ry="3.5" fill="#47b856" stroke={STROKE} strokeWidth="2" />
        </>
      );
    case 'tablemountain':
      return (
        <>
          <path d="M6 41 L12 20 H36 L42 41 Z" fill="#64748b" stroke={STROKE} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="11" y="18" width="26" height="5" rx="2" fill="#47c46b" stroke={STROKE} strokeWidth="2.2" />
          <ellipse cx="26" cy="14" rx="9" ry="3.5" fill="#ffffff" stroke={STROKE} strokeWidth="1.8" />
        </>
      );
    case 'zuma':
      return (
        <>
          <path d="M8 41 C8 20 15 11 24 11 C33 11 40 20 40 41 Z" fill="#a8734d" stroke={STROKE} strokeWidth="2.6" />
          <path d="M16 41 C16 26 20 18 25 18 C29 18 32 24 32 41 Z" fill="#855433" opacity="0.55" />
          <circle cx="11" cy="39" r="5" fill="#22c55e" stroke={STROKE} strokeWidth="2" />
          <circle cx="37" cy="39" r="5" fill="#22c55e" stroke={STROKE} strokeWidth="2" />
        </>
      );
    case 'obelisk':
      return (
        <>
          <rect x="16" y="37" width="16" height="5" rx="1" fill={accent} stroke={STROKE} strokeWidth="2.2" />
          <path d="M19 37 V11 Q24 4 29 11 V37 Z" fill="#dfd0b2" stroke={STROKE} strokeWidth="2.5" />
          {[16, 22, 28, 33].map((y) => (
            <line key={y} x1="21" y1={y} x2="27" y2={y} stroke="#8f7958" strokeWidth="2.2" />
          ))}
        </>
      );
    case 'eiffel':
      return (
        <>
          <path d="M11 42 Q20 28 22 6 H26 Q28 28 37 42 H30 Q24 27 18 42 Z" fill="#e0566b" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="15" y="29" width="18" height="3.5" rx="1" fill="#ffcf2e" stroke={STROKE} strokeWidth="1.8" />
          <rect x="18" y="19" width="12" height="3" rx="1" fill="#fffaf0" stroke={STROKE} strokeWidth="1.6" />
          <line x1="24" y1="6" x2="24" y2="2" stroke={STROKE} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'bigben':
      return (
        <>
          <rect x="18" y="16" width="12" height="26" rx="1" fill="#e8cfa0" stroke={STROKE} strokeWidth="2.4" />
          <path d="M17 16 L24 4 L31 16 Z" fill="#334155" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="24" cy="23" r="4.5" fill="#fffdf8" stroke={STROKE} strokeWidth="2" />
          <line x1="24" y1="23" x2="24" y2="20" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="24" y1="23" x2="26.5" y2="23" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'colosseum':
      return (
        <>
          <rect x="7" y="19" width="34" height="22" rx="4" fill="#ecd5b4" stroke={STROKE} strokeWidth="2.5" />
          <path d="M7 19 H26 L41 25 V27 H7 Z" fill="#d9be96" opacity="0.55" />
          {[12, 20, 28, 35].map((x) => (
            <g key={x}>
              <rect x={x - 2} y="24" width="4" height="5" rx="2" fill={STROKE} />
              <rect x={x - 2} y="32" width="4" height="6" rx="2" fill={STROKE} />
            </g>
          ))}
        </>
      );
    case 'sagrada':
      return (
        <>
          <rect x="10" y="25" width="28" height="17" rx="2" fill="#edd3ae" stroke={STROKE} strokeWidth="2.3" />
          <path d="M12 25 L15 9 L18 25 Z" fill="#fff3dc" stroke={STROKE} strokeWidth="2" />
          <path d="M19 25 L22 5 L25 25 Z" fill="#f5c488" stroke={STROKE} strokeWidth="2" />
          <path d="M25 25 L28 5 L31 25 Z" fill="#f5c488" stroke={STROKE} strokeWidth="2" />
          <path d="M31 25 L34 10 L37 25 Z" fill="#fff3dc" stroke={STROKE} strokeWidth="2" />
          <circle cx="22" cy="5" r="1.8" fill={accent} />
          <circle cx="28" cy="5" r="1.8" fill="#ffcf2e" />
        </>
      );
    case 'windmill':
      return (
        <>
          <path d="M16 42 L20 17 H28 L32 42 Z" fill="#e06f48" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M19 17 Q24 9 29 17 Z" fill="#334155" stroke={STROKE} strokeWidth="2" />
          <g transform="translate(24 19) rotate(40)">
            <rect x="-2" y="-16" width="4" height="32" rx="1" fill="#fffaf0" stroke={STROKE} strokeWidth="1.6" />
            <rect x="-16" y="-2" width="32" height="4" rx="1" fill="#fffaf0" stroke={STROKE} strokeWidth="1.6" />
          </g>
          <circle cx="24" cy="19" r="3" fill="#ffcf2e" stroke={STROKE} strokeWidth="1.6" />
        </>
      );
    case 'hallgrim':
      return (
        <>
          {[
            { x: 9, h: 14 },
            { x: 14, h: 20 },
            { x: 19, h: 27 },
            { x: 24, h: 36 },
            { x: 29, h: 27 },
            { x: 34, h: 20 },
            { x: 39, h: 14 },
          ].map((c, i) => (
            <rect
              key={c.x}
              x={c.x - 2.6}
              y={42 - c.h}
              width="5.2"
              height={c.h}
              rx="1"
              fill={i === 3 ? accent : '#fffdf8'}
              stroke={STROKE}
              strokeWidth="1.9"
            />
          ))}
        </>
      );
    case 'empire':
      return (
        <>
          <line x1="24" y1="3" x2="24" y2="12" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="19" y="12" width="10" height="7" rx="1.5" fill="#ffcf2e" stroke={STROKE} strokeWidth="2" />
          <rect x="15" y="19" width="18" height="23" rx="1.5" fill="#cbd5e1" stroke={STROKE} strokeWidth="2.4" />
          <rect x="11" y="30" width="26" height="12" rx="1.5" fill="#94a3b8" stroke={STROKE} strokeWidth="2.2" />
          <line x1="24" y1="22" x2="24" y2="40" stroke="#fffdf8" strokeWidth="2" />
        </>
      );
    case 'cntower':
      return (
        <>
          <line x1="24" y1="3" x2="24" y2="14" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M21 42 L22.5 14 H25.5 L27 42 Z" fill="#f1f5f9" stroke={STROKE} strokeWidth="2.3" />
          <ellipse cx="24" cy="18" rx="9" ry="4" fill={accent} stroke={STROKE} strokeWidth="2.2" />
          <ellipse cx="24" cy="13.5" rx="4.5" ry="2.2" fill="#fffdf8" stroke={STROKE} strokeWidth="1.8" />
        </>
      );
    case 'chichen':
      return (
        <>
          <rect x="6" y="35" width="36" height="6" rx="1" fill="#d9c29c" stroke={STROKE} strokeWidth="2.2" />
          <rect x="10" y="29" width="28" height="6" rx="1" fill="#e5d0ad" stroke={STROKE} strokeWidth="2.1" />
          <rect x="14" y="23" width="20" height="6" rx="1" fill="#d9c29c" stroke={STROKE} strokeWidth="2" />
          <rect x="18" y="15" width="12" height="8" rx="1" fill="#fff3dc" stroke={STROKE} strokeWidth="2" />
          <path d="M21 41 L22.5 23 H25.5 L27 41 Z" fill={accent} stroke={STROKE} strokeWidth="1.6" />
        </>
      );
    case 'machupicchu':
      return (
        <>
          <path d="M18 41 L30 9 L43 41 Z" fill="#2ea85d" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M5 41 L17 18 L30 41 Z" fill="#4cc973" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="11" y="31" width="16" height="3.2" rx="1" fill="#ded2b8" stroke={STROKE} strokeWidth="1.5" />
          <rect x="14" y="36" width="20" height="3.2" rx="1" fill="#ded2b8" stroke={STROKE} strokeWidth="1.5" />
        </>
      );
    case 'sugarloaf':
      return (
        <>
          <path d="M9 42 Q24 14 39 42 Z" fill="#34b358" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="24" y1="24" x2="24" y2="9" stroke={STROKE} strokeWidth="4.6" strokeLinecap="round" />
          <line x1="24" y1="24" x2="24" y2="9" stroke="#fffdf8" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="15" y1="13" x2="33" y2="13" stroke={STROKE} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="15" y1="13" x2="33" y2="13" stroke="#fffdf8" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="24" cy="7.5" r="2.6" fill="#ffcf2e" stroke={STROKE} strokeWidth="1.5" />
        </>
      );
    case 'obelisco':
      return (
        <>
          <rect x="15" y="37" width="18" height="5" rx="1.5" fill={accent} stroke={STROKE} strokeWidth="2.2" />
          <path d="M19 37 L21.5 9 L24 4 L26.5 9 L29 37 Z" fill="#fffdf8" stroke={STROKE} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      );
    case 'marina':
      return (
        <>
          {[12, 24, 36].map((cx) => (
            <rect key={cx} x={cx - 3.5} y="16" width="7" height="25" rx="1.5" fill="#fffaf0" stroke={STROKE} strokeWidth="2.2" />
          ))}
          <path d="M6 16 Q24 10 42 16 L39 20 H9 Z" fill={accent} stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
        </>
      );
    case 'watarun':
      return (
        <>
          <path d="M10 42 L15 30 H33 L38 42 Z" fill="#fffaf0" stroke={STROKE} strokeWidth="2.4" />
          <path d="M14 30 L18 19 H30 L34 30 Z" fill="#ffcf2e" stroke={STROKE} strokeWidth="2.2" />
          <path d="M19 19 L24 4 L29 19 Z" fill="#fff3c4" stroke={STROKE} strokeWidth="2.2" strokeLinejoin="round" />
        </>
      );
    case 'nseoul':
      return (
        <>
          <path d="M7 42 Q24 26 41 42 Z" fill="#3eb867" stroke={STROKE} strokeWidth="2.4" />
          <line x1="24" y1="34" x2="24" y2="5" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="24" y1="34" x2="24" y2="5" stroke="#fffdf8" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="17" y="13" width="14" height="7" rx="3" fill={accent} stroke={STROKE} strokeWidth="2.1" />
        </>
      );
    case 'tokyotower':
      return (
        <>
          <path d="M11 42 L22 7 H26 L37 42 H29 L24 27 L19 42 Z" fill="#ff3b5c" stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="15" y="27" width="18" height="4.5" rx="1" fill="#fffdf8" stroke={STROKE} strokeWidth="1.8" />
          <rect x="18.5" y="17" width="11" height="3.5" rx="1" fill="#fffdf8" stroke={STROKE} strokeWidth="1.7" />
        </>
      );
    case 'opera':
      return (
        <>
          <rect x="7" y="36" width="34" height="5" rx="1.5" fill={accent} stroke={STROKE} strokeWidth="2.2" />
          <path d="M9 36 Q12 18 22 22 Z" fill="#fffdf8" stroke={STROKE} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M17 36 Q22 10 34 18 Z" fill="#fffdf8" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M27 36 Q33 21 41 25 Z" fill="#f1f5f9" stroke={STROKE} strokeWidth="2.1" strokeLinejoin="round" />
        </>
      );
    case 'skytower':
      return (
        <>
          <line x1="24" y1="3" x2="24" y2="12" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M21 42 L22.5 14 H25.5 L27 42 Z" fill="#fffdf8" stroke={STROKE} strokeWidth="2.2" />
          <rect x="16" y="14" width="16" height="5" rx="2.5" fill={accent} stroke={STROKE} strokeWidth="2" />
          <rect x="19" y="10" width="10" height="4" rx="2" fill="#ffcf2e" stroke={STROKE} strokeWidth="1.8" />
        </>
      );
  }
}
