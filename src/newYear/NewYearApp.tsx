import { useEffect, useMemo, useRef, useState } from 'react';
import { ComboLock } from './ComboLock';
import { ConfettiBurst, CraftGarlandHeader, CraftSnowfall } from './FestiveDecor';
import { HolidayLetter } from './HolidayLetter';
import { FrostWindowClue } from './clues/FrostWindowClue';
import { GarlandClue } from './clues/GarlandClue';
import { MemoryClue } from './clues/MemoryClue';
import { PostcardClue } from './clues/PostcardClue';
import { NEW_YEAR_COPY, TARGET_CODE, type ClueIndex } from './content';
import { HolidaySound } from './sound';
import {
  initialNewYearState,
  loadNewYearState,
  markClueSolved,
  saveNewYearState,
  type NewYearState,
} from './storage';

export function NewYearApp() {
  const [state, setState] = useState<NewYearState>(() => loadNewYearState());
  const [activeClue, setActiveClue] = useState<ClueIndex | null>(null);
  const [feedback, setFeedback] = useState('');
  const [shaking, setShaking] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const sound = useMemo(() => new HolidaySound(true), []);
  const unlockTimer = useRef<number | null>(null);

  useEffect(() => {
    sound.setEnabled(state.sound);
    saveNewYearState(state);
  }, [state, sound]);

  useEffect(() => {
    return () => {
      if (unlockTimer.current !== null) window.clearTimeout(unlockTimer.current);
    };
  }, []);

  useEffect(() => {
    if (activeClue === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveClue(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeClue]);

  function triggerUnlock() {
    if (unlocking) return;
    setUnlocking(true);
    setFeedback(NEW_YEAR_COPY.unlockedStatus);
    setConfettiKey((k) => k + 1);
    sound.unlockChime();
    unlockTimer.current = window.setTimeout(() => {
      setState((prev) => ({ ...prev, unlocked: true }));
      setUnlocking(false);
    }, 640);
  }

  function handleStep(index: ClueIndex, delta: 1 | -1) {
    if (unlocking) return;
    sound.dialClick();
    setFeedback('');
    setState((prev) => {
      const nextDials: [number, number, number, number] = [...prev.dials];
      nextDials[index] = (nextDials[index] + delta + 10) % 10;
      return { ...prev, dials: nextDials };
    });
  }

  function handleTryOpen() {
    if (unlocking) return;
    const allSolved = state.solved.every(Boolean);
    const matches = state.dials.every((d, i) => d === TARGET_CODE[i]);
    if (!allSolved) {
      sound.wrongCode();
      setFeedback(matches ? NEW_YEAR_COPY.peekingCodeHint : NEW_YEAR_COPY.needAllCluesHint);
      setShaking(true);
      window.setTimeout(() => setShaking(false), 440);
      return;
    }
    if (matches) {
      triggerUnlock();
      return;
    }
    sound.wrongCode();
    setFeedback(NEW_YEAR_COPY.wrongCodeHint);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 440);
  }

  function handleClueSolved(index: ClueIndex) {
    setState((prev) => ({
      ...prev,
      solved: markClueSolved(prev.solved, index),
    }));
  }

  function handleReplay() {
    setState((prev) => ({
      ...initialNewYearState(),
      sound: prev.sound,
    }));
    setFeedback('');
    setActiveClue(null);
  }

  const solvedCount = state.solved.filter(Boolean).length;
  const activeMeta = activeClue !== null ? NEW_YEAR_COPY.clues[activeClue] : null;
  const activeSolved = activeClue !== null ? state.solved[activeClue] : false;

  return (
    <div className="ny-shell">
      <CraftSnowfall />
      <ConfettiBurst burstKey={confettiKey} />
      <CraftGarlandHeader />

      <header className="ny-topbar">
        <span className="ny-postal-meta">{NEW_YEAR_COPY.badge}</span>
        <button
          type="button"
          className="ny-sound-stamp"
          aria-pressed={state.sound}
          onClick={() => setState((prev) => ({ ...prev, sound: !prev.sound }))}
        >
          <span aria-hidden="true">{state.sound ? '♪' : '×'}</span>
          <span>{state.sound ? NEW_YEAR_COPY.soundOn : NEW_YEAR_COPY.soundOff}</span>
        </button>
      </header>

      <main className="ny-main">
        {state.unlocked ? (
          <HolidayLetter
            onReplay={handleReplay}
            onSparkle={() => {
              sound.clueSolved();
              setConfettiKey((k) => k + 1);
            }}
          />
        ) : (
          <>
            <section className="ny-hero">
              <h1>{NEW_YEAR_COPY.heading}</h1>
              <p>{NEW_YEAR_COPY.subtitle}</p>
            </section>

            <ComboLock
              dials={state.dials}
              solved={state.solved}
              shaking={shaking}
              unlocking={unlocking}
              feedback={feedback}
              onStep={handleStep}
              onTryOpen={handleTryOpen}
            />

            <section aria-label={NEW_YEAR_COPY.cluesHeading}>
              <div className="ny-section-head">
                <h2>{NEW_YEAR_COPY.cluesHeading}</h2>
                <span className="ny-progress-stamp">Снято: {solvedCount} / 4</span>
              </div>

              <div className="ny-tags-grid">
                {NEW_YEAR_COPY.clues.map((clue) => {
                  const isSolved = state.solved[clue.index];
                  const tagNumber = `№ 0${clue.index + 1}`;
                  return (
                    <button
                      key={clue.index}
                      type="button"
                      className={`ny-tag-card${isSolved ? ' is-solved' : ''}`}
                      onClick={() => setActiveClue(clue.index)}
                    >
                      <span className="ny-tag-string" aria-hidden="true" />
                      <span className="ny-tag-eyelet" aria-hidden="true" />
                      <div className="ny-tag-header">
                        <span className="ny-tag-num">{tagNumber}</span>
                        <span className="ny-tag-stamp-mark">{isSolved ? clue.digit : '?'}</span>
                      </div>
                      <span className="ny-tag-title">{clue.title}</span>
                      <span className="ny-tag-sub">
                        {isSolved ? 'печать снята' : clue.subtitle}
                      </span>
                      {isSolved && <span className="ny-tag-handnote">цифра {clue.digit}</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>

      {activeMeta && (
        <div
          className="ny-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ny-sheet-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveClue(null);
          }}
        >
          <div className="ny-sheet">
            <div className="ny-sheet-head">
              <div>
                <div className="ny-sheet-eyebrow">{activeMeta.eyebrow}</div>
                <h3 id="ny-sheet-title">{activeMeta.title}</h3>
              </div>
              <button
                type="button"
                className="ny-close-btn"
                aria-label="Закрыть подсказку"
                onClick={() => setActiveClue(null)}
              >
                ×
              </button>
            </div>

            <p className="ny-sheet-prompt">{activeMeta.prompt}</p>

            {activeMeta.index === 0 && (
              <FrostWindowClue
                solved={activeSolved}
                sound={sound}
                onSolve={() => handleClueSolved(0)}
              />
            )}
            {activeMeta.index === 1 && (
              <GarlandClue
                solved={activeSolved}
                sound={sound}
                onSolve={() => handleClueSolved(1)}
              />
            )}
            {activeMeta.index === 2 && (
              <MemoryClue
                solved={activeSolved}
                sound={sound}
                onSolve={() => handleClueSolved(2)}
              />
            )}
            {activeMeta.index === 3 && (
              <PostcardClue
                solved={activeSolved}
                sound={sound}
                onSolve={() => handleClueSolved(3)}
              />
            )}

            {activeSolved && (
              <>
                <div className="ny-reveal-banner" role="status">
                  <div className="ny-reveal-digit">{activeMeta.digit}</div>
                  <div className="ny-reveal-copy">{activeMeta.revealText}</div>
                </div>
                <button
                  type="button"
                  className="ny-primary-btn"
                  onClick={() => setActiveClue(null)}
                >
                  К замку посылки
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
