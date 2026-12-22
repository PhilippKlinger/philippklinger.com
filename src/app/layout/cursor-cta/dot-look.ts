import { cursorText } from './cursor-text';

// Everything a click does something on: also "Mehr" in the project list and the stations of a
// project page, which are tabs and no buttons.
const CLICKABLE = 'a, button, summary, [role="tab"]';

/** How the pointer dot shows over this element; off leaves the place to the ring or the normal pointer. */
export function dotLook(target: Element | null): 'dot' | 'circle' | 'off' {
  if (!target) return 'dot';
  if (target.closest('input, textarea') || cursorText(target)) return 'off';
  return target.closest(CLICKABLE) ? 'circle' : 'dot';
}
