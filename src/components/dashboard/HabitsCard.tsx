import { useState } from 'react';
import { Check, Flame, Play, Plus } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';
import { PASTEL_PALETTE } from '../../lib/palette';
import { BotanicalFlower, MiniBlossom } from '../Botanicals';
import { renderHabitIcon } from '../IconMap';

interface HabitsCardProps {
  onAddHabit: () => void;
  onOpenHabitsPage: () => void;
}

export function HabitsCard({ onAddHabit, onOpenHabitsPage }: HabitsCardProps) {
  const { activeHabits, completedHabitsCount, state, todayIso, incrementHabit } = useBloom();
  const [burstMap, setBurstMap] = useState<Record<string, { key: number; xp: number }>>({});
  const dayLogs = state.habitLogs[todayIso] || {};

  const handleTileClick = (habitId: string) => {
    const res = incrementHabit(habitId);
    if (res.completedNow || res.xpEarned > 0) {
      setBurstMap((prev) => ({
        ...prev,
        [habitId]: { key: Date.now(), xp: res.xpEarned || 10 },
      }));
      window.setTimeout(() => {
        setBurstMap((prev) => {
          const copy = { ...prev };
          delete copy[habitId];
          return copy;
        });
      }, 950);
    }
  };

  return (
    <section className="bloom-card" aria-label="Daily habits tracker">
      <div className="habits-header">
        <div>
          <button
            type="button"
            onClick={onOpenHabitsPage}
            style={{ textAlign: 'left', padding: 0 }}
            title="Manage all habits"
          >
            <h2 className="bloom-card-title">Habits</h2>
          </button>
          <p className="bloom-card-subtitle tabular">
            {completedHabitsCount} of {activeHabits.length} done
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Wildflower stem progress tracker */}
          <div
            aria-label={`${completedHabitsCount} of ${activeHabits.length} blossomed`}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 6px',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 6,
                right: 6,
                height: 2,
                background: 'rgba(92,80,71,0.18)',
                borderRadius: 999,
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            {activeHabits.slice(0, 14).map((h) => {
              const done = (dayLogs[h.id] || 0) >= h.target;
              const token = PASTEL_PALETTE[h.color];
              return (
                <span
                  key={h.id}
                  title={`${h.name}: ${done ? 'Done' : 'In progress'}`}
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    display: 'grid',
                    placeItems: 'center',
                    width: done ? 15 : 8,
                    height: done ? 15 : 8,
                    transition: 'all 0.25s ease',
                  }}
                >
                  {done ? (
                    <MiniBlossom color={token.flowerPetal} size={15} />
                  ) : (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: token.fill,
                        border: '1px solid rgba(45,37,32,0.12)',
                      }}
                    />
                  )}
                </span>
              );
            })}
          </div>

          <button
            id="habits-add-btn"
            type="button"
            className="btn-icon-circle"
            onClick={onAddHabit}
            aria-label="Add new habit"
            title="Add new habit"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {activeHabits.length === 0 ? (
        <div className="empty-state">
          <div className="serif">Your garden is quiet</div>
          <p style={{ margin: '4px 0 12px', fontSize: 13 }}>Add your first daily ritual to watch wildflowers bloom.</p>
          <button type="button" className="btn-espresso" onClick={onAddHabit}>
            <Plus size={15} /> Create habit
          </button>
        </div>
      ) : (
        <div className="habits-grid">
          {activeHabits.map((habit) => {
            const val = dayLogs[habit.id] || 0;
            const progress = Math.min(1, val / Math.max(1, habit.target));
            const done = progress >= 1;
            const token = PASTEL_PALETTE[habit.color];
            const burst = burstMap[habit.id];

            const metaText =
              habit.target === 1
                ? done
                  ? 'Done'
                  : 'Tap to complete'
                : done
                  ? `${habit.target}${habit.unit === 'm' || habit.unit === 'hours' ? habit.unit[0] : ` ${habit.unit}`}`
                  : `${val} / ${habit.target} ${habit.unit}`;

            return (
              <div
                key={habit.id}
                role="button"
                tabIndex={0}
                className="habit-tile"
                style={{ background: token.tileBg }}
                onClick={() => handleTileClick(habit.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleTileClick(habit.id);
                  }
                }}
                aria-label={`${habit.name}, ${metaText}`}
              >
                {/* Animated rising liquid fill */}
                <div
                  className="habit-liquid"
                  style={{
                    height: `${Math.round(progress * 100)}%`,
                    background: done
                      ? `linear-gradient(180deg, ${token.fill} 0%, ${token.fillStrong}99 100%)`
                      : `linear-gradient(180deg, ${token.fill}d9 0%, ${token.fillStrong}85 100%)`,
                  }}
                >
                  {progress > 0 && progress < 1 && (
                    <svg
                      viewBox="0 0 200 18"
                      preserveAspectRatio="none"
                      className="habit-liquid-wave"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 10 Q25 2 50 10 T100 10 T150 10 T200 10 L200 18 L0 18Z"
                        fill={token.fill}
                      />
                    </svg>
                  )}
                </div>

                {/* Top row: Icon/Check + Streak + Action */}
                <div className="habit-tile-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      className="habit-icon-ring"
                      style={{
                        background: done ? token.ink : 'rgba(255,252,247,0.45)',
                        color: done ? '#f6f1ea' : token.ink,
                        border: done ? 'none' : `1.5px solid ${token.ink}44`,
                      }}
                    >
                      {done ? <Check size={14} strokeWidth={2.6} /> : renderHabitIcon(habit.icon, 14, 1.9)}
                    </span>
                    {habit.streak > 0 && (
                      <span className="habit-streak tabular">
                        <Flame size={11} strokeWidth={2.2} />
                        {habit.streak}
                      </span>
                    )}
                  </div>

                  {!done && habit.target > 1 && (
                    <span
                      className="habit-action-btn"
                      title={`Log +${habit.step} ${habit.unit}`}
                    >
                      <Play size={10} fill="currentColor" strokeWidth={0} />
                    </span>
                  )}
                </div>

                {/* Bottom row: Name & progress */}
                <div className="habit-tile-bottom">
                  <p className="habit-tile-name">{habit.name}</p>
                  <div className="habit-tile-meta tabular">{metaText}</div>
                </div>

                {/* Botanical illustration */}
                <BotanicalFlower
                  flower={habit.flower}
                  color={habit.color}
                  bloomed={done}
                  progress={progress}
                  className="habit-flower"
                />

                {/* Ripple + XP pop */}
                {burst && (
                  <>
                    <span key={`r-${burst.key}`} className="habit-ripple" />
                    <span key={`x-${burst.key}`} className="xp-float">+{burst.xp} XP</span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
