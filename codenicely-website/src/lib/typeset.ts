/**
 * Keeps a text's last two words on one line (a no-break space between them)
 * when together they are short enough to fit any supported measure, so a
 * heading or quote never ends on one stranded word. `max` is in characters:
 * 10 suits display headings down to 320 px, 14 the smaller quote sizes.
 */
export function keepTail(text: string, max = 10): string {
  const m = /^([\s\S]*\S)\s+(\S+)\s+(\S+)(\s*)$/.exec(text);
  if (!m || m[2].length + m[3].length + 1 > max) return text;
  return `${m[1]} ${m[2]}\u00a0${m[3]}${m[4]}`;
}
