import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { profile } from '../../../content/profile';
import { Privacy } from './privacy';

describe('Privacy', () => {
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Privacy);
    await fixture.whenStable();
    page = fixture.nativeElement as HTMLElement;
  });

  // Protected spaces and the invisible word joiner of the texts, read as a visitor sees them.
  const plain = (text: string | null) => text?.replaceAll('\u00a0', ' ').replaceAll('\u2060', '');
  const headings = () => [...page.querySelectorAll('h2')].map((h) => plain(h.textContent)?.trim());

  it('covers controller, hosting, email contact and the rights of visitors', () => {
    expect(page.querySelector('h1')?.textContent).toContain('Datenschutz');
    expect(headings()).toEqual(
      expect.arrayContaining([
        'Verantwortlicher',
        'Hosting und Server-Logfiles',
        'Kontakt per E-Mail',
        'Ihre Rechte',
      ]),
    );
  });

  it('names the hoster and the legal basis of the server logs', () => {
    expect(page.textContent).toContain('ALL-INKL.COM');
    expect(plain(page.textContent)).toContain('Art. 6 Abs. 1 lit. f DSGVO');
  });

  it('names the controller with address and links the contact email', () => {
    expect(page.textContent).toContain('49504 Lotte');
    const mail = page.querySelector<HTMLAnchorElement>('a[href^="mailto:"]');
    expect(mail?.getAttribute('href')).toBe(`mailto:${profile.email}`);
  });

  it('tells that only the scroll position is kept in sessionStorage', () => {
    expect(headings()).toContain('Speicherung im Browser');
    expect(page.textContent).toContain('sessionStorage');
    expect(page.textContent).toContain('gelöscht, wenn Sie den Tab schließen');
    expect(plain(page.textContent)).toContain('§ 25 Abs. 2 Nr. 2 TDDDG');
    expect(page.textContent).not.toContain('localStorage');
  });

  it('shows the date of the current version', () => {
    expect(page.textContent).toMatch(/Stand: \w+ \d{4}/);
  });
  // S10 (13.11.): the legal pages lead back to the footer of the start page, where they are linked.
  it('links back to the footer of the start page', () => {
    const back = page.querySelector<HTMLAnchorElement>('a.back');
    expect(back?.getAttribute('href')).toBe('/#fusszeile');
    expect(back?.textContent).toBe('Zurück zur Startseite');
  });

  it('breaks no line inside a legal reference or "E-Mail"', () => {
    expect(page.textContent).not.toMatch(/(§|Art\.|Abs\.|lit\.|Nr\.) [\da-z]|E-Mail/);
  });
});
