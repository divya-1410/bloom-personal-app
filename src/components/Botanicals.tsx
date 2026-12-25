import { PASTEL_PALETTE } from '../lib/palette';
import type { FlowerType, HabitColor } from '../types/bloom';

interface BotanicalProps {
  flower: FlowerType;
  color: HabitColor;
  bloomed: boolean;
  progress?: number; // 0..1
  className?: string;
}

/**
 * Illustrated botanical stem that begins as a delicate green sprout and
 * blossoms into one of 5 painterly wildflowers when a habit is completed.
 */
export function BotanicalFlower({ flower, color, bloomed, progress = 0, className }: BotanicalProps) {
  const token = PASTEL_PALETTE[color];

  if (!bloomed) {
    const scale = 0.78 + Math.min(1, progress) * 0.28;
    return (
      <svg
        viewBox="0 0 40 80"
        className={className}
        aria-hidden="true"
        style={{ transform: `scale(${scale})`, transformOrigin: 'bottom center' }}
      >
        <path d="M20 80 Q20 71 20 63" stroke="#476e4e" strokeWidth="2.1" strokeLinecap="round" fill="none" />
        <path d="M20 71 C14 70 11 65 13 62 C16 63 19 66 20 71Z" fill="#59835e" />
        <path d="M20 68 C26 67 29 62 27 59 C24 60 21 63 20 68Z" fill="#4f7854" />
        <circle cx="20" cy="61" r="2.2" fill={token.flowerPetal} opacity="0.6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 44 84" className={className} aria-hidden="true">
      {/* Stem & leaves */}
      <path d="M22 84 Q21 56 22 26" stroke="#486e4f" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M21 66 C12 64 9 57 12 54 C16 56 20 60 21 66Z" fill="#5b8461" />
      <path d="M22 61 C31 59 34 52 31 49 C27 51 23 55 22 61Z" fill="#4d7552" />

      {flower === 'daisy' && (
        <g transform="translate(22 24)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-9"
              rx="3.7"
              ry="7.2"
              fill={token.flowerPetal}
              transform={`rotate(${deg})`}
              opacity="0.96"
            />
          ))}
          <circle cx="0" cy="0" r="4.8" fill={token.flowerCenter} />
          <circle cx="0" cy="0" r="2.2" fill="#9a7e53" opacity="0.6" />
        </g>
      )}

      {flower === 'cosmos' && (
        <g transform="translate(22 24)">
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg, idx) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-8.5"
              rx="2.9"
              ry="7"
              fill={idx % 2 === 0 ? '#c97e6e' : '#e0b16e'}
              transform={`rotate(${deg})`}
              opacity="0.95"
            />
          ))}
          <circle cx="0" cy="0" r="4.2" fill="#5e3e34" />
        </g>
      )}

      {flower === 'lavender' && (
        <g transform="translate(22 10)">
          <ellipse cx="0" cy="4" rx="2.6" ry="4" fill={token.flowerPetal} opacity="0.95" />
          <ellipse cx="-3.8" cy="9" rx="2.8" ry="3.8" fill="#8d87bc" />
          <ellipse cx="3.8" cy="9" rx="2.8" ry="3.8" fill="#a29dc9" />
          <ellipse cx="-4.2" cy="15.5" rx="3" ry="4" fill="#7f79b0" />
          <ellipse cx="4.2" cy="15.5" rx="3" ry="4" fill="#9b96c4" />
          <ellipse cx="-3.8" cy="22" rx="2.8" ry="3.8" fill="#8c86bb" />
          <ellipse cx="3.8" cy="22" rx="2.8" ry="3.8" fill="#aba7cf" />
          <ellipse cx="-3.2" cy="28.5" rx="2.6" ry="3.4" fill="#9d99c5" />
          <ellipse cx="3.2" cy="28.5" rx="2.6" ry="3.4" fill="#847eb2" />
        </g>
      )}

      {flower === 'tulip' && (
        <g transform="translate(22 25)">
          <path d="M-8 -1 C-9 -10 -4 -14 -2 -10 L0 -4 L2 -10 C4 -14 9 -10 8 -1 C8 6 4 9 0 9 C-4 9 -8 6 -8 -1Z" fill={token.flowerPetal} />
          <path d="M-5 -2 C-5 -9 -2 -14 0 -14 C2 -14 5 -9 5 -2 C5 5 3 9 0 9 C-3 9 -5 5 -5 -2Z" fill={token.flowerCenter} opacity="0.55" />
        </g>
      )}

      {flower === 'poppy' && (
        <g transform="translate(22 24)">
          <circle cx="-5.5" cy="-4.5" r="7.2" fill={token.flowerPetal} opacity="0.92" />
          <circle cx="5.5" cy="-4.5" r="7.2" fill={token.flowerPetal} opacity="0.88" />
          <circle cx="-5.5" cy="4.5" r="7" fill={token.flowerPetal} opacity="0.85" />
          <circle cx="5.5" cy="4.5" r="7" fill={token.flowerPetal} opacity="0.95" />
          <circle cx="0" cy="0" r="4.2" fill="#3a3358" />
          <circle cx="-1" cy="-1" r="1.3" fill="#cfc7e6" />
        </g>
      )}
    </svg>
  );
}

/**
 * Tiny flower blossom icon used on the horizontal Habits progress stem.
 */
export function MiniBlossom({ color, size = 14 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx="9"
          cy="4.2"
          r="3.2"
          fill={color}
          transform={`rotate(${deg} 9 9)`}
        />
      ))}
      <circle cx="9" cy="9" r="2.6" fill="#f3ede2" />
    </svg>
  );
}
