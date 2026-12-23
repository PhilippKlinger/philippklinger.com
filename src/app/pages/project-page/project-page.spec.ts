import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { deliveryPlans } from '../../../content/delivery-plans';
import { projectPageContent, ProjectPageContent } from '../../../content/project-pages';
import { profile } from '../../../content/profile';
import { portfolioProject, Project, projects } from '../../../content/projects';
import { deliveryTexts } from '../../../content/software-delivery';
import { PROJECT_PAGE_CONTENT, ProjectPage } from './project-page';

const bySlug = (slug: string) => projects.find((project) => project.slug === slug)!;
const texts = (nodes: Iterable<Element>) => [...nodes].map((node) => node.textContent?.trim());

// Own sample data: the real texts arrive separately and must not decide these tests.
const sampleContent: ProjectPageContent = {
  architecture: 'Beispiel-Architektur in einem Satz.',
  parts: ['Frontend', 'API'],
  decision: 'Entscheidung A. Trade-off: Preis A.',
  failure: 'Fehler und Fix.',
};

async function renderPage(project: Project, content: ProjectPageContent | null = null) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: PROJECT_PAGE_CONTENT,
        useValue: content ? { [project.slug]: content } : {},
      },
    ],
  });
  const fixture = TestBed.createComponent(ProjectPage);
  fixture.componentRef.setInput('project', project);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ProjectPage', () => {
  it.each(projects)('shows title and summary of "$title"', async (project) => {
    const page = await renderPage(project);
    expect(page.querySelector('h1')?.textContent).toContain(project.title);
    expect(page.querySelector('.summary')?.textContent).toContain(project.summary);
  });

  it('links the claim in the summary to its proof, in a new tab', async () => {
    const project = bySlug('vps-plattform');
    const summary = (await renderPage(project)).querySelector('.summary');
    const link = summary?.querySelector('a');
    expect(link?.textContent).toBe('22 von 23 Fällen');
    expect(link?.getAttribute('href')).toBe(project.summaryProof?.url);
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(summary?.textContent?.trim()).toBe(project.summary);
  });

  it('links nothing in a summary without a proof', async () => {
    const summary = (await renderPage(bySlug('videoflix'))).querySelector('.summary');
    expect(summary?.querySelector('a')).toBeNull();
    expect(summary?.textContent?.trim()).toBe(bySlug('videoflix').summary);
  });

  it.each(projects)('shows exactly one h1 on "$title"', async (project) => {
    expect((await renderPage(project)).querySelectorAll('h1')).toHaveLength(1);
  });

  it.each([...projects, portfolioProject])(
    'leaves the state of "$title" to the delivery chain',
    async (project) => {
      expect((await renderPage(project)).querySelector('app-state-badge')).toBeNull();
    },
  );

  // Arrows belong to no text, button or link of the page.
  it.each([...projects, portfolioProject])('shows no arrow on "$title"', async (project) => {
    const page = await renderPage(project, sampleContent);
    expect(page.textContent).not.toMatch(/[←→↗›]/);
  });

  // "Neuro Check-in" must never end a line with "Check-".
  it('breaks the title between its words only', async () => {
    const h1 = (await renderPage(bySlug('neuro-check-in'))).querySelector('h1')!;
    expect(texts(h1.querySelectorAll('.word'))).toEqual(['Neuro', 'Check-in']);
    expect(h1.textContent?.trim()).toBe('Neuro Check-in');
  });

  it.each(projects)('renders no tech line on "$title"', async (project) => {
    expect((await renderPage(project)).querySelector('.tech')).toBeNull();
  });

  it.each(projects)(
    'has the links of "$title", the first one as the filled button',
    async (project) => {
      const links = [...(await renderPage(project)).querySelectorAll('.links a')];
      expect(links.map((link) => link.getAttribute('href'))).toEqual(
        project.links.map((link) => link.url),
      );
      expect(texts(links)).toEqual(project.links.map((link) => link.label));
      expect(links.map((link) => link.classList.contains('button-primary'))).toEqual(
        project.links.map((_link, index) => index === 0),
      );
    },
  );

  it('shows no empty link block for a project without links', async () => {
    const page = await renderPage({ ...bySlug('buildorder'), links: [] });
    expect(page.querySelector('.links')).toBeNull();
    expect(texts(page.querySelectorAll('h2'))).not.toContain('Links');
  });

  it.each(projects)('shows the software delivery chain of "$title"', async (project) => {
    const page = await renderPage(project);
    expect(texts(page.querySelectorAll('app-delivery-chain .tab .name'))).toEqual(
      deliveryPlans[project.slug].steps.map((step) => step.name),
    );
  });

  it('shows neither label, proof nor stack any more', async () => {
    const project = bySlug('videoflix');
    const page = await renderPage(project);
    expect(page.querySelector('.label')).toBeNull();
    expect(page.querySelector('.proof')).toBeNull();
    expect(page.querySelector('.stack')).toBeNull();
    expect(page.textContent).not.toMatch(/Weiterbildung|Eigenes (Produkt|Projekt)/);
  });

  it('shows "Wie es gebaut ist" only with content', async () => {
    const without = await renderPage(bySlug('vps-plattform'));
    expect(without.textContent).not.toContain(deliveryTexts.howBuilt);
    expect(without.querySelector('.how-built')).toBeNull();
    TestBed.resetTestingModule();
    const page = await renderPage(bySlug('vps-plattform'), sampleContent);
    expect(texts(page.querySelectorAll('h2'))).toEqual([
      deliveryTexts.title,
      deliveryTexts.howBuilt,
    ]);
  });

  it('takes the content of the real file by default', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    expect(TestBed.inject(PROJECT_PAGE_CONTENT)).toBe(projectPageContent);
  });

  it('shows architecture, decision and failure as rows, one text each', async () => {
    const page = await renderPage(bySlug('vps-plattform'), sampleContent);
    const rows = [...page.querySelectorAll('.how-built .row')];
    expect(rows.map((row) => texts([row.querySelector('h3')!, row.querySelector('p')!]))).toEqual([
      [deliveryTexts.architecture, sampleContent.architecture],
      [deliveryTexts.decision, sampleContent.decision],
      [deliveryTexts.failure, sampleContent.failure],
    ]);
  });

  it('keeps the dot between two parts at the end of the line', async () => {
    const page = await renderPage(bySlug('vps-plattform'), sampleContent);
    expect(page.querySelector('.how-built .parts')?.textContent).toBe('Frontend\u00a0· API');
  });

  it('shows the portfolio page without the content blocks', async () => {
    const page = await renderPage(portfolioProject);
    expect(page.querySelector('.how-built')).toBeNull();
    expect(page.querySelectorAll('app-delivery-chain .tab')).toHaveLength(5);
  });

  it('shows the preview with its size when there is one', async () => {
    const project = bySlug('videoflix');
    const image = (await renderPage(project)).querySelector('.media img');
    expect(image?.getAttribute('src')).toBe(project.preview?.src);
    expect(image?.getAttribute('width')).toBe(String(project.preview?.width));
    expect(image?.getAttribute('height')).toBe(String(project.preview?.height));
    expect(image?.getAttribute('alt')).toBe('');
  });

  it('shows no frame without a preview', async () => {
    const page = await renderPage({ ...bySlug('vps-plattform'), preview: undefined });
    expect(page.querySelector('img, .media')).toBeNull();
    expect(page.querySelector('.with-image')).toBeNull();
  });

  it('leads back to the project list', async () => {
    const back = (await renderPage(bySlug('vps-plattform'))).querySelector('a.back');
    expect(back?.getAttribute('href')).toBe('/#projekte');
    expect(back?.textContent?.trim()).toBe('Zurück zur Projektliste');
  });

  it('asks for questions with a mailto link and the project as subject', async () => {
    const project = bySlug('neuro-check-in');
    const page = await renderPage(project);
    expect(page.querySelector('.ask')?.textContent?.trim()).toBe(
      'Fragen zu diesem Projekt? Schreib mir',
    );
    const mail = page.querySelector('.ask a');
    expect(mail?.getAttribute('href')).toBe(
      `mailto:${profile.email}?subject=${encodeURIComponent(project.title)}`,
    );
    expect(mail?.getAttribute('target')).toBeNull();
  });

  it('encodes special characters of the title in the subject', async () => {
    const page = await renderPage({ ...bySlug('videoflix'), title: 'A & B?' });
    expect(page.querySelector('.ask a')?.getAttribute('href')).toContain('?subject=A%20%26%20B%3F');
  });

  it.each([
    ['videoflix', 'neuro-check-in'],
    ['neuro-check-in', 'vps-plattform'],
    ['vps-plattform', 'buildorder'],
    ['buildorder', 'videoflix'],
    [portfolioProject.slug, 'videoflix'],
  ])('leads from "%s" to "%s" at the end', async (slug, next) => {
    const project = [...projects, portfolioProject].find((entry) => entry.slug === slug)!;
    const link = (await renderPage(project)).querySelector('a.next');
    expect(link?.getAttribute('href')).toBe(`/projekte/${next}/`);
    expect(link?.textContent).toBe(bySlug(next).title);
    expect(link?.parentElement?.textContent).toContain('Nächstes Projekt: ');
  });

  it('updates the next project when the same component gets another project', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: PROJECT_PAGE_CONTENT, useValue: {} }],
    });
    const fixture = TestBed.createComponent(ProjectPage);
    fixture.componentRef.setInput('project', bySlug('videoflix'));
    await fixture.whenStable();
    fixture.componentRef.setInput('project', bySlug('neuro-check-in'));
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('a.next')?.getAttribute('href')).toBe('/projekte/vps-plattform/');
    expect(page.querySelector('.ask a')?.getAttribute('href')).toContain(
      'subject=Neuro%20Check-in',
    );
  });
});
