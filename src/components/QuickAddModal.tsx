import { useState } from 'react';
import { X } from 'lucide-react';
import { useBloom } from '../context/BloomContext';
import { BOOK_SPINE_SWATCHES, PASTEL_PALETTE } from '../lib/palette';
import type { FlowerType, HabitCategory, HabitColor, HabitIcon, RecurrenceRule, TaskPriority } from '../types/bloom';

interface QuickAddModalProps {
  open: boolean;
  initialTab?: 'task' | 'habit' | 'book' | 'journal';
  onClose: () => void;
}

export function QuickAddModal({ open, initialTab = 'task', onClose }: QuickAddModalProps) {
  const { state, addTask, addHabit, addBook, saveJournalEntry, todayIso } = useBloom();
  const [tab, setTab] = useState<'task' | 'habit' | 'book' | 'journal'>(initialTab);

  // Task state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState(todayIso);
  const [taskTime, setTaskTime] = useState('10:00');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskRecurrence, setTaskRecurrence] = useState<RecurrenceRule>('none');
  const [taskTop3, setTaskTop3] = useState(false);

  // Habit state
  const [habitName, setHabitName] = useState('');
  const [habitColor, setHabitColor] = useState<HabitColor>('sage');
  const [habitCategory, setHabitCategory] = useState<HabitCategory>('mind');
  const [habitTarget, setHabitTarget] = useState(1);
  const [habitUnit, setHabitUnit] = useState('done');
  const [habitFlower, setHabitFlower] = useState<FlowerType>('daisy');
  const [habitIcon, setHabitIcon] = useState<HabitIcon>('sparkles');

  // Book state
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookPages, setBookPages] = useState(280);
  const [bookStatus, setBookStatus] = useState<'reading' | 'want' | 'completed'>('reading');

  // Journal state
  const [journalTitle, setJournalTitle] = useState('');
  const [journalBody, setJournalBody] = useState('');
  const [gratitudeLine, setGratitudeLine] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'task') {
      if (!taskTitle.trim()) return;
      addTask({
        title: taskTitle.trim(),
        date: taskDate,
        time: taskTime || undefined,
        durationMinutes: 30,
        priority: taskPriority,
        category: 'life',
        recurrence: taskRecurrence,
        isTopPriority: taskTop3,
      });
      setTaskTitle('');
      onClose();
    } else if (tab === 'habit') {
      if (!habitName.trim()) return;
      addHabit({
        name: habitName.trim(),
        icon: habitIcon,
        color: habitColor,
        flower: habitFlower,
        category: habitCategory,
        target: Math.max(1, Number(habitTarget) || 1),
        step: Number(habitTarget) > 5 ? Math.max(1, Math.round(Number(habitTarget) / 4)) : 1,
        unit: habitUnit.trim() || 'done',
        frequency: 'daily',
        xpReward: 10,
      });
      setHabitName('');
      onClose();
    } else if (tab === 'book') {
      if (!bookTitle.trim()) return;
      const swatch = BOOK_SPINE_SWATCHES[Math.floor(Math.random() * BOOK_SPINE_SWATCHES.length)];
      addBook({
        title: bookTitle.trim(),
        author: bookAuthor.trim() || 'Unknown author',
        status: bookStatus,
        currentPage: bookStatus === 'completed' ? bookPages : 0,
        totalPages: Math.max(10, Number(bookPages) || 250),
        spineColor: swatch.spine,
        accentColor: swatch.accent,
        coverPattern: 'horizon',
        finishedDate: bookStatus === 'completed' ? todayIso : undefined,
      });
      setBookTitle('');
      setBookAuthor('');
      onClose();
    } else {
      if (!journalBody.trim() && !journalTitle.trim()) return;
      const old = state.journalEntries.find((e) => e.date === todayIso);
      const add = (a: string | undefined, b: string) => [a, b].filter(Boolean).join('\n\n');
      saveJournalEntry({
        date: todayIso,
        title: old?.title || journalTitle.trim() || 'A quiet note',
        body: add(old?.body, add(old ? journalTitle.trim() : '', journalBody.trim())),
        gratitude: [...(old?.gratitude ?? []), gratitudeLine.trim()].filter(Boolean),
        privateNote: old?.privateNote ?? '',
        isPrivateLocked: old?.isPrivateLocked ?? false,
        mood: old?.mood ?? 'calm',
        tags: old?.tags ?? ['daily'],
      });
      setJournalTitle('');
      setJournalBody('');
      setGratitudeLine('');
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Quick add">
        <div className="modal-header">
          <h2 className="bloom-card-title">Add to Bloom</h2>
          <button className="btn-icon-circle" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="segmented" style={{ width: '100%', justifyContent: 'space-between', marginBottom: 18 }}>
          {(['task', 'habit', 'book', 'journal'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`segmented-btn ${tab === t ? 'active' : ''}`}
              style={{ flex: 1, textTransform: 'capitalize' }}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          {tab === 'task' && (
            <>
              <div>
                <label className="field-label" htmlFor="qa-task-title">Task title</label>
                <input
                  id="qa-task-title"
                  className="field-input"
                  placeholder="e.g. Afternoon walk in the park"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="qa-task-date">Date</label>
                  <input id="qa-task-date" type="date" className="field-input" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} />
                </div>
                <div>
                  <label className="field-label" htmlFor="qa-task-time">Time</label>
                  <input id="qa-task-time" type="time" className="field-input" value={taskTime} onChange={(e) => setTaskTime(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="qa-task-priority">Priority</label>
                  <select id="qa-task-priority" className="field-select" value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="qa-task-rec">Repeat</label>
                  <select id="qa-task-rec" className="field-select" value={taskRecurrence} onChange={(e) => setTaskRecurrence(e.target.value as RecurrenceRule)}>
                    <option value="none">Once</option>
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                <input type="checkbox" checked={taskTop3} onChange={(e) => setTaskTop3(e.target.checked)} />
                Pin to Today&apos;s Top 3 priorities
              </label>
            </>
          )}

          {tab === 'habit' && (
            <>
              <div>
                <label className="field-label" htmlFor="qa-habit-name">Habit name</label>
                <input
                  id="qa-habit-name"
                  className="field-input"
                  placeholder="e.g. Evening tea & stretch"
                  value={habitName}
                  onChange={(e) => setHabitName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="qa-habit-target">Daily target</label>
                  <input id="qa-habit-target" type="number" min={1} className="field-input" value={habitTarget} onChange={(e) => setHabitTarget(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label" htmlFor="qa-habit-unit">Unit</label>
                  <input id="qa-habit-unit" className="field-input" placeholder="done / m / pages" value={habitUnit} onChange={(e) => setHabitUnit(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="qa-habit-cat">Life area</label>
                  <select id="qa-habit-cat" className="field-select" value={habitCategory} onChange={(e) => setHabitCategory(e.target.value as HabitCategory)}>
                    <option value="body">Body</option>
                    <option value="mind">Mind</option>
                    <option value="life">Life</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="qa-habit-flower">Blossom</label>
                  <select id="qa-habit-flower" className="field-select" value={habitFlower} onChange={(e) => setHabitFlower(e.target.value as FlowerType)}>
                    <option value="daisy">Daisy</option>
                    <option value="lavender">Lavender</option>
                    <option value="cosmos">Cosmos</option>
                    <option value="tulip">Tulip</option>
                    <option value="poppy">Poppy</option>
                  </select>
                </div>
              </div>
              <div>
                <span className="field-label">Pastel colour</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {(Object.keys(PASTEL_PALETTE) as HabitColor[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setHabitColor(c);
                        if (c === 'sky') setHabitIcon('droplets');
                        else if (c === 'blush') setHabitIcon('heart');
                        else if (c === 'lavender') setHabitIcon('sparkles');
                        else if (c === 'sage') setHabitIcon('leaf');
                        else if (c === 'sand') setHabitIcon('book');
                        else setHabitIcon('flower');
                      }}
                      title={PASTEL_PALETTE[c].label}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: PASTEL_PALETTE[c].fill,
                        border: habitColor === c ? `2.5px solid ${PASTEL_PALETTE[c].ink}` : '1px solid rgba(0,0,0,0.08)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'book' && (
            <>
              <div>
                <label className="field-label" htmlFor="qa-book-title">Book title</label>
                <input id="qa-book-title" className="field-input" placeholder="e.g. A Psalm for the Wild-Built" value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} autoFocus required />
              </div>
              <div>
                <label className="field-label" htmlFor="qa-book-author">Author</label>
                <input id="qa-book-author" className="field-input" placeholder="e.g. Becky Chambers" value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label" htmlFor="qa-book-pages">Total pages</label>
                  <input id="qa-book-pages" type="number" min={10} className="field-input" value={bookPages} onChange={(e) => setBookPages(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label" htmlFor="qa-book-status">Shelf</label>
                  <select id="qa-book-status" className="field-select" value={bookStatus} onChange={(e) => setBookStatus(e.target.value as 'reading' | 'want' | 'completed')}>
                    <option value="reading">Currently reading</option>
                    <option value="want">Want to read</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {tab === 'journal' && (
            <>
              <div>
                <label className="field-label" htmlFor="qa-j-title">Entry title</label>
                <input id="qa-j-title" className="field-input" placeholder="A soft moment today..." value={journalTitle} onChange={(e) => setJournalTitle(e.target.value)} autoFocus />
              </div>
              <div>
                <label className="field-label" htmlFor="qa-j-body">Reflection</label>
                <textarea id="qa-j-body" className="field-textarea" placeholder="Write whatever is resting on your mind..." value={journalBody} onChange={(e) => setJournalBody(e.target.value)} required />
              </div>
              <div>
                <label className="field-label" htmlFor="qa-j-grat">One gratitude</label>
                <input id="qa-j-grat" className="field-input" placeholder="I'm grateful for..." value={gratitudeLine} onChange={(e) => setGratitudeLine(e.target.value)} />
              </div>
            </>
          )}

          <div className="modal-footer">
            <button type="button" className="btn-soft" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-espresso">Save to Bloom</button>
          </div>
        </form>
      </div>
    </div>
  );
}
