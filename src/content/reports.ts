// Row of the reports on the start page: leads to the blog (spec 16.1).
import type { ProjectPreview } from './projects';
import type { DeliveryLink } from './software-delivery';

export const reportCard: {
  title: string;
  text: string;
  /** Shown as the status line, without a count that could go stale. */
  status: string;
  chips: string[];
  cta: DeliveryLink;
  preview: ProjectPreview;
} = {
  title: 'Security, Linux und Container',
  text: 'Praxisprojekte aus meiner DevSecOps-Weiterbildung, dokumentiert in meinem Blog auf Englisch: vom gehärteten Linux-Server bis zu Angriffen auf eine absichtlich unsichere Web-App im eigenen Testlab. Jeder Bericht zeigt Aufgabe, Vorgehen, Ergebnis und Belege.',
  status: 'Blog',
  chips: ['OWASP', 'SSH-Hardening', 'Docker Compose', 'Caddy'],
  // Ends with a slash: the blog redirects any other form with a 301.
  cta: {
    label: 'Alle Projektberichte ansehen',
    url: 'https://philippklinger.github.io/my-dso-blog/docs/projects/',
  },
  // Start page of the blog (screenshot by Philipp, 13.11.).
  preview: { src: 'images/projects/blog.webp', width: 704, height: 380 },
};
