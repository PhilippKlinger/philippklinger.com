import { DestroyRef } from '@angular/core';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
// Content counts as in view once it has risen a fifth of the screen. At the bottom edge the fade
// would be over before anyone sees it.
const LOWER_FIFTH_OUTSIDE = '0px 0px -20% 0px';

/**
 * Fades the sections of the start page in as their content comes into view (S5). Only this code
 * hides a section, and only one whose content is still below the view: the prerendered page, a
 * page without JavaScript, reduced motion and everything already on screen show at once. Plain
 * classes instead of signals, so the reveal never asks Angular for a frame.
 */
export function revealSectionsOnScroll(root: HTMLElement, destroyRef: DestroyRef): void {
  const sections = [...root.querySelectorAll<HTMLElement>('.section')];
  if (sections.length === 0 || matchMedia(REDUCED_MOTION).matches) return;
  const observer = new IntersectionObserver((entries) => showEntered(entries, observer), {
    rootMargin: LOWER_FIFTH_OUTSIDE,
  });
  for (const section of sections.filter(isContentBelowView)) {
    section.classList.add('reveal');
    // Its children, not the section: that one begins with empty space, more on a tall screen.
    for (const child of section.children) observer.observe(child);
  }
  root.addEventListener('focusin', showFocused);
  destroyRef.onDestroy(() => observer.disconnect());
}

// The whole view, without the fifth: what the reader already sees must not disappear.
function isContentBelowView(section: HTMLElement): boolean {
  return [...section.children].every((child) => child.getBoundingClientRect().top >= innerHeight);
}

function showEntered(entries: IntersectionObserverEntry[], observer: IntersectionObserver): void {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.parentElement?.classList.add('in');
    observer.unobserve(target);
  }
}

// Tab may bring a link only just into view, below the line above. A jump focuses the section
// itself, which then still fades in where the reader lands.
function showFocused({ target }: FocusEvent): void {
  if (!(target instanceof Element)) return;
  target.closest('.section > *')?.parentElement?.classList.add('in');
}
