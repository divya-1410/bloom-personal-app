import React, { useRef, useState } from 'react';
import { useBloom } from '../../context/BloomContext';
import { addDays, toISODate } from '../../lib/date';

const STARS = [
  [22, 34], [52, 58], [88, 28], [134, 46], [190, 24], [228, 60],
  [36, 98], [212, 108], [160, 76], [70, 82], [116, 18], [242, 32],
];

export function SleepCard() {
  const { todaySleep, state, setSleepHours } = useBloom();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const hours = todaySleep.hours;
  const minH = 3;
  const maxH = 12;
  const ratio = Math.max(0, Math.min(1, (hours - minH) / (maxH - minH)));

  // Semicircular arc geometry (center 130, 150, radius 92)
  const cx = 130;
  const cy = 148;
  const r = 90;
  const endAngle = Math.PI - ratio * Math.PI; // left -> top -> right
  const moonX = cx + r * Math.cos(endAngle);
  const moonY = cy - r * Math.sin(endAngle);
  const arcPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${moonX} ${moonY}`;

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 260;
    const y = ((clientY - rect.top) / rect.height) * 180;
    const dx = x - cx;
    const dy = cy - Math.min(cy, y);
    let angle = Math.atan2(dy, dx); // 0 on right, PI on left
    if (angle < 0) angle = 0;
    const nextRatio = Math.max(0, Math.min(1, (Math.PI - angle) / Math.PI));
    const nextHours = minH + nextRatio * (maxH - minH);
    setSleepHours(nextHours);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = () => setDragging(false);

  // Last 7 days bar pills
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), -(6 - i));
    const iso = toISODate(d);
    const val = state.sleepLogs[iso]?.hours ?? 0;
    const letter = d.toLocaleDateString('en-GB', { weekday: 'narrow' });
    return { iso, val, letter, isToday: i === 6 };
  });

  return (
    <section className="bloom-card sleep-card" aria-label="Sleep tracker">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="bloom-card-title">Sleep</h2>
        <span style={{ fontSize: 11.5, color: 'rgba(235,229,248,0.62)' }}>
          Goal {state.profile.sleepGoal}h
        </span>
      </div>

      {/* Interactive Twilight Moon Arc */}
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center', marginTop: 4 }}>
        <svg
          ref={svgRef}
          viewBox="0 0 260 175"
          width="100%"
          style={{ maxWidth: 280, touchAction: 'none', cursor: dragging ? 'grabbing' : 'grab' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          aria-label="Sleep duration hours"
          aria-valuemin={minH}
          aria-valuemax={maxH}
          aria-valuenow={hours}
        >
          <defs>
            <linearGradient id="sleepArcGrad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#7a6cb4" />
              <stop offset="55%" stopColor="#b59fd0" />
              <stop offset="100%" stopColor="#f0e4d8" />
            </linearGradient>
            <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f5edd8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#f5edd8" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Twinkling stars */}
          {STARS.map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={i % 3 === 0 ? 1.5 : 1}
              fill="#f3eef9"
              className="anim-twinkle"
              style={{ animationDelay: `${i * 0.35}s` }}
            />
          ))}

          {/* Base dim track */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Active lavender-to-cream arc */}
          <path
            d={arcPath}
            fill="none"
            stroke="url(#sleepArcGrad)"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Center readout */}
          <text
            x={cx}
            y={cy - 30}
            textAnchor="middle"
            fill="#f4f0fa"
            fontFamily="Instrument Serif, Georgia, serif"
            fontSize="52"
          >
            {Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`}
          </text>
          <text
            x={cx}
            y={cy - 4}
            textAnchor="middle"
            fill="rgba(235,229,248,0.68)"
            fontFamily="DM Sans, sans-serif"
            fontSize="12"
          >
            Drag the moon
          </text>

          {/* Draggable Moon Handle */}
          <g transform={`translate(${moonX} ${moonY})`}>
            <circle r="22" fill="url(#moonHalo)" />
            <circle r="11.5" fill="#f3ebd6" />
            <circle cx="-3" cy="-2" r="2.2" fill="#d9ceb2" opacity="0.7" />
            <circle cx="3" cy="3" r="1.4" fill="#d9ceb2" opacity="0.6" />
          </g>
        </svg>
      </div>

      {/* 7-day pill bar chart */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 6, marginTop: 6 }}>
        {weekDays.map((d) => {
          const fillPct = Math.min(100, Math.round((d.val / 10) * 100));
          return (
            <div
              key={d.iso}
              title={`${d.iso}: ${d.val}h`}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}
            >
              <div
                style={{
                  position: 'relative',
                  width: 14,
                  height: 36,
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: `${fillPct}%`,
                    borderRadius: 999,
                    background: d.isToday
                      ? 'linear-gradient(180deg, #f0e4cc 0%, #c8b399 100%)'
                      : 'linear-gradient(180deg, #e7d9bf 0%, #988eb8 100%)',
                    transition: 'height 0.4s ease',
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 10.5,
                  color: d.isToday ? '#f7f1e3' : 'rgba(235,229,248,0.58)',
                  fontWeight: d.isToday ? 600 : 400,
                }}
              >
                {d.letter}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
