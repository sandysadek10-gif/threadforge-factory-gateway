const WARPS = [36, 48, 60, 72, 84] as const;
const ROWS = [34, 60, 86] as const;

// One continuous weft thread: in from the left, three passes through the warp, out to the right.
const WEAVE = "L 88 34 A 13 13 0 0 1 88 60 L 32 60 A 13 13 0 0 0 32 86";
const INTRO_PATH = `M -1400 34 ${WEAVE} L 1520 86`;
const STATIC_PATH = `M 13 34 ${WEAVE} L 107 86`;

type ThreadEmblemProps = {
  /** Draws the thread across the whole screen before it settles into the mark. */
  animated?: boolean;
  size?: "md" | "sm";
};

export function ThreadEmblem({ animated = false, size = "md" }: ThreadEmblemProps) {
  const gradientId = animated ? "tf-thread-intro" : "tf-thread-static";
  const className = [
    "tf-emblem",
    animated ? "tf-emblem--intro" : "",
    size === "sm" ? "tf-emblem--sm" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      <defs>
        {animated ? (
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="-1400" x2="1520">
            <stop offset="0" style={{ stopColor: "var(--gold)", stopOpacity: 0.1 }} />
            <stop offset="0.342" style={{ stopColor: "var(--gold)", stopOpacity: 0.34 }} />
            <stop offset="0.479" style={{ stopColor: "var(--gold-soft)", stopOpacity: 1 }} />
            <stop offset="0.521" style={{ stopColor: "var(--gold-soft)", stopOpacity: 1 }} />
            <stop offset="0.658" style={{ stopColor: "var(--gold)", stopOpacity: 0.34 }} />
            <stop offset="1" style={{ stopColor: "var(--gold)", stopOpacity: 0.1 }} />
          </linearGradient>
        ) : (
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="10" x2="110">
            <stop offset="0" style={{ stopColor: "var(--gold)" }} />
            <stop offset="0.5" style={{ stopColor: "var(--gold-soft)" }} />
            <stop offset="1" style={{ stopColor: "var(--gold)" }} />
          </linearGradient>
        )}
      </defs>

      <circle className="tf-ring" cx="60" cy="60" r="54" />

      <g className="tf-weave">
        {WARPS.map((x) => (
          <line key={x} className="tf-warp" x1={x} x2={x} y1="20" y2="100" />
        ))}
      </g>

      <path
        className="tf-thread"
        d={animated ? INTRO_PATH : STATIC_PATH}
        pathLength={1}
        stroke={`url(#${gradientId})`}
      />
      {animated ? <path className="tf-spark" d={INTRO_PATH} pathLength={1} /> : null}

      {/* Warp passing over the thread at alternating crossings gives the woven over/under. */}
      <g className="tf-weave">
        {WARPS.flatMap((x, i) =>
          ROWS.filter((_, j) => (i + j) % 2 === 0).map((y) => (
            <g key={`${x}-${y}`}>
              <line className="tf-warp-gap" x1={x} x2={x} y1={y - 2.4} y2={y + 2.4} />
              <line className="tf-warp" x1={x} x2={x} y1={y - 5} y2={y + 5} />
            </g>
          )),
        )}
      </g>
    </svg>
  );
}
