import type { ShapeKind } from '../game/types';

interface ShapeBadgeProps {
  shape: ShapeKind;
  color?: string;
  size?: number;
}

export function ShapeBadge({ shape, color = 'currentColor', size = 13 }: ShapeBadgeProps) {
  switch (shape) {
    case 'circle':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.2" fill={color} />
        </svg>
      );
    case 'triangle':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 2L14.5 13.5H1.5L8 2Z" fill={color} />
        </svg>
      );
    case 'square':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <rect x="2.2" y="2.2" width="11.6" height="11.6" rx="2.5" fill={color} />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M8 1.4L9.9 5.5L14.4 6L11.1 9.1L12 13.6L8 11.4L4 13.6L4.9 9.1L1.6 6L6.1 5.5L8 1.4Z"
            fill={color}
          />
        </svg>
      );
    case 'diamond':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z" fill={color} />
        </svg>
      );
    case 'hex':
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4.5 1.8H11.5L14.8 8L11.5 14.2H4.5L1.2 8L4.5 1.8Z" fill={color} />
        </svg>
      );
  }
}
