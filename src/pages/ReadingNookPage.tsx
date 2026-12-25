import { Bookshelf } from '../components/Bookshelf';
import { toISODate } from '../lib/date';
import { useState } from 'react';
import { BookOpen, Plus, Quote, Star, Trash2, X } from 'lucide-react';
import { BookCoverArt, LibraryCard } from '../components/dashboard/LibraryCard';
import { useBloom } from '../context/BloomContext';
import { BOOK_SPINE_SWATCHES } from '../lib/palette';
import type { Book, BookStatus } from '../types/bloom';

export function ReadingNookPage() {
  const { state, finishedBooksThisYear, addBook, updateBook, deleteBook, addQuote, deleteQuote, updateProfile, editState } = useBloom();
  const [filter, setFilter] = useState<'all' | BookStatus>('all');
  const [bookModal, setBookModal] = useState(false);
  const [quoteModal, setQuoteModal] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // Add book form
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [pages, setPages] = useState(300);
  const [status, setStatus] = useState<BookStatus>('reading');

  // Quote form
  const [qText, setQText] = useState('');
  const [qBook, setQBook] = useState('');
  const [qAuthor, setQAuthor] = useState('');
  const [qPage, setQPage] = useState('');

  const filteredBooks = state.books.filter((b) => filter === 'all' || b.status === filter);
  const goal = state.profile.readingGoal || 24;
  const pct = Math.min(100, Math.round((finishedBooksThisYear / Math.max(1, goal)) * 100));

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const sw = BOOK_SPINE_SWATCHES[Math.floor(Math.random() * BOOK_SPINE_SWATCHES.length)];
    addBook({
      title: title.trim(),
      author: author.trim() || 'Unknown author',
      status,
      currentPage: status === 'completed' ? pages : 0,
      totalPages: Math.max(1, Number(pages) || 250),
      spineColor: sw.spine,
      accentColor: sw.accent,
      coverPattern: (['waves', 'horizon', 'botanical', 'arch', 'minimal'] as const)[Math.floor(Math.random() * 5)],
      rating: status === 'completed' ? 5 : undefined,
      finishedDate: status === 'completed' ? toISODate() : undefined,
    });
    setTitle('');
    setAuthor('');
    setBookModal(false);
  };

  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;
    addQuote({
      text: qText.trim(),
      bookTitle: qBook.trim() || 'Personal notebook',
      author: qAuthor.trim() || 'Unknown',
      page: qPage ? Number(qPage) : undefined,
    });
    setQText('');
    setQBook('');
    setQAuthor('');
    setQPage('');
    setQuoteModal(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Reading Nook</div>
          <h1 className="page-title">Personal library</h1>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn-soft" onClick={() => setQuoteModal(true)}>
            <Quote size={14} /> Save quote
          </button>
          <button id="reading-add-book-btn" type="button" className="btn-espresso" onClick={() => setBookModal(true)}>
            <Plus size={15} /> Book
          </button>
        </div>
      </div>

      {/* Visual walnut bookshelf + Annual Reading Goal */}
      <div className="dashboard-grid-library" style={{ marginBottom: 20 }}>
        <LibraryCard
          onOpenReading={() => setFilter('all')}
          onAddBook={() => setBookModal(true)}
          onSelectBook={(b) => setEditingBook(b)}
          hideOpenLink
        />
        <section className="bloom-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 className="bloom-card-title">2026 goal</h2>
            <p className="bloom-card-subtitle">Stories gathered this year</p>
          </div>
          <div style={{ margin: '18px 0' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="serif tabular" style={{ fontSize: 56, lineHeight: 0.95 }}>{finishedBooksThisYear}</span>
              <span style={{ color: 'var(--ink-muted)', fontSize: 15 }}>of {goal} books ({pct}%)</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: 'rgba(120,83,61,0.12)', marginTop: 12, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: '#739478', borderRadius: 999, transition: 'width 0.45s ease' }} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <label htmlFor="reading-goal-input" style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Adjust annual target</label>
            <input
              id="reading-goal-input"
              type="number"
              min={1}
              max={200}
              className="field-input tabular"
              style={{ width: 84, textAlign: 'center', padding: '5px 8px' }}
              value={goal}
              onChange={(e) => updateProfile({ readingGoal: Math.max(1, Number(e.target.value) || 1) })}
            />
          </div>
        </section>
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {(
          [
            { id: 'all', label: `All (${state.books.length})` },
            { id: 'reading', label: `Currently reading (${state.books.filter((b) => b.status === 'reading').length})` },
            { id: 'completed', label: `Completed (${finishedBooksThisYear})` },
            { id: 'want', label: `Want to read (${state.books.filter((b) => b.status === 'want').length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            className={filter === t.id ? 'btn-espresso' : 'btn-soft'}
            style={{ padding: '6px 14px', fontSize: 12.5 }}
            onClick={() => setFilter(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Bookshelf books={filteredBooks} />

      {/* Books Grid */}
      <div className="three-col-grid" style={{ marginBottom: 24 }}>
        {filteredBooks.map((book) => {
          const bPct = Math.min(100, Math.round((book.currentPage / Math.max(1, book.totalPages)) * 100));
          return (
            <article key={book.id} className="bloom-card" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <BookCoverArt book={book} width={68} height={102} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                  <h3 className="serif" style={{ fontSize: 21, lineHeight: 1.08, margin: 0 }}>{book.title}</h3>
                  <button type="button" onClick={() => deleteBook(book.id)} style={{ color: 'var(--ink-faint)', padding: 2 }} title="Remove book">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>{book.author}</div>

                <div style={{ marginTop: 10 }}>
                  <select
                    className="field-select"
                    style={{ padding: '4px 8px', fontSize: 11.5, borderRadius: 8, width: 'auto' }}
                    value={book.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as BookStatus;
                      updateBook(book.id, {
                        status: nextStatus,
                        currentPage: nextStatus === 'completed' ? book.totalPages : book.currentPage,
                        finishedDate: nextStatus === 'completed' ? toISODate() : undefined,
                      });
                    }}
                  >
                    <option value="reading">Reading</option>
                    <option value="want">Want to read</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                {book.status === 'reading' && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-muted)', marginBottom: 4 }}>
                      <span className="tabular">p. {book.currentPage} / {book.totalPages}</span>
                      <span className="tabular">{bPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={book.totalPages}
                      value={book.currentPage}
                      onChange={(e) => updateBook(book.id, { currentPage: Number(e.target.value) })}
                      style={{ width: '100%', accentColor: 'var(--accent-espresso)' }}
                      aria-label={`Progress for ${book.title}`}
                    />
                  </div>
                )}

                {book.status === 'completed' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginTop: 10 }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => updateBook(book.id, { rating: s })}
                        aria-label={`Rate ${s} stars`}
                        style={{ padding: 1, color: (book.rating || 0) >= s ? '#b38148' : 'rgba(92,80,71,0.2)' }}
                      >
                        <Star size={14} fill={(book.rating || 0) >= s ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Favourite Quotes */}
      <section className="bloom-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h2 className="bloom-card-title">Favourite quotes</h2>
            <p className="bloom-card-subtitle">Lines worth returning to</p>
          </div>
          <button type="button" className="btn-soft" onClick={() => setQuoteModal(true)}>
            <Plus size={14} /> Add quote
          </button>
        </div>

        {state.quotes.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={22} style={{ marginBottom: 6, opacity: 0.55 }} />
            <div className="serif">Keep your favourite passages here</div>
          </div>
        ) : (
          <div className="two-col-grid">
            {state.quotes.map((q) => (
              <blockquote
                key={q.id}
                style={{
                  margin: 0,
                  padding: '16px 18px',
                  borderRadius: 16,
                  background: 'var(--bg-card-soft)',
                  border: '1px solid var(--border-hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <p className="serif-italic" style={{ fontSize: 19, lineHeight: 1.4, margin: 0, color: 'var(--ink-primary)' }}>
                  &ldquo;{q.text}&rdquo;
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--ink-muted)' }}>
                  <span>— {q.author}, <em>{q.bookTitle}</em>{q.page ? ` (p. ${q.page})` : ''}</span>
                  <button type="button" onClick={() => {
                    const text = window.prompt('Edit quote', q.text)?.trim();
                    if (text) editState((prev) => ({ ...prev, quotes: prev.quotes.map((x) => (x.id === q.id ? { ...x, text } : x)) }));
                  }}>Edit</button>
                  <button type="button" onClick={() => deleteQuote(q.id)} style={{ color: 'var(--ink-faint)' }} title="Delete quote">
                    <Trash2 size={13} />
                  </button>
                </div>
              </blockquote>
            ))}
          </div>
        )}
      </section>

      {/* Book Progress Drawer Modal */}
      {editingBook && (
        <div className="modal-backdrop" onClick={() => setEditingBook(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="bloom-card-title">{editingBook.title}</h2>
              <button type="button" className="btn-icon-circle" onClick={() => setEditingBook(null)}><X size={16} /></button>
            </div>
            <p className="bloom-card-subtitle" style={{ marginBottom: 14 }}>by {editingBook.author}</p>
            <label className="field-label">Current page (of {editingBook.totalPages})</label>
            <input
              type="number"
              min={0}
              max={editingBook.totalPages}
              className="field-input tabular"
              value={state.books.find((b) => b.id === editingBook.id)?.currentPage ?? editingBook.currentPage}
              onChange={(e) => updateBook(editingBook.id, { currentPage: Math.min(editingBook.totalPages, Math.max(0, Number(e.target.value))) })}
            />
            <div className="modal-footer">
              <button type="button" className="btn-espresso" onClick={() => setEditingBook(null)}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Book Modal */}
      {bookModal && (
        <div className="modal-backdrop" onClick={() => setBookModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="bloom-card-title">Add a book</h2>
              <button type="button" className="btn-icon-circle" onClick={() => setBookModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAddBook} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="field-label">Title</label>
                <input className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
              </div>
              <div>
                <label className="field-label">Author</label>
                <input className="field-input" value={author} onChange={(e) => setAuthor(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label">Total pages</label>
                  <input type="number" min={1} className="field-input" value={pages} onChange={(e) => setPages(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label">Shelf</label>
                  <select className="field-select" value={status} onChange={(e) => setStatus(e.target.value as BookStatus)}>
                    <option value="reading">Currently reading</option>
                    <option value="want">Want to read</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-soft" onClick={() => setBookModal(false)}>Cancel</button>
                <button type="submit" className="btn-espresso">Add to shelf</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Quote Modal */}
      {quoteModal && (
        <div className="modal-backdrop" onClick={() => setQuoteModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="bloom-card-title">Save a quote</h2>
              <button type="button" className="btn-icon-circle" onClick={() => setQuoteModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAddQuote} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="field-label">Passage</label>
                <textarea className="field-textarea" value={qText} onChange={(e) => setQText(e.target.value)} required autoFocus />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="field-label">Book title</label>
                  <input className="field-input" value={qBook} onChange={(e) => setQBook(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Author</label>
                  <input className="field-input" value={qAuthor} onChange={(e) => setQAuthor(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="field-label">Page number (optional)</label>
                <input type="number" className="field-input" value={qPage} onChange={(e) => setQPage(e.target.value)} style={{ width: 140 }} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-soft" onClick={() => setQuoteModal(false)}>Cancel</button>
                <button type="submit" className="btn-espresso">Save quote</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
