"use client";

type Group = { group: string; items: string[] };

/**
 * The Stack & tools list on /offerings. Pointing at a row tells the rack
 * scene beside the heading which layer is being read: that module eases out
 * with its lights up and Ujjwal looks across to it. Purely a pointer nicety:
 * the scene is decorative (aria-hidden), the rows stay plain text, and on
 * touch the scene sits above the list, so nothing depends on it.
 */
export function StackList({ groups, scene = "cameo-stack" }: { groups: Group[]; scene?: string }) {
  const send = (value: number) => {
    const box = document.querySelector<HTMLElement>(`[data-scene="${scene}"]`);
    box?.dispatchEvent(new CustomEvent("cn:cue", { detail: { name: "layer", value } }));
  };
  return (
    <dl className="mt-12 border-t border-[var(--rule-strong)]" onPointerLeave={() => send(-1)}>
      {/* the rows are in the rack order (STACK_LAYERS in cameos.ts) */}
      {groups.map((g, layer) => {
        return (
          <div
            key={g.group}
            className="stack-row grid-page gap-y-2 border-b border-[var(--rule)] py-5"
            data-reveal
            onPointerEnter={(e) => e.pointerType === "mouse" && send(layer)}
          >
            <dt className="t-note col-span-full pt-1 text-[var(--on-surface-2)] lg:col-span-3">{g.group}</dt>
            <dd className="t-display col-span-full text-display-s lg:col-span-9">{g.items.join(" / ")}</dd>
          </div>
        );
      })}
    </dl>
  );
}
