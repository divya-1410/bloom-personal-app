import { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Repeat,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useBloom } from '../context/BloomContext';
import {
  addDays,
  formatLongDate,
  formatMonthYear,
  formatWeekdayShort,
  getMonthGrid,
  getWeekDates,
  toISODate,
} from '../lib/date';
import { occursOn, doneOn } from '../lib/schedule';
import type { HabitCategory, RecurrenceRule, TaskPriority } from '../types/bloom';

type PlannerView = 'daily' | 'weekly' | 'monthly';

const PRIORITY_COLORS: Record<TaskPriority, { bg: string; ink: string }> = {
  high: { bg: 'rgba(181, 107, 94, 0.16)', ink: '#7e4338' },
  medium: { bg: 'rgba(167, 140, 109, 0.18)', ink: '#655037' },
  low: { bg: 'rgba(115, 152, 121, 0.16)', ink: '#3d5e43' },
};

export function PlannerPage() {
  const { state, todayIso, addTask, toggleTaskComplete, deleteTask, updateTask } = useBloom();
  const [view, setView] = useState<PlannerView>('daily');
  const [anchor, setAnchor] = useState<Date>(new Date());
  const [selectedIso, setSelectedIso] = useState<string>(todayIso);
  const [filterPriority, setFilterPriority] = useState<'all' | TaskPriority>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Add Task Form
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState('10:00');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<HabitCategory>('life');
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none');
  const [reminder, setReminder] = useState('');
  const [notes, setNotes] = useState('');
  const [pinTop, setPinTop] = useState(false);

  const selectedTasks = useMemo(() => {
    return state.tasks
      .filter((t) => occursOn(t, selectedIso))
      .filter((t) => filterPriority === 'all' || t.priority === filterPriority)
      .sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59'));
  }, [state.tasks, selectedIso, filterPriority]);

  const weekDates = useMemo(() => getWeekDates(anchor), [anchor]);
  const monthGrid = useMemo(() => getMonthGrid(anchor.getFullYear(), anchor.getMonth()), [anchor]);

  const [editingId, setEditingId] = useState<string | null>(null);

  const openEditModal = (id: string) => {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    setEditingId(id);
    setTitle(t.title); setDate(t.date); setTime(t.time || ''); setPriority(t.priority);
    setCategory(t.category || 'life'); setRecurrence(t.recurrence); setReminder(t.reminder || '');
    setNotes(t.notes || ''); setPinTop(Boolean(t.isTopPriority));
    setModalOpen(true);
  };

  const openAddModal = (presetIso?: string) => {
    setEditingId(null);
    setDate(presetIso || selectedIso);
    setTitle('');
    setNotes('');
    setReminder('');
    setPinTop(false);
    setModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const fields = {
      title: title.trim(),
      date,
      time: time || undefined,
      priority,
      category,
      recurrence,
      reminder: reminder || undefined,
      notes: notes.trim() || undefined,
      isTopPriority: pinTop,
    };
    if (editingId) updateTask(editingId, fields);
    else addTask({ ...fields, durationMinutes: 45 });
    setModalOpen(false);
  };

  const shiftAnchor = (dir: number) => {
    if (view === 'daily') {
      const next = addDays(new Date(`${selectedIso}T12:00:00`), dir);
      setSelectedIso(toISODate(next));
      setAnchor(next);
    } else if (view === 'weekly') {
      setAnchor((d) => addDays(d, dir * 7));
    } else {
      setAnchor((d) => new Date(d.getFullYear(), d.getMonth() + dir, 1));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Planner</div>
          <h1 className="page-title">Gentle rhythm</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="segmented" role="tablist" aria-label="Planner view">
            {(['daily', 'weekly', 'monthly'] as const).map((v) => (
              <button
                key={v}
                id={`planner-view-${v}`}
                type="button"
                className={`segmented-btn ${view === v ? 'active' : ''}`}
                style={{ textTransform: 'capitalize' }}
                onClick={() => setView(v)}
              >
                {v}
              </button>
            ))}
          </div>

          <button id="planner-add-btn" type="button" className="btn-espresso" onClick={() => openAddModal()}>
            <Plus size={15} /> Task
          </button>
        </div>
      </div>

      {/* Date Navigation & Priority Filter */}
      <div className="bloom-card" style={{ marginBottom: 18, padding: '14px 18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" className="btn-icon-circle" onClick={() => shiftAnchor(-1)} aria-label="Previous">
              <ChevronLeft size={16} />
            </button>
            <div className="serif" style={{ fontSize: 24, minWidth: 180, textAlign: 'center' }}>
              {view === 'daily'
                ? formatLongDate(new Date(`${selectedIso}T12:00:00`))
                : view === 'weekly'
                  ? `${formatWeekdayShort(weekDates[0])} ${weekDates[0].getDate()} – ${formatWeekdayShort(weekDates[6])} ${weekDates[6].getDate()} ${weekDates[6].toLocaleDateString('en-GB', { month: 'short' })}`
                  : formatMonthYear(anchor)}
            </div>
            <button type="button" className="btn-icon-circle" onClick={() => shiftAnchor(1)} aria-label="Next">
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className="btn-soft"
              style={{ padding: '5px 12px', fontSize: 12 }}
              onClick={() => {
                const now = new Date();
                setAnchor(now);
                setSelectedIso(todayIso);
              }}
            >
              Today
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['all', 'high', 'medium', 'low'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setFilterPriority(p)}
                className={filterPriority === p ? 'btn-espresso' : 'btn-soft'}
                style={{ padding: '5px 12px', fontSize: 12, textTransform: 'capitalize' }}
              >
                {p === 'all' ? 'All priorities' : p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* DAILY VIEW */}
      {view === 'daily' && (
        <div className="two-col-grid" style={{ gridTemplateColumns: 'minmax(0, 1.5fr) minmax(260px, 0.8fr)' }}>
          <section className="bloom-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 className="bloom-card-title">Schedule & tasks</h2>
              <span className="bloom-card-subtitle tabular">
                {selectedTasks.filter((t) => doneOn(t, selectedIso)).length} / {selectedTasks.length} completed
              </span>
            </div>

            {selectedTasks.length === 0 ? (
              <div className="empty-state">
                <div className="serif">A clear, open day</div>
                <p style={{ margin: '4px 0 12px', fontSize: 13 }}>Add a task, deadline, or gentle reminder for this date.</p>
                <button type="button" className="btn-espresso" onClick={() => openAddModal(selectedIso)}>
                  <Plus size={14} /> Add task
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selectedTasks.map((task) => {
                  const done = doneOn(task, selectedIso);
                  const pStyle = PRIORITY_COLORS[task.priority];
                  return (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '13px 14px',
                        borderRadius: 16,
                        background: done ? 'rgba(115,152,121,0.1)' : 'var(--bg-card-soft)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskComplete(task.id, selectedIso)}
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          flexShrink: 0,
                          marginTop: 1,
                          display: 'grid',
                          placeItems: 'center',
                          background: done ? 'var(--accent-espresso)' : 'rgba(255,252,247,0.8)',
                          border: done ? 'none' : '1.5px solid var(--border-strong)',
                          color: '#f7f2eb',
                        }}
                        aria-label={`Toggle ${task.title}`}
                      >
                        {done && <Check size={13} strokeWidth={2.5} />}
                      </button>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 500,
                            fontSize: 14,
                            textDecoration: done ? 'line-through' : 'none',
                            color: done ? 'var(--ink-muted)' : 'var(--ink-primary)',
                          }}
                        >
                          {task.title}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6, alignItems: 'center' }}>
                          {task.time && (
                            <span className="tabular" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                              <Clock size={12} /> {task.time}
                            </span>
                          )}
                          <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 999, background: pStyle.bg, color: pStyle.ink, textTransform: 'capitalize' }}>
                            {task.priority}
                          </span>
                          {task.recurrence !== 'none' && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--ink-muted)', textTransform: 'capitalize' }}>
                              <Repeat size={11} /> {task.recurrence}
                            </span>
                          )}
                          {task.reminder && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--ink-muted)' }}>
                              <Bell size={11} /> {task.reminder}
                            </span>
                          )}
                        </div>
                        {task.notes && <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '6px 0 0' }}>{task.notes}</p>}
                      </div>

                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          type="button"
                          onClick={() => updateTask(task.id, { isTopPriority: !task.isTopPriority })}
                          title={task.isTopPriority ? 'Remove from Top 3' : 'Pin to Top 3'}
                          style={{ color: task.isTopPriority ? '#b37a4c' : 'var(--ink-faint)', padding: 6 }}
                        >
                          <Star size={14} fill={task.isTopPriority ? 'currentColor' : 'none'} />
                        </button>
                        <button type="button" className="btn-soft" onClick={() => openEditModal(task.id)}>Edit</button>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          title="Delete task"
                          style={{ color: 'var(--ink-faint)', padding: 6 }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <aside className="bloom-card">
            <h2 className="bloom-card-title" style={{ marginBottom: 12 }}>Upcoming recurring</h2>
            {state.tasks.filter((t) => t.recurrence !== 'none').length === 0 ? (
              <p className="bloom-card-subtitle">No recurring tasks yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {state.tasks
                  .filter((t) => t.recurrence !== 'none')
                  .map((t) => (
                    <div
                      key={t.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        background: 'var(--bg-card-soft)',
                        border: '1px solid var(--border-hairline)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{t.title}</span>
                      <span style={{ fontSize: 11, color: 'var(--ink-muted)', textTransform: 'capitalize' }}>
                        {t.recurrence}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* WEEKLY VIEW */}
      {view === 'weekly' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12 }}>
          {weekDates.map((d) => {
            const iso = toISODate(d);
            const isToday = iso === todayIso;
            const list = state.tasks
              .filter((t) => occursOn(t, iso))
              .sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59'));
            return (
              <section
                key={iso}
                className="bloom-card"
                style={{
                  padding: 14,
                  borderColor: isToday ? 'var(--accent-espresso)' : 'var(--border-hairline)',
                  background: isToday ? '#f5f1ea' : 'var(--bg-card)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ink-muted)' }}>
                      {formatWeekdayShort(d)}
                    </div>
                    <div className="serif tabular" style={{ fontSize: 26, lineHeight: 1 }}>{d.getDate()}</div>
                  </div>
                  <button type="button" className="btn-icon-circle" style={{ width: 26, height: 26 }} onClick={() => openAddModal(iso)} aria-label={`Add task on ${iso}`}>
                    <Plus size={13} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {list.length === 0 && (
                    <div style={{ fontSize: 12, color: 'var(--ink-faint)', padding: '10px 0' }}>Restful day</div>
                  )}
                  {list.map((t) => {
                    const done = doneOn(t, iso);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTaskComplete(t.id, iso)}
                        style={{
                          textAlign: 'left',
                          padding: '8px 10px',
                          borderRadius: 11,
                          background: done ? 'rgba(115,152,121,0.16)' : 'var(--bg-card-soft)',
                          border: '1px solid var(--border-hairline)',
                          fontSize: 12.5,
                          textDecoration: done ? 'line-through' : 'none',
                          color: done ? 'var(--ink-muted)' : 'var(--ink-primary)',
                        }}
                      >
                        {t.time && <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{t.time}</div>}
                        <div style={{ fontWeight: 500 }}>{t.title}</div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* MONTHLY CALENDAR VIEW */}
      {view === 'monthly' && (
        <section className="bloom-card" style={{ padding: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 8 }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((wd) => (
              <div key={wd} style={{ textAlign: 'center', fontSize: 11.5, fontWeight: 600, color: 'var(--ink-muted)', padding: '4px 0' }}>
                {wd}
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
            {monthGrid.map((d) => {
              const iso = toISODate(d);
              const inMonth = d.getMonth() === anchor.getMonth();
              const isToday = iso === todayIso;
              const isSelected = iso === selectedIso;
              const count = state.tasks.filter((t) => occursOn(t, iso)).length;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    setSelectedIso(iso);
                    setView('daily');
                  }}
                  style={{
                    minHeight: 74,
                    padding: 8,
                    borderRadius: 12,
                    textAlign: 'left',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    background: isToday ? 'rgba(120,83,61,0.12)' : isSelected ? 'var(--bg-card-soft)' : 'rgba(255,252,247,0.34)',
                    border: isToday ? '1.5px solid var(--accent-espresso)' : '1px solid var(--border-hairline)',
                    opacity: inMonth ? 1 : 0.42,
                  }}
                >
                  <span className="tabular" style={{ fontSize: 12.5, fontWeight: isToday ? 700 : 500 }}>
                    {d.getDate()}
                  </span>
                  {count > 0 && (
                    <span
                      style={{
                        fontSize: 10.5,
                        padding: '2px 7px',
                        borderRadius: 999,
                        background: 'var(--accent-espresso-soft)',
                        color: 'var(--accent-espresso)',
                        fontWeight: 600,
                        alignSelf: 'flex-start',
                      }}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Add Task Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={editingId ? 'Edit task' : 'New task'}>
            <div className="modal-header">
              <h2 className="bloom-card-title">New task</h2>
              <button type="button" className="btn-icon-circle" onClick={() => setModalOpen(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveTask} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="field-label" htmlFor="p-task-title">Title</label>
                <input id="p-task-title" className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What would you like to make time for?" required autoFocus />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="p-task-date">Date</label>
                  <input id="p-task-date" type="date" className="field-input" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div>
                  <label className="field-label" htmlFor="p-task-time">Time</label>
                  <input id="p-task-time" type="time" className="field-input" value={time} onChange={(e) => setTime(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="p-task-prio">Priority</label>
                  <select id="p-task-prio" className="field-select" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="p-task-cat">Area</label>
                  <select id="p-task-cat" className="field-select" value={category} onChange={(e) => setCategory(e.target.value as HabitCategory)}>
                    <option value="body">Body</option>
                    <option value="mind">Mind</option>
                    <option value="life">Life</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="p-task-rec">Recurring</label>
                  <select id="p-task-rec" className="field-select" value={recurrence} onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}>
                    <option value="none">Does not repeat</option>
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="p-task-rem">Reminder time</label>
                  <input id="p-task-rem" type="time" className="field-input" value={reminder} onChange={(e) => setReminder(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="p-task-notes">Notes</label>
                <textarea id="p-task-notes" className="field-textarea" style={{ minHeight: 70 }} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional gentle note..." />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <input type="checkbox" checked={pinTop} onChange={(e) => setPinTop(e.target.checked)} />
                Pin to Today&apos;s Top 3 priorities
              </label>
              <div className="modal-footer">
                <button type="button" className="btn-soft" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-espresso">Save task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
