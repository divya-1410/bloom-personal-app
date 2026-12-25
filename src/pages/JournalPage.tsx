import { useMemo, useState } from 'react';
import { Lock, Plus, Search, Sparkles, Trash2, Unlock } from 'lucide-react';
import { useBloom } from '../context/BloomContext';
import { formatLongDate, formatShortDate } from '../lib/date';
import { MOOD_META } from '../lib/palette';
import type { JournalEntry, MoodType } from '../types/bloom';

export function JournalPage() {
  const { state, todayIso, saveJournalEntry, deleteJournalEntry } = useBloom();
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const currentExisting = useMemo(
    () => state.journalEntries.find((j) => j.date === selectedDate) || null,
    [state.journalEntries, selectedDate]
  );

  const [title, setTitle] = useState(currentExisting?.title || '');
  const [body, setBody] = useState(currentExisting?.body || '');
  const [grat1, setGrat1] = useState(currentExisting?.gratitude[0] || '');
  const [grat2, setGrat2] = useState(currentExisting?.gratitude[1] || '');
  const [grat3, setGrat3] = useState(currentExisting?.gratitude[2] || '');
  const [privateNote, setPrivateNote] = useState(currentExisting?.privateNote || '');
  const [isPrivateLocked, setIsPrivateLocked] = useState(currentExisting?.isPrivateLocked || false);
  const [mood, setMood] = useState<MoodType>(currentExisting?.mood || 'calm');
  const [tagsText, setTagsText] = useState(currentExisting?.tags.join(', ') || '');

  const loadEntry = (entry: JournalEntry | null, dateIso: string) => {
    setSelectedDate(dateIso);
    setTitle(entry?.title || '');
    setBody(entry?.body || '');
    setGrat1(entry?.gratitude[0] || '');
    setGrat2(entry?.gratitude[1] || '');
    setGrat3(entry?.gratitude[2] || '');
    setPrivateNote(entry?.privateNote || '');
    setIsPrivateLocked(entry?.isPrivateLocked || false);
    setMood(entry?.mood || 'calm');
    setTagsText(entry?.tags.join(', ') || '');
  };

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...state.journalEntries].sort((a, b) => b.date.localeCompare(a.date));
    if (!q) return sorted;
    return sorted.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.body.toLowerCase().includes(q) ||
        j.gratitude.some((g) => g.toLowerCase().includes(q)) ||
        j.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [state.journalEntries, search]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveJournalEntry({
      id: currentExisting?.id,
      date: selectedDate,
      title: title.trim() || 'A quiet reflection',
      body: body.trim(),
      gratitude: [grat1, grat2, grat3].map((s) => s.trim()).filter(Boolean),
      privateNote: privateNote.trim(),
      isPrivateLocked,
      mood,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Journal</div>
          <h1 className="page-title">Quiet pages</h1>
        </div>

        <button
          type="button"
          className="btn-espresso"
          onClick={() => loadEntry(state.journalEntries.find((j) => j.date === todayIso) || null, todayIso)}
        >
          <Plus size={15} /> Today&apos;s page
        </button>
      </div>

      <div className="dashboard-grid-main" style={{ gridTemplateColumns: 'minmax(260px, 0.72fr) minmax(0, 1.65fr)' }}>
        {/* History & Search Sidebar */}
        <aside className="bloom-card" style={{ alignSelf: 'start' }}>
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
            <input
              id="journal-search-input"
              className="field-input"
              placeholder="Search pages, gratitude, tags..."
              style={{ paddingLeft: 34 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label className="field-label" htmlFor="journal-date-pick">Jump to date</label>
            <input
              id="journal-date-pick"
              type="date"
              className="field-input"
              value={selectedDate}
              onChange={(e) => {
                const iso = e.target.value;
                if (!iso) return;
                loadEntry(state.journalEntries.find((j) => j.date === iso) || null, iso);
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 460, overflowY: 'auto' }}>
            {filteredEntries.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px 12px' }}>No matching pages.</div>
            ) : (
              filteredEntries.map((entry) => {
                const active = entry.date === selectedDate;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => loadEntry(entry, entry.date)}
                    style={{
                      textAlign: 'left',
                      padding: '11px 13px',
                      borderRadius: 14,
                      background: active ? 'var(--accent-espresso-soft)' : 'var(--bg-card-soft)',
                      border: active ? '1.5px solid var(--accent-espresso)' : '1px solid var(--border-hairline)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{formatShortDate(entry.date)}</span>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: MOOD_META[entry.mood].dot,
                        }}
                      />
                    </div>
                    <div className="serif" style={{ fontSize: 20, marginTop: 2, lineHeight: 1.1 }}>{entry.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {entry.body || 'Empty page'}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Journal Composer */}
        <form onSubmit={handleSave} className="bloom-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                {formatLongDate(new Date(`${selectedDate}T12:00:00`))}
              </div>
              <input
                id="journal-title-input"
                className="serif"
                placeholder="Give this day a title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  fontSize: 34,
                  lineHeight: 1.05,
                  border: 'none',
                  background: 'transparent',
                  padding: '4px 0',
                  width: '100%',
                  color: 'var(--ink-primary)',
                  outline: 'none',
                }}
              />
            </div>

            {currentExisting && (
              <button
                type="button"
                className="btn-danger-soft"
                onClick={() => {
                  deleteJournalEntry(currentExisting.id);
                  loadEntry(null, selectedDate);
                }}
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>

          {/* Mood selector */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(Object.keys(MOOD_META) as MoodType[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(m)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 500,
                  background: mood === m ? MOOD_META[m].dot : MOOD_META[m].tint,
                  color: mood === m ? '#fffaf4' : MOOD_META[m].color,
                }}
              >
                {MOOD_META[m].label}
              </button>
            ))}
          </div>

          {/* Main Entry */}
          <div>
            <label className="field-label" htmlFor="journal-body-input">Today&apos;s reflection</label>
            <textarea
              id="journal-body-input"
              className="field-textarea"
              placeholder="Write slowly, without editing..."
              style={{ minHeight: 170, fontSize: 14.5, lineHeight: 1.7 }}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          {/* Gratitude Section */}
          <div style={{ padding: 16, borderRadius: 16, background: 'rgba(168,191,169,0.2)', border: '1px solid rgba(115,152,121,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#3f5c45', marginBottom: 10 }}>
              <Sparkles size={14} /> Three gentle gratitudes
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input className="field-input" placeholder="1. Something soft or comforting..." value={grat1} onChange={(e) => setGrat1(e.target.value)} />
              <input className="field-input" placeholder="2. Someone or something that made you smile..." value={grat2} onChange={(e) => setGrat2(e.target.value)} />
              <input className="field-input" placeholder="3. One small beauty you noticed..." value={grat3} onChange={(e) => setGrat3(e.target.value)} />
            </div>
          </div>

          {/* Private Notes */}
          <div style={{ padding: 16, borderRadius: 16, background: 'rgba(171,168,204,0.18)', border: '1px solid rgba(132,126,178,0.22)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#48426f' }}>
                {isPrivateLocked ? <Lock size={14} /> : <Unlock size={14} />}
                Private note
              </span>
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '4px 10px', fontSize: 11.5 }}
                onClick={() => setIsPrivateLocked((v) => !v)}
              >
                {isPrivateLocked ? 'Reveal note' : 'Mask note'}
              </button>
            </div>
            <textarea
              className="field-textarea"
              placeholder="Thoughts meant only for you..."
              value={privateNote}
              onChange={(e) => setPrivateNote(e.target.value)}
              style={{
                minHeight: 74,
                filter: isPrivateLocked ? 'blur(6px)' : 'none',
                transition: 'filter 0.25s ease',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <input
              className="field-input"
              placeholder="Tags (comma separated, e.g. morning, tea, rest)"
              style={{ maxWidth: 320 }}
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
            />
            <button id="journal-save-btn" type="submit" className="btn-espresso">
              Save page
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
