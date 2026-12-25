import { HabitAnalytics } from '../components/Insights';
import { useMemo, useState } from 'react';
import { Check, Flame, Pencil, Plus, Trash2, X } from 'lucide-react';
import { BotanicalFlower } from '../components/Botanicals';
import { HABIT_ICON_OPTIONS, renderHabitIcon } from '../components/IconMap';
import { useBloom } from '../context/BloomContext';
import { addDays, formatWeekdayShort, toISODate } from '../lib/date';
import { PASTEL_PALETTE } from '../lib/palette';
import type { FlowerType, Habit, HabitCategory, HabitColor, HabitIcon } from '../types/bloom';

export function HabitsPage() {
  const { activeHabits, state, todayIso, toggleHabit, addHabit, updateHabit, deleteHabit, editState } = useBloom();
  const [filterCat, setFilterCat] = useState<'all' | HabitCategory>('all');
  const [editing, setEditing] = useState<Habit | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<HabitIcon>('sparkles');
  const [color, setColor] = useState<HabitColor>('sage');
  const [flower, setFlower] = useState<FlowerType>('daisy');
  const [category, setCategory] = useState<HabitCategory>('mind');
  const [target, setTarget] = useState(1);
  const [step, setStep] = useState(1);
  const [unit, setUnit] = useState('done');
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'weekly'>('daily');

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(new Date(), -(6 - i))),
    []
  );

  const visibleHabits = activeHabits.filter((h) => filterCat === 'all' || h.category === filterCat);

  const moveUp = (index: number) => {
    const [a, b] = [visibleHabits[index - 1].id, visibleHabits[index].id];
    editState((prev) => {
      const habits = [...prev.habits];
      const i = habits.findIndex((h) => h.id === a), j = habits.findIndex((h) => h.id === b);
      [habits[i], habits[j]] = [habits[j], habits[i]];
      return { ...prev, habits };
    });
  };

  const openCreate = () => {
    setEditing(null);
    setName('');
    setIcon('sparkles');
    setColor('sage');
    setFlower('daisy');
    setCategory('mind');
    setTarget(1);
    setStep(1);
    setUnit('done');
    setFrequency('daily');
    setModalOpen(true);
  };

  const openEdit = (h: Habit) => {
    setEditing(h);
    setName(h.name);
    setIcon(h.icon);
    setColor(h.color);
    setFlower(h.flower);
    setCategory(h.category);
    setTarget(h.target);
    setStep(h.step);
    setUnit(h.unit);
    setFrequency(h.frequency);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      icon,
      color,
      flower,
      category,
      target: Math.max(1, Number(target) || 1),
      step: Math.max(1, Number(step) || 1),
      unit: unit.trim() || 'done',
      frequency,
      xpReward: 10,
    };
    if (editing) {
      updateHabit(editing.id, payload);
    } else {
      addHabit(payload);
    }
    setModalOpen(false);
  };

  const longestStreak = activeHabits.reduce((max, h) => Math.max(max, h.streak), 0);
  const todayRate = useMemo(() => {
    if (activeHabits.length === 0) return 0;
    const logs = state.habitLogs[todayIso] || {};
    const done = activeHabits.filter((h) => (logs[h.id] || 0) >= h.target).length;
    return Math.round((done / activeHabits.length) * 100);
  }, [activeHabits, state.habitLogs, todayIso]);

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Habits</div>
          <h1 className="page-title">Daily rituals</h1>
        </div>
        <button id="habits-page-add" type="button" className="btn-espresso" onClick={openCreate}>
          <Plus size={15} /> New habit
        </button>
      </div>

      {/* Analytics summary */}
      <div className="three-col-grid" style={{ marginBottom: 18 }}>
        <div className="bloom-card">
          <div className="bloom-card-subtitle">Active rituals</div>
          <div className="serif tabular" style={{ fontSize: 40, lineHeight: 1.05, marginTop: 4 }}>{activeHabits.length}</div>
        </div>
        <div className="bloom-card">
          <div className="bloom-card-subtitle">Today&apos;s bloom</div>
          <div className="serif tabular" style={{ fontSize: 40, lineHeight: 1.05, marginTop: 4 }}>{todayRate}%</div>
        </div>
        <div className="bloom-card">
          <div className="bloom-card-subtitle">Longest streak</div>
          <div className="serif tabular" style={{ fontSize: 40, lineHeight: 1.05, marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
            {longestStreak} days <Flame size={22} color="#b56c4e" />
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(['all', 'body', 'mind', 'life'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={filterCat === cat ? 'btn-espresso' : 'btn-soft'}
            style={{ textTransform: 'capitalize', padding: '6px 14px', fontSize: 12.5 }}
          >
            {cat === 'all' ? 'All areas' : cat}
          </button>
        ))}
      </div>

      {/* 7-day Habit Matrix */}
      <section className="bloom-card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', minWidth: 640 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', fontSize: 12, fontWeight: 500, color: 'var(--ink-muted)', padding: '0 8px' }}>Ritual</th>
              <th style={{ textAlign: 'center', fontSize: 12, fontWeight: 500, color: 'var(--ink-muted)', width: 72 }}>Streak</th>
              {weekDays.map((d) => (
                <th key={toISODate(d)} style={{ textAlign: 'center', fontSize: 11.5, fontWeight: 500, color: toISODate(d) === todayIso ? 'var(--accent-espresso)' : 'var(--ink-muted)', width: 52 }}>
                  <div>{formatWeekdayShort(d)}</div>
                  <div className="tabular">{d.getDate()}</div>
                </th>
              ))}
              <th style={{ textAlign: 'right', fontSize: 12, fontWeight: 500, color: 'var(--ink-muted)', width: 82 }}>Edit</th>
            </tr>
          </thead>
          <tbody>
            {visibleHabits.map((h, index) => {
              const token = PASTEL_PALETTE[h.color];
              return (
                <tr key={h.id}>
                  <td style={{ padding: '10px 12px', background: token.tileBg, borderRadius: '14px 0 0 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          background: token.fill,
                          color: token.ink,
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {renderHabitIcon(h.icon, 14)}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{h.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                          <span style={{ textTransform: 'capitalize' }}>{h.category}</span> · {h.target} {h.unit} · <span style={{ textTransform: 'capitalize' }}>{h.frequency}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: 'center', background: token.tileBg }}>
                    <span className="tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12.5, fontWeight: 600, color: token.ink }}>
                      <Flame size={12} /> {h.streak}
                    </span>
                  </td>
                  {weekDays.map((d) => {
                    const iso = toISODate(d);
                    const done = (state.habitLogs[iso]?.[h.id] || 0) >= h.target;
                    return (
                      <td key={iso} style={{ textAlign: 'center', background: token.tileBg }}>
                        <button
                          type="button"
                          onClick={() => toggleHabit(h.id, iso)}
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 9,
                            background: done ? token.ink : 'rgba(255,252,247,0.6)',
                            border: done ? 'none' : '1px solid rgba(45,37,32,0.12)',
                            color: '#f7f2eb',
                            display: 'inline-grid',
                            placeItems: 'center',
                            transition: 'all 0.16s ease',
                          }}
                          aria-label={`${h.name} on ${iso}: ${done ? 'done' : 'not done'}`}
                        >
                          {done && <Check size={14} strokeWidth={2.6} />}
                        </button>
                      </td>
                    );
                  })}
                  <td style={{ textAlign: 'right', padding: '0 10px', background: token.tileBg, borderRadius: '0 14px 14px 0' }}>
                    <button type="button" disabled={index === 0} onClick={() => moveUp(index)} style={{ padding: 6 }} aria-label={`Move ${h.name} up`}>↑</button>
                    <button type="button" onClick={() => openEdit(h)} style={{ padding: 6, color: 'var(--ink-secondary)' }} aria-label={`Edit ${h.name}`}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" onClick={() => deleteHabit(h.id)} style={{ padding: 6, color: '#8b463d' }} aria-label={`Delete ${h.name}`}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <HabitAnalytics />

      {/* Create/Edit Habit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={editing ? 'Edit habit' : 'New habit'}>
            <div className="modal-header">
              <h2 className="bloom-card-title">{editing ? 'Edit habit' : 'Create habit'}</h2>
              <button type="button" className="btn-icon-circle" onClick={() => setModalOpen(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <div style={{ width: 96, height: 84, borderRadius: 16, background: PASTEL_PALETTE[color].tileBg, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', border: '1px solid var(--border-hairline)' }}>
                <BotanicalFlower flower={flower} color={color} bloomed={true} />
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="field-label" htmlFor="h-name">Name</label>
                <input id="h-name" className="field-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Morning sunlight walk" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div>
                  <label className="field-label" htmlFor="h-target">Target</label>
                  <input id="h-target" type="number" min={1} className="field-input" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label" htmlFor="h-step">Step</label>
                  <input id="h-step" type="number" min={1} className="field-input" value={step} onChange={(e) => setStep(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label" htmlFor="h-unit">Unit</label>
                  <input id="h-unit" className="field-input" value={unit} onChange={(e) => setUnit(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div>
                  <label className="field-label" htmlFor="h-cat">Category</label>
                  <select id="h-cat" className="field-select" value={category} onChange={(e) => setCategory(e.target.value as HabitCategory)}>
                    <option value="body">Body</option>
                    <option value="mind">Mind</option>
                    <option value="life">Life</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="h-flower">Flower</label>
                  <select id="h-flower" className="field-select" value={flower} onChange={(e) => setFlower(e.target.value as FlowerType)}>
                    <option value="daisy">Daisy</option>
                    <option value="lavender">Lavender</option>
                    <option value="cosmos">Cosmos</option>
                    <option value="tulip">Tulip</option>
                    <option value="poppy">Poppy</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="h-freq">Frequency</label>
                  <select id="h-freq" className="field-select" value={frequency} onChange={(e) => setFrequency(e.target.value as 'daily' | 'weekdays' | 'weekly')}>
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              </div>
              <div>
                <span className="field-label">Colour</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(Object.keys(PASTEL_PALETTE) as HabitColor[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: '50%',
                        background: PASTEL_PALETTE[c].fill,
                        border: color === c ? `2.5px solid ${PASTEL_PALETTE[c].ink}` : '1px solid rgba(0,0,0,0.1)',
                      }}
                      title={PASTEL_PALETTE[c].label}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="field-label">Icon</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 6 }}>
                  {HABIT_ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      title={opt.label}
                      onClick={() => setIcon(opt.id)}
                      style={{
                        height: 34,
                        borderRadius: 10,
                        display: 'grid',
                        placeItems: 'center',
                        background: icon === opt.id ? 'var(--accent-espresso)' : 'var(--bg-card-soft)',
                        color: icon === opt.id ? '#f7f2eb' : 'var(--ink-secondary)',
                      }}
                    >
                      {renderHabitIcon(opt.id, 15)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-soft" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-espresso">{editing ? 'Save changes' : 'Create habit'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
