import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChildren,
} from '@angular/core';
import { buildChainView, ChainStation, ChainView } from '../../../../content/delivery-chain';
import { deliveryPlans } from '../../../../content/delivery-plans';
import {
  DeliveryPlan,
  deliveryTexts,
  isMeasured,
  StepState,
} from '../../../../content/software-delivery';
import { DeliveryStatus } from '../../../delivery/delivery-status';
import { ChainPanel } from './chain-panel';

const chainTexts = {
  stations: 'Stationen',
  private: 'Der Code ist privat, Einblick gebe ich gern im Gespräch.',
  hintPointer: 'Station anklicken für die Belege',
  hintTouch: 'Station antippen für die Belege',
};

/** States whose value is a measurement, so screen readers also hear the state as a word. */
const MEASURED_STATES: StepState[] = ['verified', 'partial', 'deviation'];
const ARROW_STEPS: Partial<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

const hasNoPublicChain = (plan: DeliveryPlan) =>
  !plan.statusKey && plan.steps.every((step) => !isMeasured(step) && step.state === 'private');

@Component({
  selector: 'app-delivery-chain',
  templateUrl: './delivery-chain.html',
  styleUrl: './delivery-chain.scss',
  imports: [ChainPanel],
  host: {
    '(pointerover)': 'follow($event)',
    '(pointerleave)': 'hoveredSha.set(null)',
  },
})
export class DeliveryChain {
  private readonly status = inject(DeliveryStatus);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly tabs = viewChildren<ElementRef<HTMLElement>>('tab');

  readonly slug = input.required<string>();
  // Back to the first station when the router reuses the page for another project.
  readonly selected = linkedSignal({ source: this.slug, computation: () => 0 });

  protected readonly texts = chainTexts;
  protected readonly deliveryTexts = deliveryTexts;
  protected readonly notice = this.status.notice;
  /** False in the prerendered page: there every station shows its field, one below the other. */
  protected readonly enhanced = signal(false);
  protected readonly hoveredSha = signal<string | null>(null);
  protected readonly view = computed<ChainView>(() => {
    const plan = this.plan();
    const key = plan.statusKey;
    return buildChainView(plan, key ? this.status.snapshot(key, this.destroyRef)() : null);
  });
  protected readonly isPrivate = computed(() => hasNoPublicChain(this.plan()));

  private readonly plan = computed(() => deliveryPlans[this.slug()]);

  constructor() {
    // Browser only and after hydration, so the prerendered list is what hydration finds.
    afterNextRender(() => this.enhanced.set(true));
  }

  // A click before the list has become tabs is no choice of the reader.
  protected clicked(index: number): void {
    if (this.enhanced()) this.selected.set(index);
  }

  protected choose(event: KeyboardEvent, index: number): void {
    const next = this.keyTarget(event.key, index);
    if (!this.enhanced() || next === null) return;
    event.preventDefault();
    this.selected.set(next);
    // Render the new field before the focus moves: a Tab before the next scheduled render
    // would reach the old field, which then hides and drops the focus to the body.
    this.changeDetector.detectChanges();
    this.tabs()[next]?.nativeElement.focus();
  }

  protected follow(event: Event): void {
    const target = event.target instanceof Element ? event.target.closest('[data-sha]') : null;
    this.hoveredSha.set(target?.getAttribute('data-sha') ?? null);
  }

  protected tabId = (index: number) => `chain-tab-${index}`;
  protected panelId = (index: number) => `chain-panel-${index}`;
  /** A measured state as a word too, unless the value already is that word ("teilweise verifiziert"). */
  protected spoken = ({ state, value }: ChainStation) =>
    MEASURED_STATES.includes(state) &&
    value.toLowerCase() !== deliveryTexts.stateLabels[state].toLowerCase();

  /** Arrows move and wrap around, Home and End jump to the ends (WAI-ARIA APG tabs). */
  private keyTarget(key: string, index: number): number | null {
    const count = this.view().stations.length;
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    const step = ARROW_STEPS[key];
    return step === undefined ? null : (index + step + count) % count;
  }
}
