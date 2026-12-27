type Props = { size?: number };

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const box = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  "aria-hidden": true as const,
});

/** A clock with an arrow curling back: the timer's history. */
export function History({ size = 17 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <path d="M3.5 9A9 9 0 1 1 3 12" />
      <path d="M3 4.5V9h4.5" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

/** Two arrows round a circle: discard and start again. */
export function Restart({ size = 17 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <path d="M20 11.5a8 8 0 0 0-13.7-5.3L3 9.2" />
      <path d="M3 4.6v4.6h4.6" />
      <path d="M4 12.5a8 8 0 0 0 13.7 5.3L21 14.8" />
      <path d="M21 19.4v-4.6h-4.6" />
    </svg>
  );
}

/** A plain square: stop completely. */
export function Stop({ size = 17 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2.2" />
    </svg>
  );
}

export function Pause({ size = 17 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <path d="M9.5 5.5v13M14.5 5.5v13" />
    </svg>
  );
}

export function Play({ size = 17 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <path d="M8.5 5.8 18 12l-9.5 6.2V5.8Z" />
    </svg>
  );
}

export function Close({ size = 18 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function Sun({ size = 16 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </svg>
  );
}

export function Moon({ size = 16 }: Props) {
  return (
    <svg {...box(size)} {...stroke}>
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />
    </svg>
  );
}
