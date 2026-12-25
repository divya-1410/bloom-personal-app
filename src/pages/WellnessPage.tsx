import { WellnessInsights } from '../components/Insights';
import { useState } from 'react';
import { Check, Footprints, Plus, Trash2 } from 'lucide-react';
import { BreatheCard } from '../components/dashboard/LowerWidgets';
import { SleepCard } from '../components/dashboard/SleepCard';
import { WaterCard } from '../components/dashboard/WaterCard';
import { useBloom } from '../context/BloomContext';
import { formatShortDate } from '../lib/date';
import { MOOD_META } from '../lib/palette';
import type { MoodType, SelfCareItem } from '../types/bloom';

export function WellnessPage() {
  const {
    state,
    todayIso,
    updateWellnessDay,
    toggleSelfCare,
    addSelfCareItem,
    deleteSelfCareItem,
    addMoodEntry,
    deleteMoodEntry,
    todaySleep,
    updateSleepLog,
  } = useBloom();

  const dayWell = state.wellnessDays[todayIso] || {
    steps: 0,
    movementMinutes: 0,
    workoutNote: '',
    waterGlasses: state.waterLogs[todayIso] || 0,
    breathingMinutes: 0,
  };
  const stepGoal = state.profile.stepGoal || 10000;
  const stepPct = Math.min(100, Math.round((dayWell.steps / Math.max(1, stepGoal)) * 100));

  const [newRitual, setNewRitual] = useState('');
  const [newPeriod, setNewPeriod] = useState<SelfCareItem['period']>('evening');
  const [moodPick, setMoodPick] = useState<MoodType>('calm');
  const [moodNote, setMoodNote] = useState('');

  const handleAddRitual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRitual.trim()) return;
    addSelfCareItem(newRitual.trim(), newPeriod);
    setNewRitual('');
  };

  const handleLogMood = (e: React.FormEvent) => {
    e.preventDefault();
    addMoodEntry(moodPick, moodNote);
    setMoodNote('');
  };

  const r = 46;
  const circ = 2 * Math.PI * r;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Wellness</div>
          <h1 className="page-title">Body & calm</h1>
        </div>
      </div>

      {/* Sleep + Water + Breathe Row */}
      <div className="three-col-grid" style={{ marginBottom: 18 }}>
        <SleepCard />
        <WaterCard />
        <BreatheCard />
      </div>

      {/* Movement & Steps + Sleep Details */}
      <div className="two-col-grid" style={{ marginBottom: 18 }}>
        <section className="bloom-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h2 className="bloom-card-title">Movement & steps</h2>
              <p className="bloom-card-subtitle">Daily gentle motion</p>
            </div>
            <Footprints size={20} color="#a78c6d" />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 112, height: 112, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <svg width="112" height="112" viewBox="0 0 112 112" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                <circle cx="56" cy="56" r={r} fill="none" stroke="rgba(167,140,109,0.18)" strokeWidth="9" />
                <circle
                  cx="56"
                  cy="56"
                  r={r}
                  fill="none"
                  stroke="#a78c6d"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - stepPct / 100)}
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <span className="serif tabular" style={{ fontSize: 22 }}>{stepPct}%</span>
            </div>

            <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label className="field-label" htmlFor="w-steps">Steps today (goal {stepGoal.toLocaleString()})</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="w-steps"
                    type="number"
                    min={0}
                    step={250}
                    className="field-input tabular"
                    value={dayWell.steps}
                    onChange={(e) => updateWellnessDay(todayIso, { steps: Math.max(0, Number(e.target.value)) })}
                  />
                  <button
                    type="button"
                    className="btn-soft"
                    onClick={() => updateWellnessDay(todayIso, { steps: dayWell.steps + 1000 })}
                  >
                    +1k
                  </button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: 8 }}>
                <div>
                  <label className="field-label" htmlFor="w-mins">Minutes</label>
                  <input
                    id="w-mins"
                    type="number"
                    min={0}
                    className="field-input tabular"
                    value={dayWell.movementMinutes}
                    onChange={(e) => updateWellnessDay(todayIso, { movementMinutes: Math.max(0, Number(e.target.value)) })}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="w-workout">Activity note</label>
                  <input
                    id="w-workout"
                    className="field-input"
                    placeholder="e.g. Morning walk"
                    value={dayWell.workoutNote || ''}
                    onChange={(e) => updateWellnessDay(todayIso, { workoutNote: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bloom-card">
          <h2 className="bloom-card-title" style={{ marginBottom: 4 }}>Rest details</h2>
          <p className="bloom-card-subtitle" style={{ marginBottom: 14 }}>Tonight&apos;s sleep schedule & quality</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <div>
              <label className="field-label" htmlFor="w-bed">Bedtime</label>
              <input
                id="w-bed"
                type="time"
                className="field-input"
                value={todaySleep.bedtime}
                onChange={(e) => updateSleepLog({ ...todaySleep, bedtime: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="w-wake">Wake time</label>
              <input
                id="w-wake"
                type="time"
                className="field-input"
                value={todaySleep.wakeTime}
                onChange={(e) => updateSleepLog({ ...todaySleep, wakeTime: e.target.value })}
              />
            </div>
          </div>

          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--ink-secondary)', marginBottom: 6 }}>Sleep quality</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[1, 2, 3, 4, 5].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => updateSleepLog({ ...todaySleep, quality: q })}
                style={{
                  flex: 1,
                  padding: '8px 0',
                  borderRadius: 12,
                  fontSize: 13,
                  fontWeight: 600,
                  background: todaySleep.quality === q ? '#847eb2' : 'var(--bg-card-soft)',
                  color: todaySleep.quality === q ? '#f7f4fb' : 'var(--ink-secondary)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                {q}
              </button>
            ))}
          </div>
          <p className="bloom-card-subtitle" style={{ marginTop: 12 }}>
            Breathing logged today: <strong className="tabular">{dayWell.breathingMinutes} min</strong>
          </p>
        </section>
      </div>

      {/* Self-care Checklist + Mood History */}
      <div className="two-col-grid">
        <section className="bloom-card">
          <h2 className="bloom-card-title" style={{ marginBottom: 4 }}>Self-care rituals</h2>
          <p className="bloom-card-subtitle" style={{ marginBottom: 14 }}>Soft anchors for morning, afternoon & night</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {(['morning', 'afternoon', 'evening'] as const).map((period) => {
              const items = state.selfCare.filter((s) => s.period === period);
              return (
                <div key={period}>
                  <div style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--ink-muted)', marginBottom: 7, fontWeight: 600 }}>
                    {period}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {items.map((item) => {
                      const done = item.completedDates.includes(todayIso);
                      return (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '9px 12px',
                            borderRadius: 12,
                            background: done ? 'rgba(160,126,157,0.14)' : 'var(--bg-card-soft)',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => toggleSelfCare(item.id)}
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: '50%',
                              display: 'grid',
                              placeItems: 'center',
                              background: done ? '#a07e9d' : 'rgba(255,252,247,0.8)',
                              border: done ? 'none' : '1.5px solid var(--border-strong)',
                              color: '#fff',
                              flexShrink: 0,
                            }}
                          >
                            {done && <Check size={12} strokeWidth={2.5} />}
                          </button>
                          <span style={{ flex: 1, fontSize: 13.5, textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--ink-muted)' : 'var(--ink-primary)' }}>
                            {item.label}
                          </span>
                          <button type="button" onClick={() => deleteSelfCareItem(item.id)} style={{ color: 'var(--ink-faint)' }} title="Remove ritual">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleAddRitual} style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <input className="field-input" placeholder="Add a self-care ritual..." value={newRitual} onChange={(e) => setNewRitual(e.target.value)} />
            <select className="field-select" style={{ width: 120 }} value={newPeriod} onChange={(e) => setNewPeriod(e.target.value as SelfCareItem['period'])}>
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
            </select>
            <button type="submit" className="btn-espresso" style={{ padding: '0 14px' }} aria-label="Add ritual">
              <Plus size={15} />
            </button>
          </form>
        </section>

        <section className="bloom-card">
          <h2 className="bloom-card-title" style={{ marginBottom: 4 }}>Mood history</h2>
          <p className="bloom-card-subtitle" style={{ marginBottom: 14 }}>Notice your gentle emotional patterns</p>

          <form onSubmit={handleLogMood} style={{ padding: 14, borderRadius: 16, background: 'var(--bg-card-soft)', marginBottom: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {(Object.keys(MOOD_META) as MoodType[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMoodPick(m)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 500,
                    background: moodPick === m ? MOOD_META[m].dot : MOOD_META[m].tint,
                    color: moodPick === m ? '#fffaf4' : MOOD_META[m].color,
                  }}
                >
                  {MOOD_META[m].label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="field-input" placeholder="A quick reflection..." value={moodNote} onChange={(e) => setMoodNote(e.target.value)} />
              <button type="submit" className="btn-espresso">Log</button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 9, maxHeight: 310, overflowY: 'auto' }}>
            {[...state.moodEntries].reverse().map((entry) => {
              const meta = MOOD_META[entry.mood];
              return (
                <div
                  key={entry.id}
                  style={{
                    padding: '11px 13px',
                    borderRadius: 14,
                    background: meta.tint,
                    border: `1px solid ${meta.dot}35`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: meta.dot }} />
                      <strong style={{ fontSize: 13, color: meta.color }}>{meta.label}</strong>
                      <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{formatShortDate(entry.date)}</span>
                    </div>
                    {entry.note && <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', margin: '4px 0 0' }}>{entry.note}</p>}
                  </div>
                  <button type="button" onClick={() => deleteMoodEntry(entry.id)} style={{ color: 'var(--ink-faint)' }} aria-label="Delete mood log">
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      <WellnessInsights />
    </div>
  );
}
