import type { CSSProperties } from 'react';

const CONFETTI_PIECES = Array.from({ length: 38 }, (_, i) => {
  const palette = ['#9b2628', '#1e3b2f', '#c7a46c', '#faf4e8', '#c46c3b'];
  return {
    id: i,
    left: ((i * 29 + 5) % 96) + 2,
    width: i % 3 === 0 ? 8 : 6 + (i % 3) * 2,
    height: i % 3 === 0 ? 8 : 11 + (i % 3) * 3,
    round: i % 3 === 0,
    color: palette[i % palette.length],
    duration: 2.5 + (i % 6) * 0.36,
    delay: (i % 10) * 0.08,
    drift: ((i % 7) - 3) * 26,
    rot: 320 + (i % 5) * 130,
  };
});

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: ((i * 37 + 9) % 94) + 3,
  size: i % 2 === 0 ? 13 + (i % 3) * 3 : 5 + (i % 3) * 1.5,
  crystal: i % 2 === 0,
  duration: 11 + (i % 6) * 2.4,
  delay: -((i * 2.3) % 16),
  drift: ((i % 5) - 2) * 18,
  opacity: i % 2 === 0 ? 0.56 : 0.44 + (i % 3) * 0.08,
}));

export function CraftSnowfall() {
  return (
    <div className="ny-snow-layer" aria-hidden="true">
      {SNOWFLAKES.map((f) =>
        f.crystal ? (
          <svg
            key={f.id}
            className="ny-snowflake"
            width={f.size}
            height={f.size}
            viewBox="0 0 24 24"
            fill="none"
            style={
              {
                left: `${f.left}%`,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                '--snow-drift': `${f.drift}px`,
                '--snow-opacity': f.opacity,
              } as CSSProperties
            }
          >
            <path
              d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="1.8" fill="currentColor" />
          </svg>
        ) : (
          <span
            key={f.id}
            className="ny-snowdot"
            style={
              {
                left: `${f.left}%`,
                width: `${f.size}px`,
                height: `${f.size}px`,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                '--snow-drift': `${f.drift}px`,
                '--snow-opacity': f.opacity,
              } as CSSProperties
            }
          />
        ),
      )}
    </div>
  );
}

const GARLAND_BULBS = [
  { x: 30, y: 20, rot: 14, color: '#e8a83e', glow: '#f8cc70' },
  { x: 80, y: 31, rot: 7, color: '#b43235', glow: '#e06769' },
  { x: 134, y: 34, rot: -4, color: '#f3d48c', glow: '#fae3a8' },
  { x: 188, y: 27, rot: -10, color: '#276149', glow: '#4e9b7b' },
  { x: 242, y: 29, rot: 8, color: '#e8a83e', glow: '#f8cc70' },
  { x: 296, y: 37, rot: 3, color: '#b43235', glow: '#e06769' },
  { x: 350, y: 35, rot: -6, color: '#f3d48c', glow: '#fae3a8' },
  { x: 404, y: 26, rot: -13, color: '#276149', glow: '#4e9b7b' },
  { x: 446, y: 15, rot: -18, color: '#e8a83e', glow: '#f8cc70' },
] as const;

const PAPER_FLAGS = [
  { pts: '48,14 68,19 54,34', fill: '#9b2628' },
  { pts: '98,25 118,27 107,43', fill: '#1e3b2f' },
  { pts: '152,25 172,22 164,39', fill: '#c79b52' },
  { pts: '206,17 226,18 216,34', fill: '#9b2628' },
  { pts: '260,21 280,25 268,41', fill: '#1e3b2f' },
  { pts: '314,27 334,27 324,43', fill: '#c79b52' },
  { pts: '368,23 388,18 380,35', fill: '#9b2628' },
  { pts: '416,13 434,8 428,25', fill: '#1e3b2f' },
] as const;

export function CraftGarlandHeader() {
  return (
    <div className="ny-garland-header" aria-hidden="true">
      <svg viewBox="0 0 460 66" preserveAspectRatio="xMidYMin slice">
        {/* Second delicate twine with matte vintage paper bunting flags */}
        <path
          d="M-8 4 Q112 36 226 16 Q340 38 468 4"
          fill="none"
          stroke="#7b6550"
          strokeWidth="1.2"
          strokeDasharray="3 2"
        />
        {PAPER_FLAGS.map((flag, idx) => (
          <polygon
            key={idx}
            points={flag.pts}
            fill={flag.fill}
            opacity="0.88"
            stroke="#5c4736"
            strokeWidth="0.6"
          />
        ))}

        {/* Main vintage braided dark cord for retro teardrop bulbs */}
        <path
          d="M-10 8 Q106 46 214 23 Q328 50 470 8"
          fill="none"
          stroke="#352a22"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {GARLAND_BULBS.map((b, i) => (
          <g
            key={i}
            className="ny-vintage-bulb"
            transform={`translate(${b.x}, ${b.y}) rotate(${b.rot})`}
          >
            {/* Subtle warm paper-friendly glow halo */}
            <circle cx="0" cy="14" r="13" fill={b.glow} opacity="0.28" />
            {/* Brass socket */}
            <rect x="-3.4" y="0" width="6.8" height="5.5" rx="1.2" fill="#8b6935" stroke="#47341b" strokeWidth="0.8" />
            {/* Retro teardrop glass bulb */}
            <path
              d="M-3 5.2 C-6.2 9.5, -5.8 18.5, 0 21 C5.8 18.5, 6.2 9.5, 3 5.2 Z"
              fill={b.color}
              stroke="#4d3826"
              strokeWidth="0.9"
            />
            {/* Hand-drawn matte filament highlight */}
            <path
              d="M-1.8 9 C-2.6 11.5, -2.4 14.5, -1 16.5"
              stroke="#fffaf0"
              strokeWidth="1.3"
              strokeLinecap="round"
              fill="none"
              opacity="0.72"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ConfettiBurst({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null;
  return (
    <div key={burstKey} className="ny-confetti-layer" aria-hidden="true">
      {CONFETTI_PIECES.map((c) => (
        <span
          key={c.id}
          className="ny-confetti-piece"
          style={
            {
              left: `${c.left}%`,
              width: `${c.width}px`,
              height: `${c.height}px`,
              borderRadius: c.round ? '50%' : '2px',
              background: c.color,
              animationDuration: `${c.duration}s`,
              animationDelay: `${c.delay}s`,
              '--conf-x': `${c.drift}px`,
              '--conf-rot': `${c.rot}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
