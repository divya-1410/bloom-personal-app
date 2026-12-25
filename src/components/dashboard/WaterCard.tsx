import { useState } from 'react';
import { ChevronsUpDown, Minus, Plus } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';

export function WaterCard() {
  const { todayWater, state, setWater, updateProfile } = useBloom();
  const [pouring, setPouring] = useState(false);
  const [unitMenu, setUnitMenu] = useState(false);

  const goal = state.profile.waterGoal;
  const ratio = Math.min(1, todayWater / Math.max(1, goal));
  const unit = state.profile.waterUnit;

  const displayLabel =
    unit === 'ml'
      ? `${todayWater * 250} of ${goal * 250} ml`
      : unit === 'oz'
        ? `${Math.round(todayWater * 8.4)} of ${Math.round(goal * 8.4)} oz`
        : `${todayWater} of ${goal} glasses`;

  const handlePour = () => {
    setWater(todayWater + 1);
    setPouring(true);
    window.setTimeout(() => setPouring(false), 900);
  };

  const handleMinus = () => {
    if (todayWater > 0) setWater(todayWater - 1);
  };

  const topY = 244 - ratio * 128; // water surface inside the jar
  const JAR = 'M72 90 H148 V106 C148 114 184 118 184 150 V212 C184 238 168 248 144 248 H76 C52 248 36 238 36 212 V150 C36 118 72 114 72 106 Z';
  const setGoal = (next: number) => updateProfile({ waterGoal: Math.max(1, Math.min(20, next)) });

  return (
    <section className="bloom-card water-card" aria-label="Water tracker">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 className="bloom-card-title">Drink water</h2>
          <p className="bloom-card-subtitle tabular" style={{ color: '#4f6270', fontWeight: 500 }}>
            {displayLabel}
          </p>
        </div>

        <div style={{ position: 'relative' }}>
          <button
            id="water-unit-toggle"
            type="button"
            className="btn-icon-circle"
            style={{ background: 'rgba(255,255,255,0.72)', color: '#4d6578' }}
            onClick={() => setUnitMenu((v) => !v)}
            aria-label="Change water unit"
            title="Switch unit (glasses / ml / oz)"
          >
            <ChevronsUpDown size={14} />
          </button>
          {unitMenu && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 38,
                background: 'var(--bg-card)',
                border: '1px solid var(--border-strong)',
                borderRadius: 14,
                padding: 5,
                boxShadow: 'var(--shadow-lift)',
                zIndex: 20,
                minWidth: 112,
              }}
            >
              {(['glasses', 'ml', 'oz'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    updateProfile({ waterUnit: u });
                    setUnitMenu(false);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '6px 10px',
                    borderRadius: 9,
                    fontSize: 12.5,
                    fontWeight: unit === u ? 600 : 400,
                    background: unit === u ? 'rgba(95,130,161,0.16)' : 'transparent',
                  }}
                >
                  {u === 'glasses' ? 'Glasses' : u === 'ml' ? 'Millilitres' : 'Ounces (oz)'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Illustrated glass with ice cubes, measurement ticks & pouring pitcher */}
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center', margin: '4px 0 0' }}>
        <svg viewBox="0 0 220 264" width="100%" style={{ maxWidth: 230, overflow: 'visible' }} aria-hidden="true">
          <defs>
            <linearGradient id="waterFillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#84a9ca" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#587ea1" stopOpacity="0.95" />
            </linearGradient>
            <clipPath id="glassClip">
              <path d={JAR} />
            </clipPath>
          </defs>

          {/* Animated pouring pitcher */}
          <g
            style={{
              transformOrigin: '148px 54px',
              opacity: pouring ? 1 : 0,
              animation: pouring ? 'pitcherTilt 0.88s ease-in-out forwards' : 'none',
            }}
          >
            <path
              d="M126 30 L166 26 L160 72 L134 72 C131 60 124 44 114 34 Z"
              fill="#e4edf2"
              stroke="#8ea7b8"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M164 34 C178 32 178 58 161 60" fill="none" stroke="#8ea7b8" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M129 48 L163 48 L159 70 L135 70 Z" fill="#7aa1c2" opacity="0.85" />
          </g>

          {/* Pouring water stream */}
          {pouring && (
            <rect
              x="108"
              y="56"
              width="7"
              height={Math.max(40, topY - 48)}
              rx="3.5"
              fill="url(#waterFillGrad)"
              style={{ transformOrigin: '111px 56px', animation: 'waterPourStream 0.88s ease-in-out forwards' }}
            />
          )}

          <path d={JAR} fill="rgba(255,255,255,0.3)" />

          {/* Water body clipped to glass */}
          <g clipPath="url(#glassClip)">
            {ratio > 0 && (
              <>
                <rect x="30" y={topY} width="160" height={252 - topY} fill="url(#waterFillGrad)" style={{ transition: 'all 0.6s cubic-bezier(0.22,1,0.36,1)' }} />
                <ellipse cx="110" cy={topY} rx="76" ry="6" fill="#a6c4db" style={{ transition: 'all 0.6s cubic-bezier(0.22,1,0.36,1)' }} />

                {/* Floating ice cubes */}
                <g
                  style={{
                    transform: `translateY(${topY - 12}px)`,
                    transition: 'transform 0.6s cubic-bezier(0.22,1,0.36,1)',
                  }}
                >
                  <rect x="78" y="4" width="20" height="16" rx="4" fill="rgba(240,248,255,0.58)" stroke="rgba(255,255,255,0.8)" strokeWidth="1" transform="rotate(-12 88 12)" />
                  <rect x="102" y="6" width="21" height="17" rx="4" fill="rgba(240,248,255,0.62)" stroke="rgba(255,255,255,0.85)" strokeWidth="1" transform="rotate(8 112 14)" />
                  <rect x="125" y="4" width="18" height="15" rx="4" fill="rgba(240,248,255,0.5)" stroke="rgba(255,255,255,0.75)" strokeWidth="1" transform="rotate(15 134 11)" />
                </g>

                {/* Rising bubbles */}
                {[
                  { cx: 108, cy: 230, r: 2.2, d: '0s' },
                  { cx: 116, cy: 236, r: 1.8, d: '0.5s' },
                  { cx: 96, cy: 224, r: 1.6, d: '1.1s' },
                  { cx: 122, cy: 228, r: 2.0, d: '1.6s' },
                ].map((b, i) => (
                  <circle
                    key={i}
                    cx={b.cx}
                    cy={b.cy}
                    r={b.r}
                    fill="rgba(255,255,255,0.65)"
                    style={{ animation: `bubbleRise 2.4s ease-in infinite ${b.d}` }}
                  />
                ))}
              </>
            )}
          </g>

          <g clipPath="url(#glassClip)">
            {ratio > 0 && (
              <path className="water-ripple" d={`M20 ${topY} q22 -7 45 0 t45 0 t45 0 t45 0`} fill="none" stroke="#e8f4fb" strokeWidth="2.5" opacity="0.85" />
            )}
          </g>
          <ellipse cx="68" cy="150" rx="7" ry="17" fill="rgba(255,255,255,0.45)" transform="rotate(35 68 150)" />
          {[[160, 160, 3], [166, 176, 2], [58, 196, 2.5]].map(([x, y, r]) => (
            <circle key={y} cx={x} cy={y} r={r} fill="rgba(255,255,255,0.55)" stroke="#7794a8" strokeWidth="0.6" />
          ))}

          {/* Jar outline, lip and highlights */}
          <path d={JAR} fill="none" stroke="#9eb0bc" strokeWidth="2" strokeLinejoin="round" />
          <rect x="66" y="82" width="88" height="11" rx="5.5" fill="rgba(255,255,255,0.6)" stroke="#9eb0bc" strokeWidth="1.6" />
          <line x1="74" y1="100" x2="146" y2="100" stroke="#9eb0bc" strokeWidth="1.2" opacity="0.6" />
          <path d="M50 154 C50 134 62 127 74 122" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="5" strokeLinecap="round" />
          <line x1="48" y1="166" x2="48" y2="214" stroke="rgba(255,255,255,0.65)" strokeWidth="5" strokeLinecap="round" />
          <line x1="173" y1="160" x2="173" y2="210" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, fontSize: 12 }}>
        <span>Daily target</span>
        <button type="button" onClick={() => setGoal(goal - 1)} aria-label="Lower daily target"><Minus size={12} /></button>
        <strong className="tabular">{goal} glasses</strong>
        <button type="button" onClick={() => setGoal(goal + 1)} aria-label="Raise daily target"><Plus size={12} /></button>
      </div>

      <div className="water-controls">
        <button
          id="water-minus-btn"
          type="button"
          className="water-minus-btn"
          onClick={handleMinus}
          disabled={todayWater <= 0}
          aria-label="Remove one glass"
        >
          <Minus size={16} />
        </button>
        <button
          id="water-pour-btn"
          type="button"
          className="water-pour-btn"
          onClick={handlePour}
        >
          <Plus size={16} strokeWidth={2.4} />
          Pour a glass
        </button>
      </div>
    </section>
  );
}
