import {
  anchors,
  buildDrawingSet,
  cameraKeys,
  frameFor,
  groupStyle,
  keyPosition,
  makeProjector,
  type Group,
} from "./drawingSet";

/**
 * The Drawing Set as a static drawing, rendered on the server. It is the
 * first thing painted, the fallback without WebGL, on slow connections and
 * under reduced motion, and it frames the structure exactly as the 3D scene
 * does once its camera settles. Callouts are drawn in, because here the
 * "camera" is always still.
 */
function Plate({ w, h, compact, className }: { w: number; h: number; compact?: boolean; className?: string }) {
  const aspect = w / h;
  const frame = frameFor(aspect);
  const project = makeProjector(keyPosition(3, frame), cameraKeys.targets[3], aspect, frame);
  const px = (p: [number, number, number]) => {
    const [x, y] = project(p);
    return [((x + 1) / 2) * w, ((1 - y) / 2) * h] as const;
  };

  const paths = new Map<Group, string[]>();
  for (const s of buildDrawingSet()) {
    const [ax, ay] = px(s.a);
    const [bx, by] = px(s.b);
    const list = paths.get(s.group) ?? [];
    list.push(`M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`);
    paths.set(s.group, list);
  }

  const [cx] = px(cameraKeys.targets[3]);
  const fs = compact ? 30 : 12.5;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      focusable="false"
    >
      {[...paths.entries()].map(([g, d]) => (
        <path
          key={g}
          d={d.join("")}
          fill="none"
          stroke={groupStyle[g].accent ? "var(--scene-accent)" : "var(--scene-line)"}
          strokeOpacity={groupStyle[g].alpha}
          strokeWidth={g === "link" ? 1.6 : 1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <g fontFamily="var(--font-sans)" fontSize={fs} letterSpacing="0.08em" fill="var(--color-bone)">
        {anchors.map((a) => {
          const [x, y] = px(a.at);
          const textW = (compact ? a.index.length : a.index.length + 1 + a.label.length) * fs * 0.66 + fs;
          let left = x < cx;
          if (!left && x + textW > w - fs) left = true;
          else if (left && x - textW < fs) left = false;
          const top = y - fs * 2.9;
          const dir = left ? -1 : 1;
          return (
            <g key={a.id}>
              <circle cx={x} cy={y} r={fs * 0.28} fill="var(--scene-accent)" />
              <path
                d={`M${x} ${y}V${top}h${dir * textW}`}
                fill="none"
                stroke="var(--scene-line)"
                strokeOpacity={0.55}
                vectorEffect="non-scaling-stroke"
              />
              <text
                x={x + dir * fs * 0.55}
                y={top - fs * 0.55}
                textAnchor={left ? "end" : "start"}
                style={{ textTransform: "uppercase" }}
              >
                <tspan fill="var(--color-ash)">{a.index}</tspan>
                {!compact && ` ${a.label}`}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function DrawingPoster({ wideClass, squareClass }: { wideClass: string; squareClass: string }) {
  return (
    <>
      <Plate w={1600} h={1000} className={wideClass} />
      <Plate w={1000} h={1000} compact className={squareClass} />
    </>
  );
}
