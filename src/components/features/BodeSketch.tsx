/*
 * The Bode magnitude sketch from the welcome tour (OnboardingSteps.swift, BodeSketch): a
 * first-order low-pass 1/(1 + sRC) from 10 Hz to 100 kHz, −52…6 dB, with the −3 dB cutoff of
 * the tour's RC filter (R = 4.7k, C = 100n, fc ≈ 338.6 Hz) marked in orange. The curve is the
 * tour's own formula, sampled at the same 121 points; it draws itself in once when revealed.
 */

const WIDTH = 520;
const HEIGHT = 150;
const CUTOFF_HZ = 338.6;
const DECADES = { from: 1, to: 5 }; // log10(10 Hz) … log10(100 kHz)
const DB = { min: -52, max: 6 };
const STEPS = 120;

function point(logF: number) {
  const f = 10 ** logF;
  const db = -10 * Math.log10(1 + (f / CUTOFF_HZ) ** 2);
  const x = ((logF - DECADES.from) / (DECADES.to - DECADES.from)) * WIDTH;
  const y = ((DB.max - db) / (DB.max - DB.min)) * HEIGHT;
  return { x, y };
}

const round = (n: number) => Math.round(n * 10) / 10;

const samples = Array.from({ length: STEPS + 1 }, (_, i) =>
  point(DECADES.from + ((DECADES.to - DECADES.from) * i) / STEPS),
);
const CURVE = samples
  .map(({ x, y }, i) => `${i === 0 ? "M" : "L"}${round(x)} ${round(y)}`)
  .join("");
const AREA = `${CURVE}L${WIDTH} ${HEIGHT}L0 ${HEIGHT}Z`;
const CUT = point(Math.log10(CUTOFF_HZ));
const dbY = (db: number) => ((DB.max - db) / (DB.max - DB.min)) * HEIGHT;

const FREQUENCIES = ["10 Hz", "100 Hz", "1 kHz", "10 kHz", "100 kHz"];
const LEVELS = [0, -20, -40];

export function BodeSketch({ className = "" }: { className?: string }) {
  const cutLeft = `${(CUT.x / WIDTH) * 100}%`;
  const cutTop = `${(CUT.y / HEIGHT) * 100}%`;

  return (
    <figure
      className={`bode-sketch pl-8 ${className}`}
      role="img"
      aria-label="Bode magnitude plot of the RC low-pass filter, with the −3 dB cutoff at 339 hertz"
    >
      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block h-auto w-full overflow-visible"
          aria-hidden="true"
          focusable="false"
        >
          <g className="stroke-ink" strokeOpacity="0.1" strokeWidth="1">
            {[0, 1, 2, 3, 4].map((decade) => (
              <line
                key={decade}
                x1={(WIDTH * decade) / 4}
                x2={(WIDTH * decade) / 4}
                y1="0"
                y2={HEIGHT}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {LEVELS.map((db) => (
              <line
                key={db}
                x1="0"
                x2={WIDTH}
                y1={dbY(db)}
                y2={dbY(db)}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>

          <defs>
            <linearGradient id="bode-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--accent)", stopOpacity: 0.16 }} />
              <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <path className="bode-fill" d={AREA} fill="url(#bode-fill)" />
          <path
            className="bode-curve stroke-accent"
            d={CURVE}
            pathLength={1}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <line
            className="bode-marker stroke-orange"
            x1={CUT.x}
            x2={CUT.x}
            y1="0"
            y2={HEIGHT}
            strokeOpacity="0.75"
            strokeWidth="1"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* dB scale */}
        {LEVELS.map((db) => (
          <span
            key={db}
            aria-hidden="true"
            className="absolute right-full mr-2 -translate-y-1/2 font-mono text-[10px] leading-none text-ink-3"
            style={{ top: `${(dbY(db) / HEIGHT) * 100}%` }}
          >
            {db === 0 ? "0" : `−${Math.abs(db)}`}
          </span>
        ))}

        {/* −3 dB cutoff */}
        <span
          aria-hidden="true"
          className="bode-marker absolute size-1.5 -translate-1/2 rounded-full bg-orange"
          style={{ left: cutLeft, top: cutTop }}
        />
        <span
          aria-hidden="true"
          className="bode-marker absolute top-[58%] -ml-2 -translate-x-full rounded-full border-[0.5px] border-orange/50 bg-surface px-2 py-[3px] text-[10.5px] leading-none font-semibold whitespace-nowrap text-orange-text"
          style={{ left: cutLeft }}
        >
          −3 dB · 339 Hz
        </span>
      </div>

      <div aria-hidden="true" className="relative mt-2 h-3 font-mono text-[10px] text-ink-3">
        {FREQUENCIES.map((label, index) => (
          <span
            key={label}
            className={`absolute top-0 leading-none whitespace-nowrap ${
              index === 0 ? "" : index === 4 ? "-translate-x-full" : "-translate-x-1/2"
            }`}
            style={{ left: `${index * 25}%` }}
          >
            {label}
          </span>
        ))}
      </div>
    </figure>
  );
}
