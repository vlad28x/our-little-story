import { NEW_YEAR_COPY } from './content';

interface HolidayLetterProps {
  onReplay: () => void;
  onSparkle: () => void;
}

export function HolidayLetter({ onReplay, onSparkle }: HolidayLetterProps) {
  const { letter } = NEW_YEAR_COPY;

  return (
    <section className="ny-letter-wrap" aria-label="Новогоднее поздравление">
      <article className="ny-letter-card">
        <div className="ny-postmark" aria-hidden="true">
          <span>31 ДЕК</span>
          <strong>2027</strong>
          <span>ПОЧТА</span>
        </div>

        <div className="ny-wax-seal" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 20.6C12 20.6 3.5 15.2 3.5 9.2C3.5 6.2 5.8 4 8.6 4C10.3 4 11.4 4.9 12 6C12.6 4.9 13.7 4 15.4 4C18.2 4 20.5 6.2 20.5 9.2C20.5 15.2 12 20.6 12 20.6Z" />
          </svg>
        </div>

        <div className="ny-letter-year">{letter.eyebrow}</div>
        <h1>{letter.title}</h1>

        <div className="ny-letter-body">
          {letter.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        {letter.guarantees.length > 0 && (
          <div className="ny-guarantees" aria-label={letter.guaranteesTitle}>
            <div className="ny-guarantees-title">{letter.guaranteesTitle}</div>
            <ul className="ny-guarantees-list">
              {letter.guarantees.map((item, idx) => (
                <li key={idx}>
                  <span className="ny-guarantees-check" aria-hidden="true">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="ny-letter-divider" aria-hidden="true" />
        <div className="ny-letter-sign">{letter.signature}</div>
        {letter.ps && <p className="ny-letter-ps">{letter.ps}</p>}
      </article>

      <div className="ny-letter-actions">
        <button type="button" className="ny-replay-btn" onClick={onSparkle}>
          Ещё конфетти
        </button>
        <button type="button" className="ny-replay-btn" onClick={onReplay}>
          {NEW_YEAR_COPY.replayButton}
        </button>
      </div>
    </section>
  );
}
