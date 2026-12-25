import { ArrowUpRight, Plus } from 'lucide-react';
import { useBloom } from '../../context/BloomContext';
import type { Book } from '../../types/bloom';

interface LibraryCardProps {
  onOpenReading: () => void;
  onAddBook: () => void;
  onSelectBook?: (book: Book) => void;
  hideOpenLink?: boolean;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 170;
}

export function BookCoverArt({ book, width = 76, height = 112 }: { book: Book; width?: number; height?: number }) {
  const light = isLightHex(book.spineColor);
  const titleColor = light ? '#2f2722' : '#f7f1e6';
  const authorColor = light ? 'rgba(47,39,34,0.72)' : '#f3eadb';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: '3px 5px 5px 3px',
        background: book.spineColor,
        color: book.accentColor,
        boxShadow: 'inset 6px 0 10px rgba(0,0,0,0.16), 2px 4px 10px rgba(15,10,6,0.38)',
        overflow: 'hidden',
        padding: '9px 8px 8px 11px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}
    >
      {/* Red ribbon bookmark */}
      {book.status === 'reading' && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 8,
            width: 5,
            height: 20,
            background: '#b8423a',
            borderRadius: '0 0 1px 1px',
          }}
        />
      )}

      <div>
        <div
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: width > 65 ? 11.5 : 9.5,
            lineHeight: 1.08,
            color: titleColor,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {book.title}
        </div>
        <div style={{ fontSize: 7.5, opacity: 0.85, marginTop: 3, color: authorColor }}>{book.author}</div>
      </div>

      {/* Decorative cover illustration */}
      <svg
        viewBox="0 0 80 42"
        width="100%"
        height="34"
        style={{ position: 'absolute', left: 0, bottom: 0, opacity: 0.65 }}
        aria-hidden="true"
      >
        {book.coverPattern === 'waves' && (
          <>
            <path d="M0 18 Q20 6 40 18 T80 18 L80 42 L0 42Z" fill={book.accentColor} />
            <path d="M0 28 Q20 18 40 28 T80 28 L80 42 L0 42Z" fill="#2c4d69" />
          </>
        )}
        {book.coverPattern === 'horizon' && (
          <>
            <circle cx="40" cy="24" r="18" fill={book.accentColor} />
            <rect x="0" y="22" width="80" height="2" fill={book.spineColor} />
            <rect x="0" y="28" width="80" height="2" fill={book.spineColor} />
            <rect x="0" y="34" width="80" height="2" fill={book.spineColor} />
          </>
        )}
        {book.coverPattern === 'botanical' && (
          <path d="M40 40 C40 20 26 14 22 6 C32 8 38 14 40 26 C42 14 52 8 60 10 C56 18 44 24 40 40Z" fill={book.accentColor} />
        )}
        {book.coverPattern === 'arch' && (
          <path d="M18 42 V22 A22 22 0 0 1 62 22 V42Z" fill={book.accentColor} opacity="0.55" />
        )}
        {book.coverPattern === 'minimal' && (
          <line x1="16" y1="24" x2="64" y2="24" stroke={book.accentColor} strokeWidth="1.5" />
        )}
      </svg>
    </div>
  );
}

export function LibraryCard({ onOpenReading, onAddBook, onSelectBook, hideOpenLink = false }: LibraryCardProps) {
  const { state, finishedBooksThisYear } = useBloom();
  const reading = state.books.filter((b) => b.status === 'reading').slice(0, 2);
  const want = state.books.filter((b) => b.status === 'want').slice(0, 4);
  const completed = state.books.filter((b) => b.status === 'completed').slice(0, 10);
  const goal = state.profile.readingGoal || 24;
  const pct = Math.min(1, finishedBooksThisYear / Math.max(1, goal));
  const r = 18;
  const c = 2 * Math.PI * r;

  return (
    <section className="bloom-card library-card" aria-label="Library bookshelf">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <h2 className="bloom-card-title">Library</h2>
          <span className="bloom-card-subtitle tabular">{finishedBooksThisYear} finished this year</span>
        </div>

        <div style={{ display: 'flex', gap: 7 }}>
          <button
            type="button"
            className="btn-icon-circle"
            style={{ background: 'rgba(255,245,230,0.12)', color: '#f3eade' }}
            onClick={onAddBook}
            title="Add book"
            aria-label="Add book"
          >
            <Plus size={15} />
          </button>
          {!hideOpenLink && (
            <button
              type="button"
              className="btn-icon-circle"
              style={{ background: 'rgba(255,245,230,0.12)', color: '#f3eade' }}
              onClick={onOpenReading}
              title="Open Reading Nook"
              aria-label="Open Reading Nook"
            >
              <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Top Shelf: Currently Reading + Want to Read + Potted Plant */}
      <div className="library-shelf">
        {reading.map((book) => (
          <div
            key={book.id}
            className="book-cover-card"
            onClick={() => (onSelectBook ? onSelectBook(book) : onOpenReading())}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onOpenReading()}
          >
            <BookCoverArt book={book} width={74} height={110} />
            <div style={{ maxWidth: 112, paddingBottom: 8 }}>
              <div style={{ fontSize: 12, lineHeight: 1.25, fontWeight: 500, color: '#f0e7da' }}>{book.title}</div>
              <div className="tabular" style={{ fontSize: 10.5, color: 'rgba(240,231,218,0.62)', marginTop: 4 }}>
                Page {book.currentPage} of {book.totalPages}
              </div>
            </div>
          </div>
        ))}

        {/* Want-to-read spines */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, marginLeft: 'auto', flexShrink: 0 }}>
          {want.map((book, idx) => (
            <div
              key={book.id}
              className="book-spine"
              onClick={onOpenReading}
              title={`${book.title} by ${book.author}`}
              style={{
                width: idx % 2 === 0 ? 22 : 25,
                height: idx === 1 ? 94 : idx === 2 ? 106 : 98,
                background: book.spineColor,
                color: book.accentColor,
              }}
            >
              <span className="book-spine-text">{book.title}</span>
            </div>
          ))}
        </div>

        {/* Potted Sage Plant */}
        <svg width="52" height="72" viewBox="0 0 56 76" style={{ flexShrink: 0, marginLeft: 4 }} aria-hidden="true">
          <path d="M28 50 C14 42 8 28 12 20 C20 26 26 36 28 50Z" fill="#639066" />
          <path d="M28 50 C42 42 48 28 44 20 C36 26 30 36 28 50Z" fill="#71a074" />
          <path d="M28 50 C20 34 18 18 22 10 C28 18 30 32 28 50Z" fill="#5b885e" />
          <path d="M28 50 C34 32 36 16 32 8 C28 18 26 34 28 50Z" fill="#7eb081" />
          <polygon points="15,48 41,48 37,76 19,76" fill="#e2dfd7" />
          <rect x="13" y="45" width="30" height="5" rx="2" fill="#ece9e2" />
        </svg>
      </div>
      <div className="library-ledge" />

      {/* Bottom Shelf: Completed Spines + Goal Frame + Candle + Blinking Cat */}
      <div className="library-shelf" style={{ minHeight: 112, paddingTop: 10 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
          {completed.map((book, idx) => (
            <div
              key={book.id}
              className="book-spine"
              onClick={() => (onSelectBook ? onSelectBook(book) : onOpenReading())}
              title={`${book.title} (Completed)`}
              style={{
                width: idx % 3 === 0 ? 22 : 19,
                height: 82 + (idx % 4) * 7,
                background: book.spineColor,
                color: book.accentColor,
              }}
            >
              <span className="book-spine-text">{book.title}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18, marginLeft: 'auto', flexShrink: 0 }}>
          {/* Framed Reading Goal */}
          <div
            onClick={onOpenReading}
            role="button"
            tabIndex={0}
            title="Edit reading goal"
            style={{
              width: 56,
              height: 70,
              borderRadius: 6,
              border: '3px solid #aa8c65',
              background: '#e7e1d6',
              color: '#3a2d24',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.28)',
              marginBottom: 8,
            }}
          >
            <div style={{ position: 'relative', width: 38, height: 38, display: 'grid', placeItems: 'center' }}>
              <svg width="38" height="38" viewBox="0 0 42 42" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                <circle cx="21" cy="21" r={r} fill="none" stroke="rgba(120,83,61,0.16)" strokeWidth="2.8" />
                <circle
                  cx="21"
                  cy="21"
                  r={r}
                  fill="none"
                  stroke="#9f4f42"
                  strokeWidth="2.8"
                  strokeDasharray={c}
                  strokeDashoffset={c * (1 - pct)}
                  strokeLinecap="round"
                />
              </svg>
              <span className="serif tabular" style={{ fontSize: 16, lineHeight: 1 }}>{finishedBooksThisYear}</span>
            </div>
            <span style={{ fontSize: 7.5, color: '#6b5e54', marginTop: 2 }}>of {goal} in 2026</span>
          </div>

          {/* Glowing Candle */}
          <svg width="32" height="58" viewBox="0 0 36 62" style={{ flexShrink: 0 }} aria-hidden="true">
            <defs>
              <radialGradient id="candleGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffd782" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ffd782" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="18" cy="18" r="18" fill="url(#candleGlow)" />
            <path d="M18 10 C22 16 21 23 18 24 C15 23 14 16 18 10Z" fill="#ffd97a" />
            <path d="M18 15 C20 18 19.5 21 18 22 C16.5 21 16 18 18 15Z" fill="#fff7da" />
            <rect x="11" y="26" width="14" height="36" rx="2" fill="#e6dfd2" />
            <rect x="11" y="42" width="14" height="10" fill="#a85a4a" opacity="0.88" />
          </svg>

          {/* Cozy blinking black cat */}
          <svg width="46" height="56" viewBox="0 0 50 58" style={{ flexShrink: 0 }} aria-hidden="true">
            <path d="M40 54 C48 52 50 40 44 36" fill="none" stroke="#242230" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="24" cy="42" rx="14" ry="16" fill="#252333" />
            <circle cx="24" cy="24" r="11.5" fill="#252333" />
            <polygon points="14,19 15,8 22,15" fill="#252333" />
            <polygon points="34,19 33,8 26,15" fill="#252333" />
            <g style={{ transformOrigin: '24px 23px', animation: 'catBlink 5.2s ease-in-out infinite' }}>
              <circle cx="20" cy="23" r="2.1" fill="#e8c35f" />
              <circle cx="28" cy="23" r="2.1" fill="#e8c35f" />
            </g>
          </svg>
        </div>
      </div>
      <div className="library-ledge" style={{ marginBottom: 0 }} />
    </section>
  );
}
