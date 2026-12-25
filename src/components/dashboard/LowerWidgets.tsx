import { occursOn, doneOn } from '../../lib/schedule';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Flame, PinOff, Plus, Snowflake } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';
import { addDays, formatShortDate, toISODate } from '../../lib/date';
import { MOOD_META } from '../../lib/palette';
import type { MoodType } from '../../types/bloom';

/* ================================================================
   1. ORCHARD / BLOSSOM TREE CARD
   ================================================================ */
export function OrchardCard() {
  const { streakDays, state, completedHabitsCount, activeHabits } = useBloom();
  const blossomRatio = activeHabits.length > 0 ? completedHabitsCount / activeHabits.length : 0.4;
  const totalBlossoms = 26;
  const visibleCount = Math.max(12, Math.round(12 + blossomRatio * 14));

  const blossoms = [
    [66, 94, 14, '#e4b7c2'], [86, 82, 16, '#f0ced6'], [110, 74, 18, '#dca5b4'],
    [136, 78, 17, '#e8bfca'], [156, 92, 15, '#c6b0c9'], [54, 114, 15, '#e8c4cd'],
    [82, 108, 17, '#6f9b72'], [104, 100, 18, '#f2d4db'], [128, 102, 18, '#7aa77d'],
    [152, 112, 16, '#e2aebe'], [172, 108, 13, '#6c966e'], [72, 128, 14, '#79a47c'],
    [96, 124, 16, '#e6b8c4'], [120, 124, 16, '#f0d2d9'], [144, 126, 15, '#729c75'],
    [62, 142, 12, '#dda6b5'], [108, 138, 13, '#88b08a'], [134, 140, 12, '#e3bac5'],
    [92, 90, 12, '#739f76'], [142, 90, 13, '#d79ead'], [76, 118, 11, '#f3d8de'],
    [164, 126, 11, '#e6bdc8'], [118, 86, 13, '#c89bae'], [98, 112, 12, '#e9c1cc'],
    [150, 98, 11, '#82aa84'], [48, 128, 10, '#729d74'],
  ];

  const xpPct = Math.min(100, Math.round((state.xpToday / 150) * 100));

  return (
    <section className="bloom-card orchard-card" aria-label="Bloom orchard tree">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="bloom-card-title">Orchard</h2>
        <div style={{ display: 'flex', gap: 6 }}>
          <span
            className="hero-pill tabular"
            style={{ background: 'rgba(255,252,247,0.68)', padding: '4px 10px', fontSize: 12 }}
          >
            <Flame size={12} color="#b56c4e" /> {streakDays}
          </span>
          <span
            className="hero-pill tabular"
            style={{ background: 'rgba(255,252,247,0.68)', padding: '4px 10px', fontSize: 12 }}
          >
            <Snowflake size={12} color="#6b8ea8" /> {state.profile.streakFreezes}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', placeItems: 'center', margin: '10px 0' }}>
        <svg viewBox="0 0 220 265" width="100%" style={{ maxWidth: 230 }} aria-hidden="true">
          {/* Hill */}
          <ellipse cx="110" cy="242" rx="92" ry="18" fill="#6d9970" opacity="0.7" />
          <ellipse cx="110" cy="244" rx="70" ry="10" fill="#527a56" opacity="0.45" />
          {/* Graceful tapered trunk & branches */}
          <path d="M97 242 C100 202 101 168 104 134 C106 126 114 126 116 134 C119 168 120 202 123 242 Z" fill="#6b4f3d" />
          <path d="M108 164 C96 146 80 128 66 108" stroke="#6b4f3d" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M112 158 C126 142 142 126 156 106" stroke="#6b4f3d" strokeWidth="8.5" strokeLinecap="round" fill="none" />
          <path d="M110 144 L110 106" stroke="#6b4f3d" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M95 140 L76 126" stroke="#6b4f3d" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M126 136 L146 122" stroke="#6b4f3d" strokeWidth="4.5" strokeLinecap="round" />
          {/* Canopy blossoms */}
          {blossoms.slice(0, Math.min(totalBlossoms, visibleCount)).map(([cx, cy, r, fill], idx) => (
            <circle key={idx} cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} opacity="0.94" />
          ))}
        </svg>
      </div>

      <div>
        <div
          style={{
            height: 8,
            borderRadius: 999,
            background: 'rgba(63,92,69,0.16)',
            overflow: 'hidden',
            marginBottom: 8,
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.max(12, xpPct)}%`,
              borderRadius: 999,
              background: 'linear-gradient(90deg, #6f9a74 0%, #8eb692 100%)',
              transition: 'width 0.5s ease',
            }}
          />
        </div>
        <div style={{ textAlign: 'center', fontSize: 12.5, color: '#455948', fontWeight: 500 }} className="tabular">
          {state.xpToday} earned today
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   2. GUIDED BREATHE CARD
   ================================================================ */
export function BreatheCard() {
  const { logBreathingSession } = useBloom();
  const [minutes, setMinutes] = useState(1);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(60);
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const phaseTickRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      phaseTickRef.current = (phaseTickRef.current + 1) % 12;
      if (phaseTickRef.current < 4) setPhase('Inhale');
      else if (phaseTickRef.current < 6) setPhase('Hold');
      else setPhase('Exhale');

      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          logBreathingSession(minutes);
          return minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, minutes, logBreathingSession]);

  const handleSelectMin = (m: number) => {
    setMinutes(m);
    setRunning(false);
    setRemaining(m * 60);
  };

  const toggleRun = () => {
    if (!running) {
      phaseTickRef.current = 0;
      setPhase('Inhale');
      if (remaining === 0) setRemaining(minutes * 60);
      setRunning(true);
    } else {
      setRunning(false);
    }
  };

  const scale = running ? (phase === 'Inhale' ? 1.18 : phase === 'Hold' ? 1.18 : 0.84) : 1;
  const mm = String(Math.floor(remaining / 60)).padStart(1, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <section className="bloom-card breathe-card" aria-label="Breathing exercise">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2 className="bloom-card-title">Breathe</h2>
        <span style={{ fontSize: 12, color: '#4f6069' }}>
          {running ? `${mm}:${ss}` : 'A minute is enough'}
        </span>
      </div>

      {/* Concentric overlapping pastel petals */}
      <button
        id="breathe-begin-btn"
        type="button"
        onClick={toggleRun}
        style={{
          position: 'relative',
          height: 124,
          display: 'grid',
          placeItems: 'center',
          margin: '4px 0',
        }}
        aria-label={running ? 'Pause breathing exercise' : 'Begin breathing exercise'}
      >
        <div
          style={{
            position: 'relative',
            width: 112,
            height: 112,
            transform: `scale(${scale})`,
            transition: 'transform 3.8s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
            <span
              key={deg}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: 68,
                height: 68,
                borderRadius: '50%',
                background: i % 2 === 0 ? 'rgba(137, 184, 157, 0.4)' : 'rgba(148, 160, 206, 0.36)',
                transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-16px)`,
              }}
            />
          ))}
        </div>
        <span
          className="serif"
          style={{
            position: 'absolute',
            fontSize: running ? 20 : 22,
            color: '#2e3a3d',
          }}
        >
          {running ? phase : 'Begin'}
        </span>
      </button>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
        {[1, 3, 5, 10].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => handleSelectMin(m)}
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 500,
              background: minutes === m ? '#2d2520' : 'rgba(255,252,247,0.52)',
              color: minutes === m ? '#f6f1e9' : '#434d52',
              transition: 'all 0.18s ease',
            }}
          >
            {m} min
          </button>
        ))}
      </div>
    </section>
  );
}

/* ================================================================
   3. LIFE BALANCE CONCENTRIC RINGS
   ================================================================ */
export function LifeBalanceCard() {
  const { lifeBalance } = useBloom();
  const rings = [
    { key: 'Body', val: lifeBalance.body, r: 58, color: '#a86b51' },
    { key: 'Mind', val: lifeBalance.mind, r: 44, color: '#847cb2' },
    { key: 'Life', val: lifeBalance.life, r: 30, color: '#9c8653' },
  ];

  return (
    <section className="bloom-card" aria-label="Life balance overview" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <h2 className="bloom-card-title" style={{ marginBottom: 8 }}>Life balance</h2>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ position: 'relative', width: 152, height: 152, flexShrink: 0 }}>
          <svg viewBox="0 0 150 150" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
            {rings.map((ring) => {
              const circ = 2 * Math.PI * ring.r;
              const offset = circ * (1 - Math.max(0.04, ring.val / 100));
              return (
                <g key={ring.key}>
                  <circle cx="75" cy="75" r={ring.r} fill="none" stroke="rgba(92,80,71,0.1)" strokeWidth="9.5" />
                  <circle
                    cx="75"
                    cy="75"
                    r={ring.r}
                    fill="none"
                    stroke={ring.color}
                    strokeWidth="9.5"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
                  />
                </g>
              );
            })}
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            <span className="serif tabular" style={{ fontSize: 28, color: 'var(--ink-primary)' }}>
              {lifeBalance.overall}%
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
          {rings.map((ring) => (
            <div key={ring.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 500 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: ring.color }} />
                {ring.key}
              </span>
              <span className="tabular" style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                {ring.val}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   4. CONSISTENCY HEATMAP (37 WEEKS)
   ================================================================ */
export function ConsistencyCard() {
  const { state, todayIso } = useBloom();
  const [hoverInfo, setHoverInfo] = useState<{ iso: string; val: number } | null>(null);

  const cells = useMemo(() => {
    const today = new Date();
    const total = 37 * 7;
    return Array.from({ length: total }, (_, idx) => {
      const d = addDays(today, -(total - 1 - idx));
      const iso = toISODate(d);
      const val = state.consistencyHistory[iso] ?? 0;
      return { iso, val, isToday: iso === todayIso };
    });
  }, [state.consistencyHistory, todayIso]);

  const colorFor = (v: number) => {
    if (v <= 0.01) return 'rgba(120, 106, 94, 0.13)';
    if (v < 0.35) return '#cbb9aa';
    if (v < 0.6) return '#aa8c75';
    if (v < 0.82) return '#8d6d56';
    return '#74543e';
  };

  return (
    <section className="bloom-card" aria-label="37 week consistency tracker">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12, gap: 12 }}>
        <h2 className="bloom-card-title">Consistency, last 37 weeks</h2>
        <span style={{ fontSize: 12, color: 'var(--ink-muted)', minHeight: 16 }}>
          {hoverInfo ? `${formatShortDate(hoverInfo.iso)} · ${Math.round(hoverInfo.val * 100)}% bloom` : ''}
        </span>
      </div>
      <div className="heatmap-scroll-wrap">
        <div className="heatmap-grid" onMouseLeave={() => setHoverInfo(null)}>
          {cells.map((cell) => (
            <div
              key={cell.iso}
              className="heatmap-cell"
              title={`${cell.iso}: ${Math.round(cell.val * 100)}%`}
              onMouseEnter={() => setHoverInfo(cell)}
              style={{
                background: colorFor(cell.val),
                outline: cell.isToday ? '2px solid var(--accent-espresso)' : 'none',
                outlineOffset: cell.isToday ? '1px' : '0',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ================================================================
   5. TOP THREE PRIORITIES CARD
   ================================================================ */
export function PrioritiesCard() {
  const { state, todayIso, toggleTaskComplete, addTask, updateTask } = useBloom();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const topThree = state.tasks
    .filter((t) => t.isTopPriority && occursOn(t, todayIso))
    .map((t) => ({ ...t, completed: doneOn(t, todayIso) }))
    .slice(0, 3);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    addTask({
      title: draft.trim(),
      date: todayIso,
      priority: 'high',
      category: 'life',
      recurrence: 'none',
      isTopPriority: true,
      topPriorityOrder: topThree.length + 1,
    });
    setDraft('');
    setEditing(false);
  };

  return (
    <section className="bloom-card" aria-label="Top three priorities">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <h2 className="bloom-card-title">Top three</h2>
          <p className="bloom-card-subtitle">What matters most today</p>
        </div>
        {topThree.length < 3 && (
          <button
            type="button"
            className="btn-icon-circle"
            onClick={() => setEditing((v) => !v)}
            aria-label="Add priority"
          >
            <Plus size={15} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {topThree.map((task, idx) => (
          <div
            key={task.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '11px 14px',
              borderRadius: 14,
              background: task.completed ? 'rgba(115,152,121,0.12)' : 'var(--bg-card-soft)',
              border: '1px solid var(--border-hairline)',
              transition: 'all 0.2s ease',
            }}
          >
            <button
              type="button"
              onClick={() => toggleTaskComplete(task.id, todayIso)}
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                background: task.completed ? 'var(--accent-espresso)' : 'rgba(255,252,247,0.7)',
                border: task.completed ? 'none' : '1px solid var(--border-strong)',
                color: task.completed ? '#f7f2eb' : 'var(--ink-secondary)',
              }}
              aria-label={`Mark "${task.title}" ${task.completed ? 'incomplete' : 'complete'}`}
            >
              {task.completed ? (
                <Check size={13} strokeWidth={2.6} />
              ) : (
                <span className="serif-italic" style={{ fontSize: 15, lineHeight: 1 }}>{idx + 1}</span>
              )}
            </button>
            <span
              style={{
                flex: 1,
                fontSize: 13.5,
                fontWeight: 500,
                textDecoration: task.completed ? 'line-through' : 'none',
                color: task.completed ? 'var(--ink-muted)' : 'var(--ink-primary)',
              }}
            >
              {task.title}
            </span>
            <button
              type="button"
              onClick={() => updateTask(task.id, { isTopPriority: false })}
              title="Unpin priority"
              aria-label="Unpin priority"
              style={{ color: 'var(--ink-faint)', padding: 4 }}
            >
              <PinOff size={13} />
            </button>
          </div>
        ))}

        {topThree.length === 0 && !editing && (
          <div className="empty-state" style={{ padding: '18px 14px' }}>
            Choose up to three quiet anchors for today.
          </div>
        )}

        {editing && (
          <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8 }}>
            <input
              className="field-input"
              placeholder="Write a gentle priority..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn-espresso" style={{ padding: '8px 14px' }}>Add</button>
          </form>
        )}
      </div>
    </section>
  );
}

/* ================================================================
   6. DAY HORIZON SCHEDULE + MOOD CHECK-IN
   ================================================================ */
export function DayHorizonCard({ onOpenPlanner }: { onOpenPlanner: () => void }) {
  const { state, todayIso, todayMood, addMoodEntry } = useBloom();
  const [moodOpen, setMoodOpen] = useState(false);
  const [moodNote, setMoodNote] = useState('');

  const todayTasks = state.tasks
    .filter((t) => occursOn(t, todayIso) && t.time)
    .map((t) => ({ ...t, completed: doneOn(t, todayIso) }))
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  const hourNow = new Date().getHours() + new Date().getMinutes() / 60;
  const nowRatio = Math.max(0.05, Math.min(0.95, (hourNow - 8) / 14));

  const timeToRatio = (timeStr?: string) => {
    if (!timeStr) return 0.5;
    const [h, m] = timeStr.split(':').map(Number);
    return Math.max(0.08, Math.min(0.92, ((h || 9) + (m || 0) / 60 - 7) / 15));
  };

  // Compute staggered pill positions so adjacent morning/afternoon pills never overlap
  const placedPills = todayTasks.slice(0, 5).reduce<{ task: (typeof todayTasks)[number]; leftPct: number; topPx: number }[]>(
    (acc, task) => {
      const leftPct = timeToRatio(task.time) * 100;
      const prev = acc[acc.length - 1];
      const tooClose = prev && Math.abs(leftPct - prev.leftPct) < 13;
      const topPx = tooClose ? (prev.topPx === 14 ? 46 : 14) : task.completed ? 46 : 14;
      acc.push({ task, leftPct, topPx });
      return acc;
    },
    []
  );

  return (
    <section
      className="bloom-card"
      style={{
        padding: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(100deg, #dde4dd 0%, #dcdcd4 40%, #d8c6be 68%, #474264 100%)',
      }}
      aria-label="Daily schedule horizon and mood check-in"
    >
      <div style={{ padding: '18px 20px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <div>
          <h2 className="bloom-card-title">Day horizon</h2>
          <p className="bloom-card-subtitle" style={{ color: 'rgba(45,37,32,0.7)' }}>
            {todayTasks.length} scheduled moments today
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            id="mood-checkin-btn"
            type="button"
            onClick={() => setMoodOpen((v) => !v)}
            className="hero-pill"
            style={{
              background: 'rgba(255,252,247,0.74)',
              color: 'var(--ink-primary)',
              fontSize: 12,
              padding: '5px 12px',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: todayMood ? MOOD_META[todayMood.mood].dot : '#a08c7a',
              }}
            />
            {todayMood ? MOOD_META[todayMood.mood].label : 'Check mood'}
          </button>
          <button
            type="button"
            onClick={onOpenPlanner}
            className="hero-pill"
            style={{ background: 'rgba(255,252,247,0.52)', color: 'var(--ink-primary)', fontSize: 12, padding: '5px 11px' }}
          >
            Planner
          </button>
        </div>
      </div>

      {/* Inline Mood Check-in Drawer */}
      {moodOpen && (
        <div
          style={{
            margin: '0 18px 8px',
            padding: '12px 14px',
            borderRadius: 16,
            background: 'rgba(244,240,234,0.92)',
            backdropFilter: 'blur(8px)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 8, color: 'var(--ink-secondary)' }}>
            How are you feeling right now?
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            {(Object.keys(MOOD_META) as MoodType[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  addMoodEntry(m, moodNote);
                  setMoodNote('');
                  setMoodOpen(false);
                }}
                style={{
                  padding: '5px 11px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 500,
                  background: MOOD_META[m].tint,
                  color: MOOD_META[m].color,
                  border: `1px solid ${MOOD_META[m].dot}55`,
                }}
              >
                {MOOD_META[m].label}
              </button>
            ))}
          </div>
          <input
            className="field-input"
            placeholder="Optional soft note about your mood..."
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
            style={{ padding: '7px 10px', fontSize: 12.5 }}
          />
        </div>
      )}

      {/* Rolling green horizon timeline */}
      <div style={{ position: 'relative', height: 112 }}>
        <svg viewBox="0 0 600 112" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
          <path d="M0 78 Q120 44 260 66 Q430 88 600 54 L600 112 L0 112Z" fill="#6b936d" opacity="0.72" />
          <path d="M0 90 Q170 68 350 86 Q480 96 600 72 L600 112 L0 112Z" fill="#466c49" opacity="0.88" />
          {/* Current time marker */}
          <line
            x1={nowRatio * 600}
            y1="0"
            x2={nowRatio * 600}
            y2="112"
            stroke="rgba(255,252,246,0.75)"
            strokeWidth="2"
          />
          <circle cx={nowRatio * 600} cy="62" r="4" fill="#fffaf0" />
        </svg>

        {/* Plotted task bubbles (staggered vertically to prevent overlap) */}
        {placedPills.map(({ task, leftPct, topPx }) => (
          <button
            key={task.id}
            type="button"
            onClick={onOpenPlanner}
            title={`${task.time} · ${task.title}`}
            style={{
              position: 'absolute',
              left: `${leftPct}%`,
              top: topPx,
              transform: 'translateX(-50%)',
              background: 'rgba(247,243,236,0.9)',
              color: 'var(--ink-primary)',
              borderRadius: 999,
              padding: '3px 9px',
              fontSize: 11,
              fontWeight: 500,
              whiteSpace: 'nowrap',
              maxWidth: 110,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              boxShadow: '0 2px 8px rgba(34,28,24,0.14)',
              textDecoration: task.completed ? 'line-through' : 'none',
            }}
          >
            {task.time}
          </button>
        ))}

        {/* Time labels */}
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 8,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'rgba(245,240,232,0.88)',
          }}
        >
          <span>7 am</span>
          <span>11 am</span>
          <span>3 pm</span>
          <span>7 pm</span>
          <span>10 pm</span>
        </div>
      </div>
    </section>
  );
}
