export interface ProjectLink {
  label: string;
  url: string;
}

/** Decorative screenshot on the project page. */
export interface ProjectPreview {
  src: string;
  width: number;
  height: number;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  /** Links these words of the summary to their proof, on the project page only. */
  summaryProof?: ProjectLink;
  /** Meta description of the project page, 50 to 160 characters. */
  description: string;
  stack: string[];
  /** Short terms on the card, which shows exactly four. */
  chips: string[];
  links: ProjectLink[];
  preview?: ProjectPreview;
}

export const projectPageTexts = {
  back: 'Zurück zur Projektliste',
  askTitle: 'Fragen zu diesem Projekt?',
  askButton: 'Schreib mir',
  nextLabel: 'Nächstes Projekt:',
};

export const projects: Project[] = [
  {
    slug: 'videoflix',
    title: 'Videoflix',
    summary:
      'Full-Stack-Streaming-Plattform mit Angular, Django REST Framework und PostgreSQL. Ein Background Worker (Redis/RQ) wandelt hochgeladene Videos in HLS um, Zugriffe sind über JWT-Auth und Rollen geregelt.',
    description:
      'Full-Stack-Streaming-Plattform mit Angular, Django REST Framework und PostgreSQL: HLS-Konvertierung per Background Worker, CI/CD und Monitoring.',
    stack: ['Angular', 'Django', 'PostgreSQL', 'Redis', 'Docker', 'GitHub Actions'],
    chips: ['CI/CD', 'Security-Checks', 'SBOM', 'Monitoring'],
    links: [
      { label: 'Live ansehen', url: 'https://videoflix.philipp-klinger.com' },
      { label: 'Frontend auf GitHub', url: 'https://github.com/PhilippKlinger/videoflix-frontend' },
      { label: 'Backend auf GitHub', url: 'https://github.com/PhilippKlinger/videoflix-backend' },
    ],
    preview: { src: 'images/projects/videoflix-v2.webp', width: 704, height: 378 },
  },
  {
    slug: 'neuro-check-in',
    title: 'Neuro Check-in',
    summary:
      'Eigene Android-App zur Selbstreflexion im Google Play Store, entwickelt mit React Native und TypeScript. Check-ins liegen offline in SQLite auf dem Gerät und lassen sich als PDF exportieren. Unit- und E2E-Tests (Maestro) decken die wichtigsten Abläufe ab.',
    description:
      'Eigene Android-App zur Selbstreflexion im Google Play Store: React Native und TypeScript, Check-ins offline in SQLite, Unit-Tests und E2E-Tests mit Maestro.',
    stack: ['React Native', 'Expo', 'TypeScript', 'SQLite', 'Sentry'],
    chips: ['Expo', 'GitHub Actions', 'SBOM', 'Sentry'],
    links: [
      {
        label: 'Im Play Store ansehen',
        url: 'https://play.google.com/store/apps/details?id=com.philippklinger.neurocheckin',
      },
      { label: 'Website', url: 'https://neurocheckin.de' },
    ],
    preview: { src: 'images/projects/neuro-check-in-v2.webp', width: 704, height: 385 },
  },
  {
    slug: 'vps-plattform',
    title: 'VPS-Plattform',
    summary:
      'Produktivbetrieb auf einem VPS mit Docker Compose, Caddy und Uptime Kuma. Compose-Dateien und Caddy-Konfiguration sind in Git versioniert. Fällt ein Dienst aus, öffnet ein Incident-Assistent ein GitHub-Issue und benennt per LLM (Amazon Bedrock) die wahrscheinlich auslösende Änderung. In den Evals lag er in 22 von 23 Fällen richtig.',
    summaryProof: {
      label: '22 von 23 Fällen',
      url: 'https://github.com/PhilippKlinger/vps-incident-assistant/blob/main/evals/reports/2026-11-12-sonnet-4-6.md',
    },
    description:
      'Produktivbetrieb auf einem VPS: Caddy, Uptime Kuma und ein LLM-gestützter Incident-Assistent mit Amazon Bedrock, dazu Smoke-Tests und Trivy-Scans in der CI.',
    stack: [
      'Docker Compose',
      'Caddy',
      'Uptime Kuma',
      'GitHub Actions',
      'Trivy',
      'FastAPI',
      'Amazon Bedrock',
    ],
    chips: ['GitHub Actions', 'Smoke-Tests', 'Trivy', 'FastAPI'],
    links: [
      { label: 'Statusseite', url: 'https://status.philipp-klinger.com' },
      {
        label: 'Incident-Assistent auf GitHub',
        url: 'https://github.com/PhilippKlinger/vps-incident-assistant',
      },
      { label: 'Edge-Proxy auf GitHub', url: 'https://github.com/PhilippKlinger/vps-edge' },
      { label: 'Monitoring auf GitHub', url: 'https://github.com/PhilippKlinger/vps-monitoring' },
    ],
    preview: { src: 'images/projects/vps-plattform-v2.webp', width: 704, height: 380 },
  },
  {
    slug: 'buildorder',
    title: 'Buildorder',
    // No version in the text, the release page and the measured CI stay current (kit2).
    summary:
      'Open-Source-Plugin für Claude Code, geschrieben in JavaScript (Node.js). Ein geführtes Setup legt Projektregeln für den KI-Agenten an, Hooks prüfen seine Commits, und neue Projekte starten direkt mit einer CI-Pipeline samt Tests und Security-Checks.',
    description:
      'Open-Source-Plugin für Claude Code: Projektregeln für den KI-Agenten, Hooks gegen Secrets in Commits und eine CI-Pipeline für neue Projekte.',
    stack: ['Node.js', 'Claude Code', 'GitHub Actions'],
    chips: ['Agentic Coding', 'GitHub Actions', 'CodeQL', 'Signed Releases'],
    links: [
      { label: 'Code auf GitHub', url: 'https://github.com/PhilippKlinger/buildorder' },
      { label: 'Releases', url: 'https://github.com/PhilippKlinger/buildorder/releases' },
    ],
    preview: { src: 'images/projects/buildorder-v2.webp', width: 704, height: 380 },
  },
];

/**
 * The site itself, with its own software delivery (Grill 2026-11-04, option A). Not a card of
 * the list: that stays the four projects of the CV. The footer links here.
 */
export const portfolioProject: Project = {
  slug: 'portfolio',
  title: 'Diese Website',
  summary:
    'Statisch vorgerenderte Angular-Seite. Jeder Pull Request läuft durch Unit- und E2E-Tests, Lighthouse, CodeQL und gitleaks, jeder Merge geht automatisch auf die Preview. Production bekommt nach manueller Freigabe exakt denselben Build mit signierter Build Provenance.',
  description:
    'Wie philipp-klinger.com gebaut ist: Angular-Prerendering, CI/CD mit Tests und Security-Checks, signierte Build Provenance und nachprüfbare Software Delivery.',
  stack: ['Angular', 'TypeScript', 'SCSS', 'Playwright', 'GitHub Actions'],
  chips: [],
  links: [
    { label: 'Code auf GitHub', url: 'https://github.com/PhilippKlinger/philippklinger.com' },
  ],
};
