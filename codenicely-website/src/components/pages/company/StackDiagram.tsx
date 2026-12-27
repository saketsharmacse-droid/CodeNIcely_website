/**
 * A product and the stack it runs on, drawn as strings converging on one
 * node. Server-rendered; when it scrolls in, the strings draw out from the
 * product to each technology in turn and the names follow (CSS only,
 * globals.css "Stack diagram"; drawn in full under reduced motion).
 * The SVG carries an accessible name listing every technology.
 */
export function StackDiagram({ client, stack }: { client: string; stack: string[] }) {
  const row = 44;
  const h = stack.length * row + 8;
  const nodeX = 132;
  const nodeY = h / 2;
  const itemX = 252;
  return (
    <svg
      viewBox={`0 0 410 ${h}`}
      className="stack-diagram h-auto w-full max-w-[36rem]"
      data-inview
      role="img"
      aria-label={`${client} is built with ${stack.join(", ")}.`}
    >
      <text
        x={nodeX - 18}
        y={nodeY + 6}
        textAnchor="end"
        fill="var(--on-surface)"
        fontFamily="var(--font-display)"
        fontSize="20"
      >
        {client}
      </text>
      {stack.map((t, i) => {
        const y = i * row + row / 2 + 4;
        const dx = itemX - nodeX;
        return (
          <g key={t} style={{ ["--i" as string]: i }}>
            <path
              d={`M${nodeX} ${nodeY}C${nodeX + dx * 0.45} ${nodeY} ${itemX - dx * 0.45} ${y} ${itemX - 10} ${y}`}
              pathLength={1}
              fill="none"
              stroke="var(--mark)"
              strokeWidth="1.25"
            />
            <rect x={itemX - 10} y={y - 3} width="6" height="6" fill="var(--mark)" />
            <text
              x={itemX + 6}
              y={y + 4.5}
              fill="var(--on-surface)"
              fontFamily="var(--font-sans)"
              fontSize="14"
              fontWeight="500"
            >
              {t}
            </text>
          </g>
        );
      })}
      <circle cx={nodeX} cy={nodeY} r="5" fill="var(--mark)" />
    </svg>
  );
}
