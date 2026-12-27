// The dial: a ring of 60 rounded segments (one full turn = 60 minutes),
// a soft glow, and a raised disc that holds whatever is passed in.
// Pure presentation - it owns no state and no colours of its own; the
// colour comes from --ring, set per status in globals.css.

const SEGMENTS = Array.from({ length: 60 }, (_, i) => i * 6);
const RADIUS = 84; // centre of a segment, in viewBox units

type Props = {
  /** 0 to 1 across the current hour */
  progress: number;
  /** show the leading dot (running or paused) */
  active: boolean;
  children: React.ReactNode;
};

export default function TimerRing({ progress, active, children }: Props) {
  const turned = progress * 60;
  const lit = Math.floor(turned); // segments fully lit
  const leading = turned - lit; // how far into the next one

  const angle = (progress * 360 - 90) * (Math.PI / 180);
  const dotX = 100 + RADIUS * Math.cos(angle);
  const dotY = 100 + RADIUS * Math.sin(angle);

  return (
    <div className="dial">
      <div className="glow" aria-hidden="true" />

      <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
        {/* track */}
        {SEGMENTS.map((deg) => (
          <line
            key={`track-${deg}`}
            className="seg seg-off"
            x1="100"
            y1="10"
            x2="100"
            y2="22"
            transform={`rotate(${deg} 100 100)`}
          />
        ))}

        {/* filled, plus the one currently filling */}
        {SEGMENTS.slice(0, lit + 1).map((deg, i) => (
          <line
            key={`lit-${deg}`}
            className="seg"
            x1="100"
            y1="10"
            x2="100"
            y2="22"
            opacity={i === lit ? leading : 1}
            transform={`rotate(${deg} 100 100)`}
          />
        ))}

        {active && <circle className="dot" cx={dotX} cy={dotY} r="4.2" />}
      </svg>

      <div className="face">{children}</div>
    </div>
  );
}
