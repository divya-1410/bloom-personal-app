import { Flame, Moon, Sunrise, Sun, Sunset, Zap } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';
import { formatLongDate, getGreetingForScene } from '../../lib/date';
import type { SceneTime } from '../../types/bloom';

interface HeroBannerProps {
  scene: SceneTime;
  onSceneChange: (scene: SceneTime) => void;
}

const SCENE_THEMES: Record<
  SceneTime,
  {
    skyTop: string;
    skyMid: string;
    skyBot: string;
    hillFar: string;
    hillMid: string;
    hillNear: string;
    lakeTop: string;
    lakeBot: string;
    treeFar: string;
    treeNear: string;
    textColor: string;
    subColor: string;
    pillBg: string;
    pillInk: string;
    celestialX: number;
    celestialY: number;
    isNight: boolean;
    cloudColor: string;
    sunColor: string;
  }
> = {
  dawn: {
    skyTop: '#969fb8',
    skyMid: '#d5b7b4',
    skyBot: '#efd3ba',
    hillFar: '#93a693',
    hillMid: '#739173',
    hillNear: '#537356',
    lakeTop: '#d7c7c8',
    lakeBot: '#b6bfc9',
    treeFar: '#6d8a70',
    treeNear: '#57775c',
    textColor: '#2d2633',
    subColor: 'rgba(45,38,51,0.78)',
    pillBg: 'rgba(255,248,242,0.58)',
    pillInk: '#352b28',
    celestialX: 670,
    celestialY: 112,
    isNight: false,
    cloudColor: '#f3e1db',
    sunColor: '#f7c894',
  },
  morning: {
    skyTop: '#6492b8',
    skyMid: '#9ebdd3',
    skyBot: '#cedbe0',
    hillFar: '#85ad8a',
    hillMid: '#6b9b6f',
    hillNear: '#54845a',
    lakeTop: '#a4bcc9',
    lakeBot: '#c7d3d4',
    treeFar: '#6a966e',
    treeNear: '#5b8a60',
    textColor: '#222b32',
    subColor: 'rgba(34,43,50,0.78)',
    pillBg: 'rgba(245,247,248,0.62)',
    pillInk: '#2c3439',
    celestialX: 688,
    celestialY: 66,
    isNight: false,
    cloudColor: '#d9e4e8',
    sunColor: '#ecd988',
  },
  sunset: {
    skyTop: '#72658d',
    skyMid: '#be8a87',
    skyBot: '#e3b38c',
    hillFar: '#778377',
    hillMid: '#5b725e',
    hillNear: '#405644',
    lakeTop: '#cc9c94',
    lakeBot: '#8b8ea3',
    treeFar: '#5a6e5c',
    treeNear: '#445947',
    textColor: '#f9efe6',
    subColor: 'rgba(249,239,230,0.84)',
    pillBg: 'rgba(42,30,44,0.34)',
    pillInk: '#faf1e8',
    celestialX: 730,
    celestialY: 118,
    isNight: false,
    cloudColor: '#eabfb0',
    sunColor: '#f4ba7b',
  },
  night: {
    skyTop: '#1d223f',
    skyMid: '#2a335a',
    skyBot: '#424c78',
    hillFar: '#2e414d',
    hillMid: '#23383e',
    hillNear: '#192a2e',
    lakeTop: '#314261',
    lakeBot: '#213049',
    treeFar: '#22363a',
    treeNear: '#1c2d31',
    textColor: '#f0ecf7',
    subColor: 'rgba(240,236,247,0.78)',
    pillBg: 'rgba(20,24,46,0.52)',
    pillInk: '#ebe6f5',
    celestialX: 710,
    celestialY: 64,
    isNight: true,
    cloudColor: '#48527a',
    sunColor: '#efe9cb',
  },
};

const MEADOW_FLOWERS = [
  { x: 258, h: 98, kind: 'poppy', color: '#7971a8', center: '#2f294d' },
  { x: 356, h: 78, kind: 'lavender', color: '#cfcce0', center: '#edeaf6' },
  { x: 525, h: 86, kind: 'tulip', color: '#d99a91', center: '#ebd0c9' },
  { x: 162, h: 52, kind: 'daisy', color: '#8baec8', center: '#eee4cb' },
  { x: 416, h: 48, kind: 'daisy', color: '#d4a696', center: '#f2ead9' },
  { x: 642, h: 56, kind: 'tulip', color: '#b4a8cf', center: '#ece8f4' },
  { x: 762, h: 44, kind: 'daisy', color: '#d8b798', center: '#f7f1e3' },
  { x: 862, h: 58, kind: 'poppy', color: '#cb8878', center: '#5a3a30' },
  { x: 960, h: 52, kind: 'lavender', color: '#9f99c7', center: '#eeeaf6' },
  { x: 62, h: 50, kind: 'tulip', color: '#c48f85', center: '#f2ddd8' },
  { x: 472, h: 42, kind: 'daisy', color: '#98b4c7', center: '#f4efe2' },
  { x: 710, h: 46, kind: 'daisy', color: '#e0b98e', center: '#f8f2e4' },
  { x: 298, h: 46, kind: 'tulip', color: '#91b396', center: '#e6f0e6' },
  { x: 822, h: 48, kind: 'daisy', color: '#c49cb8', center: '#f4eaf1' },
];

export function HeroBanner({ scene, onSceneChange }: HeroBannerProps) {
  const { state, activeHabits, completedHabitsCount, streakDays } = useBloom();
  const t = SCENE_THEMES[scene];
  const greeting = getGreetingForScene(scene);

  return (
    <section className="hero-banner" aria-label="Daily greeting banner">
      <svg
        className="hero-svg-bg"
        viewBox="0 0 1100 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`sky-${scene}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.skyTop} />
            <stop offset="56%" stopColor={t.skyMid} />
            <stop offset="100%" stopColor={t.skyBot} />
          </linearGradient>
          <linearGradient id={`lake-${scene}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.lakeTop} />
            <stop offset="100%" stopColor={t.lakeBot} />
          </linearGradient>
          <radialGradient id={`sun-glow-${scene}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={t.sunColor} stopOpacity="0.92" />
            <stop offset="45%" stopColor={t.sunColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={t.sunColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Sky */}
        <rect width="1100" height="320" fill={`url(#sky-${scene})`} />

        {/* Night stars */}
        {t.isNight &&
          [
            [80, 40], [160, 72], [260, 32], [380, 62], [470, 28], [560, 56],
            [630, 26], [790, 38], [860, 74], [940, 30], [1030, 62], [310, 96],
          ].map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={i % 3 === 0 ? 1.9 : 1.2}
              fill="#f7f3e3"
              className="anim-twinkle"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}

        {/* Sun rays / moon halo */}
        <g transform={`translate(${t.celestialX} ${t.celestialY})`}>
          {!t.isNight && (
            <g opacity="0.22">
              {Array.from({ length: 16 }, (_, i) => {
                const angle = i * 22.5;
                return (
                  <polygon
                    key={i}
                    points="0,0 -11,-240 11,-240"
                    fill={t.sunColor}
                    transform={`rotate(${angle})`}
                  />
                );
              })}
            </g>
          )}
          <circle r="76" fill={`url(#sun-glow-${scene})`} />
          <circle r={t.isNight ? 21 : 25} fill={t.sunColor} />
          {t.isNight && <circle cx="8" cy="-5" r="17" fill={t.skyTop} />}
        </g>

        {/* Soft clouds */}
        <g className="anim-drift" fill={t.cloudColor} opacity={t.isNight ? 0.55 : 0.78}>
          <path d="M475 110 H592 C596 92 580 82 567 87 C560 72 536 72 528 84 C512 78 494 89 494 102 C483 102 475 105 475 110Z" />
        </g>
        <g className="anim-drift-slow" fill={t.cloudColor} opacity={t.isNight ? 0.42 : 0.68}>
          <path d="M980 120 H1090 C1094 106 1080 96 1068 100 C1058 88 1038 89 1030 101 C1018 96 1000 105 1000 114 C990 114 980 116 980 120Z" />
        </g>
        <g className="anim-drift" fill={t.cloudColor} opacity={t.isNight ? 0.3 : 0.45}>
          <path d="M220 132 H318 C320 120 309 113 298 117 C292 106 273 106 266 116 C255 112 240 120 240 127 C231 127 220 129 220 132Z" />
        </g>

        {/* Distant birds */}
        {!t.isNight && (
          <g stroke={scene === 'sunset' ? '#4a3c48' : '#3a464f'} strokeWidth="1.6" fill="none" opacity="0.6">
            <path d="M726 84 q4 -4 8 0 q4 -4 8 0" />
            <path d="M746 92 q3 -3 6 0 q3 -3 6 0" />
            <path d="M716 96 q3 -3 6 0 q3 -3 6 0" />
          </g>
        )}

        {/* Floating Hot Air Balloon */}
        <g className="anim-balloon" transform="translate(612 72)">
          <line x1="12" y1="36" x2="14" y2="46" stroke="#6c5240" strokeWidth="1" />
          <line x1="26" y1="36" x2="24" y2="46" stroke="#6c5240" strokeWidth="1" />
          <rect x="13" y="46" width="12" height="9" rx="2" fill="#7c563f" />
          <ellipse cx="19" cy="20" rx="18" ry="20" fill="#e6e1d9" />
          <path d="M19 0 C8 6 8 34 19 40 C30 34 30 6 19 0Z" fill="#a86858" opacity="0.88" />
          <path d="M19 0 C13 8 13 32 19 40 C25 32 25 8 19 0Z" fill="#7a9ea3" opacity="0.9" />
          <ellipse cx="19" cy="20" rx="18" ry="20" fill="none" stroke="rgba(60,46,38,0.12)" strokeWidth="1" />
        </g>

        {/* Far rolling hill */}
        <path d="M0 198 Q220 148 480 166 Q660 176 800 198 L1100 202 L1100 320 L0 320Z" fill={t.hillFar} />

        {/* Calm lake */}
        <rect x="0" y="190" width="1100" height="72" fill={`url(#lake-${scene})`} />
        {/* Gentle lake shimmer */}
        <g stroke="#f6f8f7" strokeWidth="1.2" opacity="0.28">
          <line x1="510" y1="212" x2="560" y2="212" />
          <line x1="420" y1="226" x2="460" y2="226" />
          <line x1="650" y1="218" x2="710" y2="218" />
          <line x1="250" y1="216" x2="290" y2="216" />
        </g>

        {/* Sailboat on lake */}
        <g transform="translate(465 210)">
          <path d="M-8 14 L22 14 L17 20 L-3 20Z" fill="#915b4b" />
          <line x1="7" y1="-10" x2="7" y2="14" stroke="#6c5240" strokeWidth="1.4" />
          <path d="M7 -9 L7 12 L-8 12Z" fill="#f3eee6" />
          <path d="M7 -4 L7 12 L20 12Z" fill="#e6ddd0" />
        </g>

        {/* Mid shoreline & pines */}
        <path d="M0 220 Q160 198 340 212 Q520 228 730 212 Q920 198 1100 214 L1100 320 L0 320Z" fill={t.hillMid} />

        {/* Left pine grove */}
        <g fill={t.treeFar}>
          {[28, 72, 108, 146, 178, 212, 248, 286, 326].map((tx, i) => {
            const h = 36 + (i % 3) * 10;
            const y = 216;
            return (
              <g key={tx} transform={`translate(${tx} ${y})`}>
                <polygon points={`0,-${h} -12,0 12,0`} />
                <polygon points={`0,-${h * 0.72} -14,6 14,6`} />
              </g>
            );
          })}
        </g>

        {/* Right pine grove + cozy red-roof cottage */}
        <g fill={t.treeNear}>
          {[760, 796, 840, 926, 974, 1020, 1068].map((tx, i) => {
            const h = 34 + (i % 2) * 14;
            return (
              <g key={tx} transform={`translate(${tx} 214)`}>
                <polygon points={`0,-${h} -12,0 12,0`} />
                <polygon points={`0,-${h * 0.7} -14,6 14,6`} />
              </g>
            );
          })}
        </g>

        {/* Cottage */}
        <g transform="translate(866 178)">
          <rect x="4" y="18" width="38" height="28" rx="1" fill="#dcd3c6" />
          <polygon points="0,19 23,1 46,19" fill="#9a5343" />
          <rect x="31" y="4" width="6" height="10" fill="#7c5646" />
          <rect x="19" y="30" width="9" height="16" fill="#78533d" />
          <rect x="9" y="25" width="7" height="7" fill={t.isNight ? '#f4d27b' : '#85a2b2'} />
          <rect x="32" y="25" width="7" height="7" fill={t.isNight ? '#f4d27b' : '#85a2b2'} />
          {/* Tiny butterfly */}
          <g transform="translate(18 -10)">
            <ellipse cx="-3" cy="0" rx="3" ry="2.2" fill="#8b7ab8" transform="rotate(-20 -3 0)" />
            <ellipse cx="3" cy="0" rx="3" ry="2.2" fill="#a292ca" transform="rotate(20 3 0)" />
          </g>
        </g>

        {/* Foreground meadow */}
        <path d="M0 248 Q260 226 550 244 Q830 258 1100 236 L1100 320 L0 320Z" fill={t.hillNear} />

        {/* Grass tufts */}
        <g stroke={t.isNight ? '#345250' : '#7ba67d'} strokeWidth="1.5" strokeLinecap="round" opacity="0.55">
          {[40, 120, 195, 315, 385, 510, 610, 680, 740, 815, 925, 1015].map((gx, i) => (
            <path key={gx} d={`M${gx} ${292 + (i % 3) * 8} l-3 -8 M${gx} ${292 + (i % 3) * 8} l2 -10 M${gx} ${292 + (i % 3) * 8} l6 -6`} />
          ))}
        </g>

        {/* Meadow wildflowers — bloom dynamically based on completedHabitsCount */}
        {MEADOW_FLOWERS.map((f, idx) => {
          const isBloomed = idx < Math.max(3, completedHabitsCount);
          const baseY = 308;
          const topY = baseY - (isBloomed ? f.h : 26);
          return (
            <g key={idx}>
              <path
                d={`M${f.x} ${baseY} Q${f.x - 2} ${(baseY + topY) / 2} ${f.x} ${topY}`}
                stroke={t.isNight ? '#2c4c48' : '#3d6844'}
                strokeWidth="2.4"
                fill="none"
              />
              <path d={`M${f.x} ${baseY - 18} C${f.x - 10} ${baseY - 22} ${f.x - 12} ${baseY - 30} ${f.x - 7} ${baseY - 31} C${f.x - 3} ${baseY - 29} ${f.x} ${baseY - 24} ${f.x} ${baseY - 18}Z`} fill="#4a7750" />
              <path d={`M${f.x} ${baseY - 14} C${f.x + 10} ${baseY - 18} ${f.x + 12} ${baseY - 26} ${f.x + 7} ${baseY - 27} C${f.x + 3} ${baseY - 25} ${f.x} ${baseY - 20} ${f.x} ${baseY - 14}Z`} fill="#426b48" />
              {isBloomed ? (
                <g transform={`translate(${f.x} ${topY})`}>
                  {f.kind === 'poppy' && (
                    <>
                      <circle cx="-7" cy="-5" r="8.5" fill={f.color} />
                      <circle cx="7" cy="-5" r="8.5" fill={f.color} />
                      <circle cx="-6" cy="5" r="8" fill={f.color} />
                      <circle cx="6" cy="5" r="8" fill={f.color} />
                      <circle cx="0" cy="0" r="4.5" fill={f.center} />
                      <circle cx="-1.5" cy="-1.5" r="1.4" fill="#d9d1ef" />
                    </>
                  )}
                  {f.kind === 'tulip' && (
                    <path d="M-11 2 C-12 -11 -6 -17 -3 -12 L0 -5 L3 -12 C6 -17 12 -11 11 2 C11 10 5 14 0 14 C-5 14 -11 10 -11 2Z" fill={f.color} />
                  )}
                  {f.kind === 'daisy' && (
                    <>
                      {[0, 60, 120, 180, 240, 300].map((deg) => (
                        <ellipse key={deg} cx="0" cy="-7" rx="3.4" ry="6" fill={f.color} transform={`rotate(${deg})`} />
                      ))}
                      <circle cx="0" cy="0" r="4" fill={f.center} />
                    </>
                  )}
                  {f.kind === 'lavender' && (
                    <g transform="translate(0 -12)">
                      <ellipse cx="0" cy="0" rx="3" ry="5" fill={f.color} />
                      <ellipse cx="-4" cy="7" rx="3.2" ry="4.5" fill={f.color} opacity="0.9" />
                      <ellipse cx="4" cy="7" rx="3.2" ry="4.5" fill={f.color} opacity="0.9" />
                      <ellipse cx="-4.5" cy="14" rx="3.4" ry="4.6" fill={f.color} />
                      <ellipse cx="4.5" cy="14" rx="3.4" ry="4.6" fill={f.color} />
                      <ellipse cx="-4" cy="21" rx="3.2" ry="4.2" fill={f.color} opacity="0.88" />
                      <ellipse cx="4" cy="21" rx="3.2" ry="4.2" fill={f.color} opacity="0.88" />
                    </g>
                  )}
                </g>
              ) : (
                <circle cx={f.x} cy={topY} r="3.5" fill={f.color} opacity="0.72" />
              )}
            </g>
          );
        })}
      </svg>

      <div className="hero-overlay">
        <div>
          <h1 className="hero-greeting" style={{ color: t.textColor }}>
            {greeting}, {state.profile.name}
          </h1>
          <p className="hero-subtitle" style={{ color: t.subColor }}>
            {formatLongDate()}. {completedHabitsCount} of {activeHabits.length} in bloom.
          </p>
        </div>

        <div className="hero-right-pills">
          <div className="hero-stat-row">
            <span className="hero-pill tabular" style={{ background: t.pillBg, color: t.pillInk }}>
              <Flame size={14} strokeWidth={2.1} color="#b56c4e" />
              {streakDays} days
            </span>
            <span className="hero-pill tabular" style={{ background: t.pillBg, color: t.pillInk }}>
              <Zap size={14} strokeWidth={2.1} color="#96743f" />
              {state.xpToday} XP today
            </span>
          </div>

          <div className="scene-switcher" style={{ background: t.pillBg, color: t.pillInk }} role="group" aria-label="Banner time of day">
            {(
              [
                { id: 'dawn', label: 'Dawn', icon: Sunrise },
                { id: 'morning', label: 'Morning', icon: Sun },
                { id: 'sunset', label: 'Sunset', icon: Sunset },
                { id: 'night', label: 'Night', icon: Moon },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                id={`scene-${id}`}
                type="button"
                className={`scene-btn ${scene === id ? 'active' : ''}`}
                onClick={() => onSceneChange(id)}
                title={`${label} landscape`}
                aria-label={`${label} landscape`}
              >
                <Icon size={14} strokeWidth={2} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
