import { portfolioProject, projects } from './projects';
import { TOPIC_A, findForbiddenTerm } from './testing/forbidden-terms';

describe('projects', () => {
  it('lists the four projects of phase 1 in order', () => {
    expect(projects.map((project) => project.slug)).toEqual([
      'videoflix',
      'neuro-check-in',
      'vps-plattform',
      'buildorder',
    ]);
  });

  it.each(projects)('"$title" has a URL-safe slug and a summary', (project) => {
    expect(project.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(project.summary).toBeTruthy();
  });

  it('keeps private topics out of the project texts', async () => {
    for (const project of projects) {
      expect(await findForbiddenTerm(project.summary, [TOPIC_A])).toBe(false);
      expect(await findForbiddenTerm(project.description, [TOPIC_A])).toBe(false);
    }
  });

  it.each(projects)('"$title" has a meta description of 50 to 160 characters', (project) => {
    expect(project.description.length).toBeGreaterThanOrEqual(50);
    expect(project.description.length).toBeLessThanOrEqual(160);
  });

  it('keeps the site itself out of the list, with a valid description', () => {
    expect(projects).not.toContain(portfolioProject);
    expect(portfolioProject.slug).toBe('portfolio');
    expect(portfolioProject.description.length).toBeGreaterThanOrEqual(50);
    expect(portfolioProject.description.length).toBeLessThanOrEqual(160);
  });

  it('has no origin labels', () => {
    for (const project of [...projects, portfolioProject]) {
      expect(project).not.toHaveProperty('label');
    }
  });

  it('keeps the description of the site free of the old term', () => {
    expect(portfolioProject.description).not.toMatch(/nachweiskette/i);
    expect(portfolioProject.description).toContain('Software Delivery');
  });

  it('links Videoflix live first, then the code', () => {
    const videoflix = projects.find((project) => project.slug === 'videoflix');
    expect(videoflix?.links).toEqual([
      { label: 'Live ansehen', url: 'https://videoflix.philipp-klinger.com' },
      { label: 'Frontend auf GitHub', url: 'https://github.com/PhilippKlinger/videoflix-frontend' },
      { label: 'Backend auf GitHub', url: 'https://github.com/PhilippKlinger/videoflix-backend' },
    ]);
  });

  it('links Neuro Check-in to the store first, then the website', () => {
    const neuro = projects.find((project) => project.slug === 'neuro-check-in');
    expect(neuro?.links).toEqual([
      {
        label: 'Im Play Store ansehen',
        url: 'https://play.google.com/store/apps/details?id=com.philippklinger.neurocheckin',
      },
      { label: 'Website', url: 'https://neurocheckin.de' },
    ]);
  });

  it('links the VPS platform to the status page, then its repositories', () => {
    const platform = projects.find((project) => project.slug === 'vps-plattform');
    expect(platform?.title).toBe('VPS-Plattform');
    expect(platform?.links).toEqual([
      { label: 'Statusseite', url: 'https://status.philipp-klinger.com' },
      {
        label: 'Incident-Assistent auf GitHub',
        url: 'https://github.com/PhilippKlinger/vps-incident-assistant',
      },
      { label: 'Edge-Proxy auf GitHub', url: 'https://github.com/PhilippKlinger/vps-edge' },
      { label: 'Monitoring auf GitHub', url: 'https://github.com/PhilippKlinger/vps-monitoring' },
    ]);
  });

  it('backs the eval result with its report', () => {
    const platform = projects.find((project) => project.slug === 'vps-plattform');
    expect(platform?.summaryProof).toEqual({
      label: '22 von 23 Fällen',
      url: 'https://github.com/PhilippKlinger/vps-incident-assistant/blob/main/evals/reports/2026-11-12-sonnet-4-6.md',
    });
  });

  it.each(projects.filter((project) => project.summaryProof))(
    'the summary of "$title" names what its proof links',
    ({ summary, summaryProof }) => {
      expect(summary.split(summaryProof!.label)).toHaveLength(2);
    },
  );

  it('no longer shows Conduit or links its report (plan VPS platform, E8)', () => {
    expect(JSON.stringify(projects)).not.toMatch(/conduit/i);
  });

  // No version in the text: the release page and the measured CI stay current by themselves.
  it('links Buildorder to its repository and its release page', () => {
    const buildorder = projects.find((project) => project.slug === 'buildorder');
    expect(buildorder?.title).toBe('Buildorder');
    expect(buildorder?.links).toEqual([
      { label: 'Code auf GitHub', url: 'https://github.com/PhilippKlinger/buildorder' },
      { label: 'Releases', url: 'https://github.com/PhilippKlinger/buildorder/releases' },
    ]);
  });

  it('no longer names the private kit', () => {
    const buildorder = JSON.stringify(projects.find((project) => project.slug === 'buildorder'));
    expect(buildorder).not.toMatch(/Developer Workspace Kit|kit\.mjs|\/kit:init|v\d+\.\d+/);
  });

  it.each(projects)('every link of "$title" is https', (project) => {
    for (const link of project.links) {
      expect(link.url).toMatch(/^https:\/\//);
    }
  });

  // The card shows four chips; a fifth would be lost without a sign.
  it.each(projects)('"$title" has exactly four chips', (project) => {
    expect(project.chips).toHaveLength(4);
  });

  it.each<[string, string[]]>([
    ['videoflix', ['CI/CD', 'Security-Checks', 'SBOM', 'Monitoring']],
    ['neuro-check-in', ['Expo', 'GitHub Actions', 'SBOM', 'Sentry']],
    ['vps-plattform', ['GitHub Actions', 'Smoke-Tests', 'Trivy', 'FastAPI']],
    ['buildorder', ['Agentic Coding', 'GitHub Actions', 'CodeQL', 'Signed Releases']],
  ])('"%s" has the chips of the spec', (slug, chips) => {
    expect(projects.find((project) => project.slug === slug)?.chips).toEqual(chips);
  });

  it.each<[string, string]>([
    [
      'videoflix',
      'Full-Stack-Streaming-Plattform mit Angular, Django REST Framework und PostgreSQL. Ein Background Worker (Redis/RQ) wandelt hochgeladene Videos in HLS um, Zugriffe sind über JWT-Auth und Rollen geregelt.',
    ],
    [
      'neuro-check-in',
      'Eigene Android-App zur Selbstreflexion im Google Play Store, entwickelt mit React Native und TypeScript. Check-ins liegen offline in SQLite auf dem Gerät und lassen sich als PDF exportieren. Unit- und E2E-Tests (Maestro) decken die wichtigsten Abläufe ab.',
    ],
    [
      'vps-plattform',
      'Produktivbetrieb auf einem VPS mit Docker Compose, Caddy und Uptime Kuma. Compose-Dateien und Caddy-Konfiguration sind in Git versioniert. Fällt ein Dienst aus, öffnet ein Incident-Assistent ein GitHub-Issue und benennt per LLM (Amazon Bedrock) die wahrscheinlich auslösende Änderung. In den Evals lag er in 22 von 23 Fällen richtig.',
    ],
    [
      'buildorder',
      'Open-Source-Plugin für Claude Code, geschrieben in JavaScript (Node.js). Ein geführtes Setup legt Projektregeln für den KI-Agenten an, Hooks prüfen seine Commits, und neue Projekte starten direkt mit einer CI-Pipeline samt Tests und Security-Checks.',
    ],
  ])('"%s" has the text of the spec', (slug, summary) => {
    expect(projects.find((project) => project.slug === slug)?.summary).toBe(summary);
  });

  // Buildorder 1.0.0 is a full release, so no text may still call it a pre-release.
  it('describes Buildorder as published, not as a pre-release', () => {
    const buildorder = projects.find((project) => project.slug === 'buildorder');
    expect(buildorder?.description).toBe(
      'Open-Source-Plugin für Claude Code: Projektregeln für den KI-Agenten, Hooks gegen Secrets in Commits und eine CI-Pipeline für neue Projekte.',
    );
  });

  it('keeps chips off the site itself, it has no card', () => {
    expect(portfolioProject.chips).toEqual([]);
  });
});
