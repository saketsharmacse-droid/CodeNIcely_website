/**
 * True once React has hydrated this DOM node (it attaches its fiber to the
 * element). Route segments can hydrate after layout-level effects start;
 * changing a node's structure before React owns it makes hydration fail.
 */
export function hydrated(el: Element) {
  for (const k in el) if (k.startsWith("__reactFiber")) return true;
  return false;
}
