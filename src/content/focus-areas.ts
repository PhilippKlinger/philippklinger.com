// Skills of the start page.
// Titles in English like the final CV (Grill 2026-11-04), text in German.
import type { ToolName } from './tool-icons';

export interface FocusArea {
  title: string;
  description: string;
  tools: ToolName[];
}

export const focusAreas: FocusArea[] = [
  {
    title: 'Development',
    description:
      'Full-Stack-Webanwendungen vom Frontend über die REST API bis zur Datenbank und eine Android-App mit React Native, mit automatisierten Tests und Accessibility.',
    tools: [
      'Angular',
      'TypeScript',
      'React / React Native',
      'Python',
      'Django REST Framework',
      'PostgreSQL',
    ],
  },
  {
    title: 'CI/CD & Security',
    description:
      'Pipelines, die Tests und Security-Checks vor jedem Merge erzwingen und nach dem Deployment Smoke-Tests ausführen.',
    tools: ['GitHub Actions', 'Docker / Compose', 'CodeQL', 'gitleaks', 'Trivy', 'Dependabot'],
  },
  {
    title: 'Operations',
    description:
      'Betrieb eigener Anwendungen auf einem Linux-Server, mit Reverse Proxy, Monitoring, Backups und Restore-Test.',
    tools: ['Linux', 'NGINX', 'Caddy', 'Sentry', 'Uptime Kuma', 'Backups'],
  },
];
