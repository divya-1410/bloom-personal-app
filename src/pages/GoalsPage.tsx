import { useState } from 'react';
import { Check, Link2, Minus, Plus, Trash2, X } from 'lucide-react';
import { renderHabitIcon } from '../components/IconMap';
import { useBloom } from '../context/BloomContext';
import { PASTEL_PALETTE } from '../lib/palette';
import type { Goal, HabitColor } from '../types/bloom';

/**
 * Goals & 2027 Vision Board page faithfully modeled on reference frame 6 ("Where you're headed").
 */
export function GoalsPage() {
  const {
    state,
    addGoal,
    updateGoal,
    deleteGoal,
    toggleGoalMilestone,
    addGoalMilestone,
    addVisionCard,
    deleteVisionCard,
    editState,
  } = useBloom();

  const [tab, setTab] = useState<'goals' | 'vision'>('goals');
  const [modalOpen, setModalOpen] = useState(false);
  const [visionModalOpen, setVisionModalOpen] = useState(false);
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, string>>({});

  // Goal form
  const [title, setTitle] = useState('');
  const [quote, setQuote] = useState('');
  const [category, setCategory] = useState<Goal['category']>('Growth');
  const [color, setColor] = useState<HabitColor>('sage');
  const [targetDate, setTargetDate] = useState('Sep 2027');
  const [kind, setKind] = useState<'counter' | 'milestones'>('counter');
  const [target, setTarget] = useState(20);
  const [unit, setUnit] = useState('sessions');
  const [habitId, setHabitId] = useState('');

  // Vision form
  const [vTitle, setVTitle] = useState('');
  const [vSub, setVSub] = useState('');
  const [vCat, setVCat] = useState('Ritual');
  const [vColor, setVColor] = useState<HabitColor>('lavender');

  const achievedCount = state.goals.filter((g) => g.current >= g.target).length;
  const activeCount = state.goals.length - achievedCount;

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal({
      linkedHabitId: kind === 'counter' && habitId ? habitId : undefined,
      title: title.trim(),
      quote: quote.trim() || 'One quiet step at a time.',
      category,
      color,
      icon: category === 'Mind' ? 'leaf' : category === 'Growth' ? 'book' : category === 'Money' ? 'wallet' : 'sparkles',
      targetDate,
      kind,
      current: 0,
      target: kind === 'counter' ? Math.max(1, target) : 1,
      unit: kind === 'counter' ? unit : 'milestones',
      milestones: kind === 'milestones' ? [{ id: 'm_init', title: 'First small step', done: false }] : [],
    });
    setTitle('');
    setQuote('');
    setModalOpen(false);
  };

  const handleAddVision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vTitle.trim()) return;
    addVisionCard({
      title: vTitle.trim(),
      subtitle: vSub.trim(),
      category: vCat,
      color: vColor,
      accentNote: '2027',
    });
    setVTitle('');
    setVSub('');
    setVisionModalOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Goals</div>
          <h1 className="page-title">Where you&apos;re headed</h1>
          <p className="bloom-card-subtitle tabular" style={{ marginTop: 6 }}>
            {activeCount} active, {achievedCount} achieved
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="segmented">
            <button type="button" className={`segmented-btn ${tab === 'goals' ? 'active' : ''}`} onClick={() => setTab('goals')}>
              Goals
            </button>
            <button type="button" className={`segmented-btn ${tab === 'vision' ? 'active' : ''}`} onClick={() => setTab('vision')}>
              2027 board
            </button>
          </div>
          <button
            type="button"
            className="btn-espresso"
            onClick={() => (tab === 'goals' ? setModalOpen(true) : setVisionModalOpen(true))}
          >
            <Plus size={15} /> {tab === 'goals' ? 'Goal' : 'Card'}
          </button>
        </div>
      </div>

      {tab === 'goals' ? (
        <div className="goals-grid">
          {state.goals.map((goal) => {
            const token = PASTEL_PALETTE[goal.color];
            const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
            const r = 24;
            const circ = 2 * Math.PI * r;
            const linkedHabit = goal.linkedHabitId
              ? state.habits.find((h) => h.id === goal.linkedHabitId)
              : null;

            return (
              <article
                key={goal.id}
                className="bloom-card"
                style={{
                  background: `linear-gradient(145deg, ${token.tileBg} 0%, #efebe4 72%)`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <span
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: token.badgeBg,
                        color: token.ink,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {renderHabitIcon(goal.icon, 18)}
                    </span>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {goal.category} · by {goal.targetDate}
                      </div>
                      <h2 className="serif" style={{ fontSize: 28, lineHeight: 1.05, margin: '2px 0 4px' }}>
                        {goal.title}
                      </h2>
                      <p className="serif-italic" style={{ fontSize: 15, color: 'var(--ink-secondary)', margin: 0 }}>
                        &ldquo;{goal.quote}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Progress ring */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ position: 'relative', width: 58, height: 58, display: 'grid', placeItems: 'center' }}>
                      <svg width="58" height="58" viewBox="0 0 58 58" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                        <circle cx="29" cy="29" r={r} fill="none" stroke="rgba(92,80,71,0.14)" strokeWidth="5" />
                        <circle
                          cx="29"
                          cy="29"
                          r={r}
                          fill="none"
                          stroke={token.ring}
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray={circ}
                          strokeDashoffset={circ * (1 - pct / 100)}
                          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                        />
                      </svg>
                      <span className="tabular" style={{ fontSize: 13, fontWeight: 600 }}>{pct}%</span>
                    </div>
                    <button type="button" onClick={() => deleteGoal(goal.id)} style={{ color: 'var(--ink-faint)', padding: 4 }} title="Delete goal">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {goal.kind === 'counter' ? (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div>
                        <span className="serif tabular" style={{ fontSize: 26 }}>{goal.current} {goal.unit}</span>
                        <span style={{ fontSize: 13, color: 'var(--ink-muted)', marginLeft: 6 }}>of {goal.target} {goal.unit}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-icon-circle"
                          onClick={() => updateGoal(goal.id, { current: Math.max(0, Number((goal.current - (goal.target > 100 ? 100 : 1)).toFixed(1))) })}
                          aria-label="Decrease progress"
                        >
                          <Minus size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon-circle"
                          onClick={() => updateGoal(goal.id, { current: Math.min(goal.target, Number((goal.current + (goal.target > 100 ? 100 : 1)).toFixed(1))) })}
                          aria-label="Increase progress"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <div style={{ height: 7, borderRadius: 999, background: 'rgba(92,80,71,0.12)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: token.fillStrong, borderRadius: 999, transition: 'width 0.4s ease' }} />
                    </div>
                    {linkedHabit && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--ink-muted)', marginTop: 9 }}>
                        <Link2 size={12} /> Counting {linkedHabit.name} automatically
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {goal.milestones.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleGoalMilestone(goal.id, m.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', padding: '4px 0', fontSize: 13.5 }}
                      >
                        <span
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: '50%',
                            display: 'grid',
                            placeItems: 'center',
                            background: m.done ? token.ring : 'rgba(255,252,247,0.7)',
                            border: m.done ? 'none' : '1.5px solid var(--border-strong)',
                            color: '#f7f2eb',
                            flexShrink: 0,
                          }}
                        >
                          {m.done && <Check size={12} strokeWidth={2.6} />}
                        </span>
                        <span style={{ textDecoration: m.done ? 'line-through' : 'none', color: m.done ? 'var(--ink-muted)' : 'var(--ink-primary)' }}>
                          {m.title}
                        </span>
                      </button>
                    ))}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const val = (milestoneDrafts[goal.id] || '').trim();
                        if (!val) return;
                        addGoalMilestone(goal.id, val);
                        setMilestoneDrafts((prev) => ({ ...prev, [goal.id]: '' }));
                      }}
                      style={{ display: 'flex', gap: 8, marginTop: 4 }}
                    >
                      <input
                        className="field-input"
                        placeholder="+ Add a milestone"
                        style={{ padding: '6px 10px', fontSize: 12.5, background: 'rgba(255,252,247,0.5)' }}
                        value={milestoneDrafts[goal.id] || ''}
                        onChange={(e) => setMilestoneDrafts((prev) => ({ ...prev, [goal.id]: e.target.value }))}
                      />
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="three-col-grid">
          {state.visionBoard.map((card) => {
            const token = PASTEL_PALETTE[card.color];
            return (
              <div
                key={card.id}
                className="bloom-card"
                style={{
                  background: `linear-gradient(160deg, ${token.fill}88 0%, ${token.tileBg} 100%)`,
                  minHeight: 190,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: token.ink }}>
                    {card.category}
                  </span>
                  <button type="button" onClick={() => {
                    const title = window.prompt('Title', card.title)?.trim();
                    if (!title) return;
                    const subtitle = window.prompt('Subtitle', card.subtitle) ?? card.subtitle;
                    editState((prev) => ({ ...prev, visionBoard: prev.visionBoard.map((v) => (v.id === card.id ? { ...v, title, subtitle } : v)) }));
                  }}>Edit</button>
                  <button type="button" onClick={() => deleteVisionCard(card.id)} style={{ color: token.ink, opacity: 0.6 }} title="Remove card">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div>
                  <h3 className="serif" style={{ fontSize: 28, lineHeight: 1.05, margin: '12px 0 6px', color: 'var(--ink-primary)' }}>{card.title}</h3>
                  <p className="serif-italic" style={{ fontSize: 15, margin: 0, color: 'var(--ink-secondary)' }}>{card.subtitle}</p>
                </div>
                <div style={{ fontSize: 11.5, color: token.ink, marginTop: 14, opacity: 0.85 }}>{card.accentNote}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Goal Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="bloom-card-title">New goal</h2>
              <button type="button" className="btn-icon-circle" onClick={() => setModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAddGoal} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="field-label">Goal title</label>
                <input className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Paint 12 watercolours" required />
              </div>
              <div>
                <label className="field-label">Guiding line</label>
                <input className="field-input" value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="A quiet intention..." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label">Category</label>
                  <select className="field-select" value={category} onChange={(e) => setCategory(e.target.value as Goal['category'])}>
                    {(['Mind', 'Body', 'Growth', 'Work & Study', 'Money', 'Life'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label">Target date</label>
                  <input className="field-input" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div>
                  <label className="field-label">Tracking style</label>
                  <select className="field-select" value={kind} onChange={(e) => setKind(e.target.value as 'counter' | 'milestones')}>
                    <option value="counter">Counter</option>
                    <option value="milestones">Milestones</option>
                  </select>
                </div>
                {kind === 'counter' && (
                  <>
                    <div>
                      <label className="field-label">Target</label>
                      <input type="number" min={1} className="field-input" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className="field-label">Unit</label>
                      <input className="field-input" value={unit} onChange={(e) => setUnit(e.target.value)} />
                    </div>
                  </>
                )}
              </div>
              <div>
                <span className="field-label">Tint</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(Object.keys(PASTEL_PALETTE) as HabitColor[]).map((c) => (
                    <button key={c} type="button" onClick={() => setColor(c)} style={{ width: 28, height: 28, borderRadius: '50%', background: PASTEL_PALETTE[c].fill, border: color === c ? `2.5px solid ${PASTEL_PALETTE[c].ink}` : '1px solid rgba(0,0,0,0.08)' }} />
                  ))}
                </div>
              </div>
              {kind === 'counter' && (
                <label className="field-label">
                  Count automatically from habit
                  <select className="field-select" value={habitId} onChange={(e) => setHabitId(e.target.value)}>
                    <option value="">None</option>
                    {state.habits.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </label>
              )}
              <div className="modal-footer">
                <button type="button" className="btn-soft" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-espresso">Save goal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Vision Card Modal */}
      {visionModalOpen && (
        <div className="modal-backdrop" onClick={() => setVisionModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="bloom-card-title">Add vision card</h2>
              <button type="button" className="btn-icon-circle" onClick={() => setVisionModalOpen(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAddVision} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="field-label">Title</label>
                <input className="field-input" value={vTitle} onChange={(e) => setVTitle(e.target.value)} required />
              </div>
              <div>
                <label className="field-label">Description</label>
                <textarea className="field-textarea" style={{ minHeight: 70 }} value={vSub} onChange={(e) => setVSub(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label">Theme</label>
                  <input className="field-input" value={vCat} onChange={(e) => setVCat(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Colour</label>
                  <select className="field-select" value={vColor} onChange={(e) => setVColor(e.target.value as HabitColor)}>
                    {(Object.keys(PASTEL_PALETTE) as HabitColor[]).map((c) => <option key={c} value={c}>{PASTEL_PALETTE[c].label}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-soft" onClick={() => setVisionModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-espresso">Add to board</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
