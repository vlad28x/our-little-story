import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { NEW_YEAR_COPY } from '../content';
import type { HolidaySound } from '../sound';

interface FrostWindowClueProps {
  solved: boolean;
  sound: HolidaySound;
  onSolve: () => void;
}

const GRID_COLS = 24;
const GRID_ROWS = 18;
const CLEAR_THRESHOLD = 0.85;
const CORRECT_COUNT = 2;

const WRONG_HINTS: Record<number, string> = {
  1: '1 — это рыжий котик, свернувшийся на подоконнике. А в загадке речь не о нём.',
  3: 'Нет, посмотри внимательнее на сам подоконник — там меньше.',
  4: 'Столько на подоконнике нет. Присмотрись к самому центру окна.',
  5: 'Многовато — в загадке речь про тёплые кружки на подоконнике.',
  6: 'Столько одинаковых вещей на подоконнике нет — пересчитай внимательнее.',
};

export function FrostWindowClue({ solved, sound, onSolve }: FrostWindowClueProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const cellsRef = useRef<Uint8Array>(new Uint8Array(GRID_COLS * GRID_ROWS));
  const clearedRef = useRef(solved);

  const [percent, setPercent] = useState(solved ? 100 : 0);
  const [windowCleared, setWindowCleared] = useState(solved);
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [status, setStatus] = useState(
    solved ? 'Верно — две дымящиеся кружки!' : 'Сотри иней со стекла, чтобы рассмотреть детали.',
  );

  useEffect(() => {
    if (solved) {
      clearedRef.current = true;
      setPercent(100);
      setWindowCleared(true);
    }
  }, [solved]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || windowCleared) return;
    const width = 360;
    const height = 270;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#c8dce8');
    grad.addColorStop(0.5, '#ddebf4');
    grad.addColorStop(1, '#bccfd9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Rich frosted ice crystal texture
    for (let i = 0; i < 320; i++) {
      const x = ((i * 73) % width) + ((i % 7) - 3);
      const y = ((i * 47) % height) + ((i % 5) - 2);
      const r = (i % 4) + 1.4;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.62)' : 'rgba(142,178,198,0.4)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(54, 78, 94, 0.68)';
    ctx.font = '600 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Протри стекло от инея', width / 2, height / 2 + 6);
  }, [windowCleared]);

  function finishClearing() {
    if (clearedRef.current) return;
    clearedRef.current = true;
    setPercent(100);
    setWindowCleared(true);
    sound.starTap(true);
    setStatus('Стекло чистое! Прочитай загадку ниже и выбери число.');
  }

  function dabFrost(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const radius = 29;
    const brush = ctx.createRadialGradient(x, y, 10, x, y, radius);
    brush.addColorStop(0, 'rgba(0,0,0,1)');
    brush.addColorStop(0.72, 'rgba(0,0,0,0.92)');
    brush.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = brush;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const cells = cellsRef.current;
    const cellW = width / GRID_COLS;
    const cellH = height / GRID_ROWS;
    const markRadius = 22;
    const minC = Math.max(0, Math.floor((x - markRadius) / cellW));
    const maxC = Math.min(GRID_COLS - 1, Math.floor((x + markRadius) / cellW));
    const minR = Math.max(0, Math.floor((y - markRadius) / cellH));
    const maxR = Math.min(GRID_ROWS - 1, Math.floor((y + markRadius) / cellH));

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        const cx = (c + 0.5) * cellW;
        const cy = (r + 0.5) * cellH;
        if (Math.hypot(cx - x, cy - y) <= markRadius) {
          cells[r * GRID_COLS + c] = 1;
        }
      }
    }
  }

  function scratchAt(clientX: number, clientY: number, isDown: boolean) {
    const canvas = canvasRef.current;
    if (!canvas || clearedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prev = isDown ? null : lastPointRef.current;
    if (!prev) {
      dabFrost(ctx, x, y, canvas.width, canvas.height);
      lastPointRef.current = { x, y };
    } else {
      const dist = Math.hypot(x - prev.x, y - prev.y);
      if (dist < 6) return;
      const steps = Math.max(1, Math.floor(dist / 10));
      for (let s = 1; s <= steps; s++) {
        const ix = prev.x + ((x - prev.x) * s) / steps;
        const iy = prev.y + ((y - prev.y) * s) / steps;
        dabFrost(ctx, ix, iy, canvas.width, canvas.height);
      }
      lastPointRef.current = { x, y };
    }

    const cells = cellsRef.current;
    let cleared = 0;
    for (let i = 0; i < cells.length; i++) cleared += cells[i];
    const ratio = cleared / cells.length;
    setPercent(Math.min(100, Math.round((ratio / CLEAR_THRESHOLD) * 100)));

    if (ratio >= CLEAR_THRESHOLD) {
      finishClearing();
    }
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    scratchAt(e.clientX, e.clientY, true);
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    scratchAt(e.clientX, e.clientY, false);
  }

  function handlePointerUp() {
    drawingRef.current = false;
    lastPointRef.current = null;
  }

  function pickCount(num: number) {
    if (solved) return;
    if (num === CORRECT_COUNT) {
      setWrongPick(null);
      setStatus('Точно! Две дымящиеся кружки.');
      sound.clueSolved();
      onSolve();
    } else {
      setWrongPick(num);
      sound.wrongCode();
      setStatus(WRONG_HINTS[num] ?? 'Попробуй пересчитать внимательнее.');
    }
  }

  const artSrc = `${import.meta.env.BASE_URL}assets/ny/window-gouache.jpg`;

  return (
    <>
      <div className="ny-frost-frame">
        <img
          className="ny-frost-under"
          src={artSrc}
          alt="Гуашевое зимнее окно: на подоконнике две дымящиеся кружки, рыжий котик и свечи"
          draggable={false}
        />

        <canvas
          ref={canvasRef}
          className={`ny-frost-canvas${windowCleared ? ' is-cleared' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {!windowCleared ? (
        <div className="ny-frost-meter">
          <span>Оттаяло: {percent}%</span>
          <div className="ny-meter-track" aria-hidden="true">
            <div className="ny-meter-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      ) : (
        <>
          <div className="ny-riddle-box">{NEW_YEAR_COPY.frostRiddle}</div>
          {!solved && (
            <>
              <div className="ny-count-pad" role="group" aria-label="Выбери число">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`ny-count-btn${wrongPick === n ? ' is-wrong' : ''}`}
                    onClick={() => pickCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="ny-star-status" role="status">
                {status}
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
