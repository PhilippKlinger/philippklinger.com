import {
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';

/** Rest after the last scroll event before the button comes back (S11). */
const REST_MS = 600;

/**
 * Floating button back to the top of the start page. Shown once the hero is out of view and
 * only while the reader rests, so it never covers content during scrolling (S11). On a phone it
 * waits for a move upwards or the end of the page: before, it would lie on the links of the
 * project list.
 */
@Component({
  selector: 'app-back-to-top',
  templateUrl: './back-to-top.html',
  styleUrl: './back-to-top.scss',
})
export class BackToTop {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');
  protected readonly shown = signal(false);
  private restTimer = 0;
  private lastY = 0;

  constructor() {
    afterNextRender(() => {
      this.showOnceHeroIsGone();
      this.hideWhileScrolling();
    });
  }

  protected backToTop(): void {
    const smooth = matchMedia('(prefers-reduced-motion: no-preference)').matches;
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
    // Keyboard and screen reader users continue at the top as well, not at the button.
    this.document.getElementById('main')?.focus({ preventScroll: true });
  }

  private showOnceHeroIsGone(): void {
    const hero = this.document.querySelector('.hero');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => this.shown.set(!entry.isIntersecting));
    observer.observe(hero);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  private hideWhileScrolling(): void {
    const stop = new AbortController();
    addEventListener('scroll', () => this.onScroll(), { passive: true, signal: stop.signal });
    this.destroyRef.onDestroy(() => {
      stop.abort();
      clearTimeout(this.restTimer);
    });
  }

  // A class, not a signal: scrolling must not wake change detection and ask for frames.
  private onScroll(): void {
    const classes = this.button().nativeElement.classList;
    classes.add('scrolling');
    const atEnd = Math.ceil(scrollY + innerHeight) >= this.document.documentElement.scrollHeight;
    classes.toggle('reading-on', scrollY > this.lastY && !atEnd);
    this.lastY = scrollY;
    clearTimeout(this.restTimer);
    this.restTimer = window.setTimeout(() => classes.remove('scrolling'), REST_MS);
  }
}
