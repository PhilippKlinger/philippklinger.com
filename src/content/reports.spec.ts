import { reportCard } from './reports';

// With the closing slash: the blog answers every other form with a 301.
const blog = 'https://philippklinger.github.io/my-dso-blog/docs/projects/';

describe('reportCard', () => {
  it('has the texts of the spec', () => {
    expect(reportCard.title).toBe('Security, Linux und Container');
    expect(reportCard.text).toBe(
      'Praxisprojekte aus meiner DevSecOps-Weiterbildung, dokumentiert in meinem Blog auf Englisch: vom gehärteten Linux-Server bis zu Angriffen auf eine absichtlich unsichere Web-App im eigenen Testlab. Jeder Bericht zeigt Aufgabe, Vorgehen, Ergebnis und Belege.',
    );
    expect(reportCard.chips).toEqual(['OWASP', 'SSH-Hardening', 'Docker Compose', 'Caddy']);
  });

  it('leads to all reports', () => {
    expect(reportCard.cta).toEqual({ label: 'Alle Projektberichte ansehen', url: blog });
  });
});
