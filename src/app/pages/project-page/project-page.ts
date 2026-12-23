import { Component, computed, inject, InjectionToken, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { projectPageContent } from '../../../content/project-pages';
import { profile } from '../../../content/profile';
import { Project, projectPageTexts, projects } from '../../../content/projects';
import { deliveryTexts } from '../../../content/software-delivery';
import { DeliveryChain } from './delivery-chain/delivery-chain';
import { ExternalLink } from '../../external-link';

/** A token, not an input: the router would bind a query parameter of that name to an input. */
export const PROJECT_PAGE_CONTENT = new InjectionToken('content of the project pages', {
  factory: () => projectPageContent,
});

@Component({
  selector: 'app-project-page',
  imports: [ExternalLink, DeliveryChain, RouterLink],
  templateUrl: './project-page.html',
  styleUrl: './project-page.scss',
})
export class ProjectPage {
  private readonly content = inject(PROJECT_PAGE_CONTENT);

  readonly project = input.required<Project>();

  protected readonly texts = projectPageTexts;
  protected readonly deliveryTexts = deliveryTexts;
  /** The title breaks between its words only, never inside "Check-in". */
  protected readonly titleWords = computed(() => this.project().title.split(' '));
  /** The summary around the words that link to their proof; without a proof all of it is before. */
  protected readonly summary = computed(() => {
    const { summary, summaryProof } = this.project();
    const [before, after = ''] = summaryProof ? summary.split(summaryProof.label) : [summary];
    return { before, after };
  });
  protected readonly built = computed(() => this.content[this.project().slug]);
  /** The dot stays with the part before it, so no line starts with one. */
  protected readonly parts = computed(() => this.built()?.parts.join('\u00a0· '));
  protected readonly mailto = computed(
    () => `mailto:${profile.email}?subject=${encodeURIComponent(this.project().title)}`,
  );
  /** Order of the project list, then around; the portfolio page is not in it and leads to the first. */
  protected readonly nextProject = computed(() => {
    const index = projects.findIndex((entry) => entry.slug === this.project().slug);
    return projects[(index + 1) % projects.length];
  });
}
