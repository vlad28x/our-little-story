import { useEffect, useRef, useState } from 'react';
import type { HolidaySound } from '../sound';

interface MemoryClueProps {
  solved: boolean;
  sound: HolidaySound;
  onSolve: () => void;
}

type SymbolId = 'mandarin' | 'gift' | 'tree' | 'champagne' | 'mittens' | 'bell';

interface MemoryCard {
  uid: number;
  symbol: SymbolId;
  label: string;
}

const SYMBOLS: readonly { id: SymbolId; label: string }[] = [
  { id: 'mandarin', label: 'Мандарин' },
  { id: 'gift', label: 'Подарок' },
  { id: 'tree', label: 'Ёлочка' },
  { id: 'champagne', label: 'Бокал' },
  { id: 'mittens', label: 'Варежка' },
  { id: 'bell', label: 'Колокольчик' },
];

function createDeck(alreadySolved: boolean): MemoryCard[] {
  const deck: MemoryCard[] = [];
  SYMBOLS.forEach((s, idx) => {
    deck.push({ uid: idx * 2, symbol: s.id, label: s.label });
    deck.push({ uid: idx * 2 + 1, symbol: s.id, label: s.label });
  });
  if (alreadySolved) return deck;
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

/** Two-color woodblock / rubber-stamp holiday illustrations on cream cotton paper. */
function LinocutSymbol({ symbol }: { symbol: SymbolId }) {
  switch (symbol) {
    case 'mandarin':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="28" r="12.5" fill="#d96b27" opacity="0.34" stroke="#b5441d" strokeWidth="2.2" />
          <path d="M18 22 C16 25 16.5 29 18.5 32" stroke="#b5441d" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="21" cy="29" r="1" fill="#b5441d" />
          <circle cx="27" cy="25" r="1" fill="#b5441d" />
          <circle cx="29" cy="31" r="1" fill="#b5441d" />
          <path d="M24 15.5 C25 10 31 9 34 11 C31 15 27 16 24 15.5 Z" fill="#1e4a38" />
          <path d="M24 15.5 L22.5 10" stroke="#271e1a" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'gift':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <rect x="11" y="20" width="26" height="19" rx="2" fill="#9b2628" opacity="0.14" stroke="#9b2628" strokeWidth="2.2" />
          <rect x="9" y="15" width="30" height="5.5" rx="1.5" stroke="#9b2628" strokeWidth="2.2" fill="#faf4e8" />
          <line x1="24" y1="15" x2="24" y2="39" stroke="#1e4a38" strokeWidth="3" />
          <path d="M24 15 C19 9 13 10 15.5 15" stroke="#1e4a38" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 15 C29 9 35 10 32.5 15" stroke="#1e4a38" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M24 8 L14 21 H34 Z" fill="#1e4a38" opacity="0.18" stroke="#1e4a38" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M24 16 L11 33 H37 Z" fill="#1e4a38" opacity="0.14" stroke="#1e4a38" strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="24" y1="33" x2="24" y2="40" stroke="#271e1a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="8" r="2.2" fill="#9b2628" />
          <circle cx="20" cy="24" r="2" fill="#9b2628" />
          <circle cx="28" cy="28" r="2" fill="#9b2628" />
        </svg>
      );
    case 'champagne':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M18 11 H30 L28 24 C27.4 27.5 20.6 27.5 20 24 Z" fill="#b89151" opacity="0.22" stroke="#271e1a" strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="19" y1="16" x2="29" y2="16" stroke="#9b2628" strokeWidth="1.8" />
          <line x1="24" y1="27" x2="24" y2="38" stroke="#271e1a" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="17" y1="38.5" x2="31" y2="38.5" stroke="#271e1a" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="22" cy="7.5" r="1.4" fill="#9b2628" />
          <circle cx="27" cy="6" r="1.6" fill="#1e4a38" />
        </svg>
      );
    case 'mittens':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M16.5 20 C16.5 12 30.5 12 30.5 20 V31 H16.5 Z"
            fill="#9b2628"
            opacity="0.16"
            stroke="#9b2628"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M30.5 23 C35.5 21 37.5 26 33.5 29 L30.5 29.5" stroke="#9b2628" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="15" y="31" width="17" height="6" rx="2" stroke="#1e4a38" strokeWidth="2" fill="#faf4e8" />
          <path d="M23.5 19 V26 M20 22.5 H27" stroke="#9b2628" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 12 C17 12 14.5 17.5 14.5 25 L11 33 H37 L33.5 25 C33.5 17.5 31 12 24 12 Z"
            fill="#b89151"
            opacity="0.22"
            stroke="#271e1a"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="36" r="2.8" fill="#271e1a" />
          <path d="M18 14 C15 10.5 12 12.5 15 16" stroke="#9b2628" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M30 14 C33 10.5 36 12.5 33 16" stroke="#9b2628" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="24" cy="12" r="2.2" fill="#9b2628" />
        </svg>
      );
  }
}

export function MemoryClue({ solved, sound, onSolve }: MemoryClueProps) {
  const [deck] = useState<MemoryCard[]>(() => createDeck(solved));
  const [matched, setMatched] = useState<SymbolId[]>(() =>
    solved ? SYMBOLS.map((s) => s.id) : [],
  );
  const [openIndices, setOpenIndices] = useState<number[]>([]);
  const [hintIndices, setHintIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const flipTimer = useRef<number | null>(null);
  const hintTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimer.current !== null) window.clearTimeout(flipTimer.current);
      if (hintTimer.current !== null) window.clearTimeout(hintTimer.current);
    };
  }, []);

  const isDone = solved || matched.length === SYMBOLS.length;

  function tapCard(index: number) {
    if (isDone || locked) return;
    const card = deck[index];
    if (matched.includes(card.symbol) || openIndices.includes(index)) return;

    setHintIndices([]);

    if (openIndices.length === 0) {
      sound.dialClick();
      setOpenIndices([index]);
      return;
    }

    const firstIdx = openIndices[0];
    const firstCard = deck[firstIdx];
    const pair = [firstIdx, index];
    setOpenIndices(pair);
    setMoves((m) => m + 1);

    if (firstCard.symbol === card.symbol) {
      const nextMatched = [...matched, card.symbol];
      setMatched(nextMatched);
      setOpenIndices([]);
      if (nextMatched.length === SYMBOLS.length) {
        sound.clueSolved();
        onSolve();
      } else {
        sound.starTap(true);
      }
      return;
    }

    sound.starTap(false);
    setLocked(true);
    flipTimer.current = window.setTimeout(() => {
      setOpenIndices([]);
      setLocked(false);
    }, 700);
  }

  function showHint() {
    if (isDone || locked) return;
    const remaining = SYMBOLS.find((s) => !matched.includes(s.id));
    if (!remaining) return;
    const pair: number[] = [];
    deck.forEach((c, i) => {
      if (c.symbol === remaining.id) pair.push(i);
    });
    setHintIndices(pair);
    sound.dialClick();
    if (hintTimer.current !== null) window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHintIndices([]), 950);
  }

  return (
    <>
      <div className={`ny-memory-grid${isDone ? ' is-solved' : ''}`}>
        {deck.map((card, idx) => {
          const isMatched = isDone || matched.includes(card.symbol);
          const isOpen = isMatched || openIndices.includes(idx) || hintIndices.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              className={`ny-mem-card${isOpen ? ' is-open' : ''}${isMatched ? ' is-matched' : ''}`}
              aria-label={isOpen ? `Карточка ${idx + 1}: ${card.label}` : `Открыть карточку ${idx + 1}`}
              aria-pressed={isOpen}
              onClick={() => tapCard(idx)}
            >
              <span className="ny-mem-inner">
                <span className="ny-mem-back" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <span className="ny-mem-front">
                  <LinocutSymbol symbol={card.symbol} />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {!isDone && (
        <div className="ny-clue-footer-row">
          <span className="ny-star-status">
            Пар: {matched.length} / {SYMBOLS.length} · ходов: {moves}
          </span>
          <button type="button" className="ny-hint-btn" onClick={showHint}>
            Подсказка
          </button>
        </div>
      )}
    </>
  );
}
