// Small inline icons. The project has no icon package, so these are
// hand-drawn on a 24x24 grid and inherit the button's colour.
type Props = { size?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function WashingMachine({ size = 22 }: Props) {
  return (
    <svg {...base(size)}>
      <rect x="4" y="2.5" width="16" height="19" rx="3.5" />
      <path d="M4 7.5h16" />
      <circle cx="12" cy="14.5" r="4.2" />
      <circle cx="7" cy="5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export function Play({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M7 4.8 19 12 7 19.2z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Pause({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <rect x="6.5" y="5" width="3.6" height="14" rx="1.4" fill="currentColor" stroke="none" />
      <rect x="13.9" y="5" width="3.6" height="14" rx="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Stop({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <rect x="5.5" y="5.5" width="13" height="13" rx="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Undo({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M3.5 5.5v5h5" />
      <path d="M4.2 10.5a8 8 0 1 1 .6 6.3" />
    </svg>
  );
}

export function Receipt({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M5.5 2.8h13v18.4l-2.6-1.6-2.6 1.6-2.6-1.6-2.6 1.6z" />
      <path d="M9 8h6M9 12h6" />
    </svg>
  );
}

export function Tag({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M4 7.5a3 3 0 0 1 3-3h4.2c.5 0 1 .2 1.4.6l6.3 6.3a2 2 0 0 1 0 2.8l-4.3 4.3a2 2 0 0 1-2.8 0L5.5 12a2 2 0 0 1-.6-1.4z" />
      <circle cx="9" cy="9" r="1.3" />
    </svg>
  );
}

export function Sun({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
    </svg>
  );
}

export function Moon({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2z" />
    </svg>
  );
}

export function History({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
      <path d="M3.2 4.5v4.2h4.2" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

export function Close({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function Back({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M10 5 3.5 12 10 19" />
      <path d="M3.5 12h17" />
    </svg>
  );
}

export function Check({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M4.5 12.5l5 5 10-11" />
    </svg>
  );
}

export function Star({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z" />
    </svg>
  );
}

export function Download({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M12 3.5v11" />
      <path d="M7.5 10.5L12 15l4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </svg>
  );
}

export function Restart({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M4.2 9.2A8 8 0 0 1 19 11" />
      <path d="M19.8 14.8A8 8 0 0 1 5 13" />
      <path d="M4.2 5v4.4h4.4M19.8 19v-4.4h-4.4" />
    </svg>
  );
}

export function Chevron({ size = 18 }: Props) {
  return (
    <svg {...base(size)}>
      <path d="M6 9.5l6 6 6-6" />
    </svg>
  );
}
