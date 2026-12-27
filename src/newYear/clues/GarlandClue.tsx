import { useState } from 'react';
import type { HolidaySound } from '../sound';

interface GarlandClueProps {
  solved: boolean;
  sound: HolidaySound;
  onSolve: () => void;
}

// 6-bulb alternating wreath: provably solvable in 3 intuitive moves (any 3 consecutive bulbs, e.g. 1-2-3).
const INITIAL_BULBS: readonly boolean[] = [true, false, true, false, true, false];
const BULB_COUNT = 6;

function toggleAround(state: readonly boolean[], idx: number): boolean[] {
  const next = [...state];
  const prev = (idx + BULB_COUNT - 1) % BULB_COUNT;
  const after = (idx + 1) % BULB_COUNT;
  next[prev] = !next[prev];
  next[idx] = !next[idx];
  next[after] = !next[after];
  return next;
}

function findNextMove(state: readonly boolean[]): number | null {
  const encode = (arr: readonly boolean[]) =>
    arr.reduce((mask, lit, i) => (lit ? mask | (1 << i) : mask), 0);
  const goal = (1 << BULB_COUNT) - 1;
  const start = encode(state);
  if (start === goal) return null;

  const visited = new Set<number>([start]);
  const queue: { mask: number; arr: boolean[]; firstMove: number }[] = [];

  for (let i = 0; i < BULB_COUNT; i++) {
    const nextArr = toggleAround(state, i);
    const nextMask = encode(nextArr);
    if (nextMask === goal) return i;
    if (!visited.has(nextMask)) {
      visited.add(nextMask);
      queue.push({ mask: nextMask, arr: nextArr, firstMove: i });
    }
  }

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (let i = 0; i < BULB_COUNT; i++) {
      const nextArr = toggleAround(cur.arr, i);
      const nextMask = encode(nextArr);
      if (nextMask === goal) return cur.firstMove;
      if (!visited.has(nextMask)) {
        visited.add(nextMask);
        queue.push({ mask: nextMask, arr: nextArr, firstMove: cur.firstMove });
      }
    }
  }
  return 0;
}

export function GarlandClue({ solved, sound, onSolve }: GarlandClueProps) {
  const [bulbs, setBulbs] = useState<boolean[]>(() =>
    solved ? Array(BULB_COUNT).fill(true) : [...INITIAL_BULBS],
  );
  const [moves, setMoves] = useState(0);
  const [hintIdx, setHintIdx] = useState<number | null>(null);

  const allLit = solved || bulbs.every(Boolean);

  function pressBulb(idx: number) {
    if (allLit) return;
    const next = toggleAround(bulbs, idx);
    setBulbs(next);
    setMoves((m) => m + 1);
    setHintIdx(null);

    if (next.every(Boolean)) {
      sound.clueSolved();
      onSolve();
    } else {
      sound.bulbPop(next[idx]);
    }
  }

  function resetWreath() {
    if (allLit) return;
    setBulbs([...INITIAL_BULBS]);
    setMoves(0);
    setHintIdx(null);
    sound.dialClick();
  }

  function showHint() {
    setHintIdx(findNextMove(bulbs));
  }

  return (
    <>
      <div className="ny-wreath-stage">
        <svg className="ny-wreath-svg" viewBox="0 0 260 260" aria-hidden="true">
          <circle
            cx="130"
            cy="130"
            r="92"
            fill="none"
            stroke="#245147"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <circle
            cx="130"
            cy="130"
            r="92"
            fill="none"
            stroke={allLit ? '#f3ce82' : '#3d7467'}
            strokeWidth="4"
            strokeDasharray="10 12"
          />
          <circle
            cx="130"
            cy="130"
            r="92"
            fill="none"
            stroke="#16352e"
            strokeWidth="2"
            strokeDasharray="4 10"
          />
        </svg>

        <div className={`ny-wreath-center${allLit ? ' is-lit' : ''}`} aria-hidden="true">
          0
        </div>

        {bulbs.map((lit, i) => {
          const angle = (-90 + i * (360 / BULB_COUNT)) * (Math.PI / 180);
          const x = 50 + Math.cos(angle) * 35.4;
          const y = 50 + Math.sin(angle) * 35.4;
          const isHint = hintIdx === i;
          return (
            <button
              key={i}
              type="button"
              className={`ny-bulb-btn${lit || allLit ? ' is-lit' : ''}`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: '50px',
                height: '50px',
                outline: isHint ? '2px dashed #f3ce82' : undefined,
                outlineOffset: isHint ? '4px' : undefined,
              }}
              aria-label={`Лампочка ${i + 1}: ${lit || allLit ? 'горит' : 'выключена'}`}
              onClick={() => pressBulb(i)}
            >
              <span className="ny-bulb-core" />
            </button>
          );
        })}
      </div>

      {!allLit && (
        <div className="ny-clue-footer-row">
          <span className="ny-star-status">
            {hintIdx !== null
              ? `Нажми на обведённую лампочку (${hintIdx + 1})`
              : `Горит ${bulbs.filter(Boolean).length} из ${BULB_COUNT} · ходов: ${moves}`}
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            {moves > 0 && (
              <button type="button" className="ny-hint-btn" onClick={resetWreath}>
                Сброс
              </button>
            )}
            <button type="button" className="ny-hint-btn" onClick={showHint}>
              Подсказка
            </button>
          </div>
        </div>
      )}
    </>
  );
}
