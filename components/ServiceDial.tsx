/* The dial: a machined bezel, a ring of 60 minute ticks, a gold sweep
 * that turns once an hour, and a knob at its leading edge.
 *
 * The depth is built in SVG rather than faked with flat shapes: a light
 * source at the top left runs through the bezel's gradient, the face's
 * radial, and the inner shadow under the rim, so the whole thing reads as
 * one lit object. Every colour is a theme token, so it holds up in light
 * and dark.
 *
 * Pure presentation - it owns no state. Geometry is viewBox units on a
 * 200x200 square centred on 100,100. */

const CENTRE = 100;
const ARC_R = 92;
const TICK_OUT = 88;
const LONG_IN = 78;
const SHORT_IN = 83;

const ARC_LENGTH = 2 * Math.PI * ARC_R;
const TICKS = Array.from({ length: 60 }, (_, i) => i);

type Props = {
  /** 0 to 1 across the current hour */
  progress: number;
  /** the money earned so far - the face's headline, above the clock */
  price: string;
  readout: string;
  /** what the price is built from, e.g. "15 minutes billed" */
  note: string;
  /** brings the sweep and its glow up to full while the clock runs */
  running: boolean;
};

export default function ServiceDial({ progress, price, readout, note, running }: Props) {
  const turned = Math.min(1, Math.max(0, progress));
  const angle = (turned * 360 - 90) * (Math.PI / 180);
  const knobX = CENTRE + ARC_R * Math.cos(angle);
  const knobY = CENTRE + ARC_R * Math.sin(angle);

  return (
    <div className={`svc-dial${running ? " is-running" : ""}`}>
      <svg className="svc-ring" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          {/* light from the top left, across the bezel */}
          <linearGradient id="svcBezel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-bg-hover)" />
            <stop offset="45%" stopColor="var(--color-bg-card)" />
            <stop offset="100%" stopColor="var(--color-bg-surface)" />
          </linearGradient>

          {/* the face, lit from the same corner and falling away */}
          <radialGradient id="svcFace" cx="34%" cy="28%" r="78%">
            <stop offset="0%" stopColor="var(--color-bg-card)" />
            <stop offset="100%" stopColor="var(--color-bg-surface)" />
          </radialGradient>

          {/* the sweep brightens as it travels */}
          <linearGradient id="svcSweep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--color-gold-300)" />
            <stop offset="100%" stopColor="var(--color-gold-500)" />
          </linearGradient>

          {/* the glow the sweep throws onto the bezel */}
          <filter id="svcGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* the rim's shadow, cast inward onto the face */}
          <filter id="svcInner" x="-25%" y="-25%" width="150%" height="150%">
            <feOffset dx="0" dy="2" in="SourceAlpha" result="off" />
            <feGaussianBlur stdDeviation="2.6" in="off" result="soft" />
            <feComposite operator="out" in="soft" in2="SourceAlpha" result="cut" />
            <feColorMatrix
              in="cut"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0"
              result="tinted"
            />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="tinted" />
            </feMerge>
          </filter>
        </defs>

        <circle className="svc-bezel" cx={CENTRE} cy={CENTRE} r="96" />
        {/* the hairline of light along the bezel's top edge */}
        <circle className="svc-bezel-edge" cx={CENTRE} cy={CENTRE} r="95.4" />
        <circle
          className="svc-face"
          cx={CENTRE}
          cy={CENTRE}
          r="74"
          filter="url(#svcInner)"
        />

        {/* sixty ticks: every fifth reaches further in and takes the
            sweep's gold, the rest stay quiet */}
        {TICKS.map((i) => {
          const long = i % 5 === 0;
          return (
            <line
              key={i}
              className={long ? "svc-tick svc-tick-long" : "svc-tick"}
              x1={CENTRE}
              y1={CENTRE - TICK_OUT}
              x2={CENTRE}
              y2={CENTRE - (long ? LONG_IN : SHORT_IN)}
              transform={`rotate(${i * 6} ${CENTRE} ${CENTRE})`}
            />
          );
        })}

        <circle
          className="svc-track"
          cx={CENTRE}
          cy={CENTRE}
          r={ARC_R}
          transform={`rotate(-90 ${CENTRE} ${CENTRE})`}
        />
        <circle
          className="svc-sweep"
          cx={CENTRE}
          cy={CENTRE}
          r={ARC_R}
          strokeDasharray={`${turned * ARC_LENGTH} ${ARC_LENGTH}`}
          transform={`rotate(-90 ${CENTRE} ${CENTRE})`}
          filter="url(#svcGlow)"
        />

        <circle className="svc-knob-halo" cx={knobX} cy={knobY} r="8" />
        <circle className="svc-knob" cx={knobX} cy={knobY} r="4.2" />
        {/* the highlight that makes the knob read as a bead, not a dot */}
        <circle className="svc-knob-lit" cx={knobX - 1.1} cy={knobY - 1.3} r="1.5" />
      </svg>

      {/* The money leads, the clock sits under it, and the line beneath
          says what the money was built from - so a figure of nothing
          reads as "no whole unit yet" rather than "this is broken". */}
      <div className="svc-readout">
        <div className="svc-price num">{price}</div>
        <div className="svc-clock num" role="timer" aria-live="off">
          {readout}
        </div>
        <div className="svc-note">{note}</div>
      </div>
    </div>
  );
}
