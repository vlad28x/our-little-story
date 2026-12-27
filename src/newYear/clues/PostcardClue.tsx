import { useState } from 'react';
import type { HolidaySound } from '../sound';

interface PostcardClueProps {
  solved: boolean;
  sound: HolidaySound;
  onSolve: () => void;
}

// Complete derangement of 9 tiles (0..8) — no tile starts in its final spot.
const INITIAL_ORDER: readonly number[] = [4, 0, 8, 6, 2, 1, 7, 5, 3];

export function PostcardClue({ solved, sound, onSolve }: PostcardClueProps) {
  const [order, setOrder] = useState<number[]>(() =>
    solved ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [...INITIAL_ORDER],
  );
  const [pickedPos, setPickedPos] = useState<number | null>(null);
  const [hintPositions, setHintPositions] = useState<[number, number] | null>(null);

  const isDone = solved || order.every((tileId, pos) => tileId === pos);
  const artUrl = `${import.meta.env.BASE_URL}assets/ny/cabin-postcard.jpg`;

  function commitOrder(next: number[]) {
    setOrder(next);
    setPickedPos(null);
    setHintPositions(null);
    if (next.every((tileId, pos) => tileId === pos)) {
      sound.clueSolved();
      onSolve();
    } else {
      sound.tileRotate();
    }
  }

  function tapSlot(pos: number) {
    if (isDone) return;
    if (pickedPos === null) {
      setPickedPos(pos);
      sound.dialClick();
      return;
    }
    if (pickedPos === pos) {
      setPickedPos(null);
      sound.dialClick();
      return;
    }

    const next = [...order];
    const tmp = next[pickedPos];
    next[pickedPos] = next[pos];
    next[pos] = tmp;
    commitOrder(next);
  }

  function showHint() {
    if (isDone) return;
    const wrongPos = order.findIndex((tileId, pos) => tileId !== pos);
    if (wrongPos === -1) return;
    const targetPos = order.indexOf(wrongPos);
    setHintPositions([wrongPos, targetPos]);
    setPickedPos(null);
  }

  const matchedCount = order.filter((tileId, pos) => tileId === pos).length;

  return (
    <>
      <div className={`ny-puzzle-grid${isDone ? ' is-solved' : ''}`}>
        {order.map((tileId, pos) => {
          const isPicked = pickedPos === pos;
          const isHinted =
            hintPositions !== null && (hintPositions[0] === pos || hintPositions[1] === pos);
          const col = tileId % 3;
          const row = Math.floor(tileId / 3);
          return (
            <button
              key={pos}
              type="button"
              className={`ny-tile-btn${isPicked ? ' is-picked' : ''}${isHinted ? ' is-hinted' : ''}`}
              style={{
                backgroundImage: `url("${artUrl}")`,
                backgroundPosition: `${col * 50}% ${row * 50}%`,
              }}
              aria-label={`Клетка ${pos + 1}, фрагмент ${tileId + 1}`}
              aria-pressed={isPicked}
              onClick={() => tapSlot(pos)}
            />
          );
        })}
      </div>

      {!isDone && (
        <div className="ny-clue-footer-row">
          <span className="ny-star-status">
            {hintPositions
              ? 'Поменяй местами два обведённых кусочка'
              : `На своих местах: ${matchedCount} из 9`}
          </span>
          <button type="button" className="ny-hint-btn" onClick={showHint}>
            Подсказка
          </button>
        </div>
      )}
    </>
  );
}
