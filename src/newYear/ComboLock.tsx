import { NEW_YEAR_COPY, TARGET_CODE, type ClueIndex } from './content';

interface ComboLockProps {
  dials: [number, number, number, number];
  solved: [boolean, boolean, boolean, boolean];
  shaking: boolean;
  unlocking: boolean;
  feedback: string;
  onStep: (index: ClueIndex, delta: 1 | -1) => void;
  onTryOpen: () => void;
}

const ROMANS = ['I', 'II', 'III', 'IV'] as const;

export function ComboLock({
  dials,
  solved,
  shaking,
  unlocking,
  feedback,
  onStep,
  onTryOpen,
}: ComboLockProps) {
  const allFound = solved.every(Boolean);

  return (
    <section
      className={`ny-parcel-box${shaking ? ' is-shaking' : ''}${unlocking ? ' is-unlocking' : ''}`}
      aria-label={NEW_YEAR_COPY.lockLabel}
    >
      <div className="ny-parcel-label-strip" aria-hidden="true">
        <span className="ny-parcel-tag-plate">
          <span className="ny-parcel-tag-dot" />
          <span>{NEW_YEAR_COPY.lockLabel}</span>
        </span>
      </div>

      <div className="ny-dials">
        {([0, 1, 2, 3] as const).map((idx) => {
          const isSolved = solved[idx];
          const digit = dials[idx];
          return (
            <div key={idx} className={`ny-dial${isSolved ? ' is-hinted' : ''}`}>
              <span className="ny-dial-roman">{ROMANS[idx]}</span>
              <button
                type="button"
                className="ny-dial-step"
                aria-label={`Увеличить цифру ${ROMANS[idx]}`}
                onClick={() => onStep(idx, 1)}
              >
                ▲
              </button>
              <button
                type="button"
                className="ny-dial-window"
                aria-label={`Барабан ${ROMANS[idx]}: сейчас ${digit}. Нажми, чтобы повернуть`}
                onClick={() => onStep(idx, 1)}
              >
                <span className="ny-dial-digit">{digit}</span>
              </button>
              <button
                type="button"
                className="ny-dial-step"
                aria-label={`Уменьшить цифру ${ROMANS[idx]}`}
                onClick={() => onStep(idx, -1)}
              >
                ▼
              </button>
              <span className="ny-dial-seal" aria-hidden="true">
                {isSolved ? `✓ ${TARGET_CODE[idx]}` : '×'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="ny-lock-actions">
        <button type="button" className="ny-primary-btn" onClick={onTryOpen}>
          {unlocking ? 'Открывается…' : NEW_YEAR_COPY.openButton}
        </button>
        <div className="ny-feedback" role="status" aria-live="polite">
          {feedback || (allFound ? NEW_YEAR_COPY.almostReadyHint : '')}
        </div>
      </div>
    </section>
  );
}
