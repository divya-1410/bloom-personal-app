import { useEffect, useState } from 'react';
import { useBloom } from '../context/BloomContext';
import { toISODate } from '../lib/date';
import type { Book } from '../types/bloom';
import './library.css';

const seedOf = (id: string) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0);

export function Bookshelf({ books }: { books: Book[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { state } = useBloom();
  const open = state.books.find((b) => b.id === openId);
  return (
    <section className="shelf" aria-label="Bookshelf">
      <div className="shelf-lamp" />
      <div className="shelf-row">
        {books.map((b) => (
          <button key={b.id} type="button" className="spine" onClick={() => setOpenId(b.id)} title={`Open ${b.title}`}
            style={{ height: 150 + (seedOf(b.id) % 5) * 11, width: 30 + Math.min(22, b.totalPages / 28), backgroundColor: b.spineColor, color: b.accentColor }}>
            <span>{b.title}</span>
          </button>
        ))}
        <span className="shelf-plant" aria-hidden="true">🪴</span>
        <span aria-hidden="true">🕯️</span>
      </div>
      {open && <OpenBook key={open.id} book={open} onClose={() => setOpenId(null)} />}
    </section>
  );
}

function OpenBook({ book, onClose }: { book: Book; onClose: () => void }) {
  const { updateBook } = useBloom();
  const [turn, setTurn] = useState(0);
  const total = Math.max(1, book.totalPages);
  const page = Math.min(total, book.currentPage);
  const percent = Math.round((page / total) * 100);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const goTo = (value: number) => {
    const next = Math.max(0, Math.min(total, Math.round(value) || 0));
    setTurn((n) => n + 1);
    updateBook(book.id, {
      currentPage: next,
      status: next >= total ? 'completed' : next > 0 ? 'reading' : book.status,
      finishedDate: next >= total ? book.finishedDate ?? toISODate() : undefined,
    });
  };

  return (
    <div className="reader-backdrop" onClick={onClose}>
      <div className="reader" role="dialog" aria-label={book.title} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="reader-close" onClick={onClose}>Close book ✕</button>
        <div className="reader-pages">
          <div className="paper left">
            <div className="mini-cover" style={{ background: book.spineColor, color: book.accentColor }}>{book.title}</div>
            <h2 className="serif">{book.title}</h2>
            <p><em>{book.author}</em></p>
            <div className="lines" />
          </div>
          <div className="paper right">
            {turn > 0 && <div key={turn} className="leaf" />}
            <div className="ribbon" style={{ opacity: book.bookmarkPage === page ? 1 : 0.25 }} />
            <p className="tabular"><strong>Page {page} of {total}</strong><br />{percent}% completed</p>
            <progress max={total} value={page} />
            <label>
              I have read up to page
              <input type="number" min={0} max={total} value={page} onChange={(e) => goTo(Number(e.target.value))} className="field-input" />
            </label>
            <input type="range" aria-label="Current page" min={0} max={total} value={page} onChange={(e) => goTo(Number(e.target.value))} />
            <div className="reader-actions">
              <button type="button" className="btn-soft" onClick={() => goTo(page - 1)}>‹ Back</button>
              <button type="button" className="btn-soft" onClick={() => goTo(page + 1)}>Turn ›</button>
              <button type="button" className="btn-espresso" onClick={() => updateBook(book.id, { bookmarkPage: page })}>Bookmark</button>
              {book.bookmarkPage !== undefined && book.bookmarkPage !== page && (
                <button type="button" className="btn-soft" onClick={() => goTo(book.bookmarkPage!)}>Resume p. {book.bookmarkPage}</button>
              )}
            </div>
            <div className="lines" />
          </div>
        </div>
      </div>
    </div>
  );
}
