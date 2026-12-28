/* The dial: a bezel, a ring of 60 ticks, a sweep that turns once a
 * minute, and a knob at its leading edge. Pure presentation - it holds no
 * state and no colours of its own; every colour comes from the project's
 * theme tokens in app/globals.css, so it follows light and dark.
 *
 * Geometry is in viewBox units on a 200x200 square, centred on 100,100. */

const CENTRE = 100;
const ARC_R = 92; // the sweep
const TICK_OUT = 88; // outer end of a tick
const LONG_IN = 78; // a five-second tick reaches further in
const SHORT_IN = 83;

const ARC_LENGTH = 2 * Math.PI * ARC_R;

const TICKS = Array.from({ length: 60 }, (_, i) => i);

type Props = {
  /** 0 to 1 across the current minute */
  progress: number;
  /** the small caption above the readout, e.g. "18 SEC" */
  caption: string;
  /** the clock itself */
  readout: string;
  /** dims the sweep while the clock is not running */
  running: boolean;
};

export default function ServiceDial({ progress, caption, readout, running }: Props) {
  const turned = Math.min(1, Math.max(0, progress));
  const angle = (turned * 360 - 90) * (Math.PI / 180);
  const knobX = CENTRE + ARC_R * Math.cos(angle);
  const knobY = CENTRE + ARC_R * Math.sin(angle);

  return (
    <div className={`svc-dial${running ? " is-running" : ""}`}>
      <svg className="svc-ring" viewBox="0 0 200 200" aria-hidden="true">
        {/* the bezel, and the face it rings */}
        <circle className="svc-bezel" cx={CENTRE} cy={CENTRE} r="96" />
        <circle className="svc-face" cx={CENTRE} cy={CENTRE} r="74" />

        {/* sixty ticks: every fifth one reaches further in and takes the
            sweep's colour, the rest stay quiet */}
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

        {/* the unfilled track, then the sweep over it, both starting at
            twelve o'clock and running clockwise */}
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
        />

        <circle className="svc-knob-halo" cx={knobX} cy={knobY} r="7" />
        <circle className="svc-knob" cx={knobX} cy={knobY} r="4.2" />
      </svg>

      <div className="svc-readout">
        <div className="svc-caption">{caption}</div>
        <div className="svc-clock num" role="timer" aria-live="off">
          {readout}
        </div>
      </div>
    </div>
  );
}
