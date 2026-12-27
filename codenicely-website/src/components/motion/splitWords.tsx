import { Fragment, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

/**
 * Wraps every word of a heading in a mask (`.rw`) holding the word (`.rw-i`),
 * numbered in reading order (`--wi`), so CSS can raise the words out of
 * their masks one after another (globals.css, "Opening"). Elements inside the
 * heading (a marked phrase, an italic, a line break) are kept, with their own
 * words split. Spaces stay plain text, so lines wrap exactly as before.
 * Works in server components: no state, no effects.
 */
export function splitWords(node: ReactNode): { node: ReactNode; count: number } {
  const counter = { i: 0 };
  const keep = words(node) >= 4;
  return { node: split(node, counter, keep), count: counter.i };
}

/** How many words a heading holds, through any elements inside it. */
function words(node: ReactNode): number {
  if (typeof node === "string" || typeof node === "number") return String(node).split(/\s+/).filter(Boolean).length;
  if (Array.isArray(node)) return node.reduce((n: number, c: ReactNode) => n + words(c), 0);
  if (isValidElement(node)) return words((node as ReactElement<{ children?: ReactNode }>).props.children);
  return 0;
}

/** True when a node holds any visible text. */
const hasText = (node: ReactNode): boolean => words(node) > 0;

/**
 * The heading's final text, split as below, with its last two words held
 * together (`.rw-keep`, nowrap from 64rem up) when they are short, so a wide
 * line never leaves one word under it. The word masks are inline-blocks,
 * which the browser's own balancing does not reach.
 */
function keepLast(text: string, counter: { i: number }): ReactNode {
  const m = /^(?:(.*\S)(\s+))?(\S+)(\s+)(\S+)(\s*)$/.exec(text);
  if (!m || m[3].length + m[5].length > 11) return split(text, counter, false);
  return (
    <>
      {m[1] ? split(m[1], counter, false) : null}
      {m[2]}
      <span className="rw-keep">{split(`${m[3]}${m[4]}${m[5]}`, counter, false)}</span>
      {m[6]}
    </>
  );
}

/** `tail`: this node ends the heading, so its last two words may be held together. */
function split(node: ReactNode, counter: { i: number }, tail: boolean): ReactNode {
  if (tail && typeof node === "string") return keepLast(node, counter);
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
      .split(/(\s+)/)
      .map((part, k) =>
        part === "" || /^\s+$/.test(part) ? (
          part
        ) : (
          <span key={k} className="rw">
            <span className="rw-i" style={{ "--wi": counter.i++ } as CSSProperties}>
              {part}
            </span>
          </span>
        ),
      );
  }
  if (Array.isArray(node)) {
    let last = -1;
    node.forEach((n, k) => {
      if (hasText(n)) last = k;
    });
    return node.map((n, k) => <Fragment key={k}>{split(n, counter, tail && k === last)}</Fragment>);
  }
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (el.props.children == null) return node;
    return cloneElement(el, undefined, split(el.props.children, counter, tail));
  }
  return node;
}
