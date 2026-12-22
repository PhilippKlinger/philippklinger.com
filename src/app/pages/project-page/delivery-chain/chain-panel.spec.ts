import { TestBed } from '@angular/core/testing';
import { ChainStation } from '../../../../content/delivery-chain';
import { ChainPanel } from './chain-panel';

const command = 'gh attestation verify \\\n  oci://ghcr.io/philippklinger/example@sha256:346d0a9';
const texts = (nodes: Iterable<Element>) => [...nodes].map((node) => node.textContent?.trim());

function station(fields: Partial<ChainStation> = {}): ChainStation {
  return {
    name: 'Tests & Security-Checks',
    state: 'verified',
    value: '1 von 1 grün',
    sentence: 'Jeder Commit läuft durch die Pipeline.',
    table: {
      head: ['Repo', 'CI', 'Commit'],
      rows: [
        [
          { text: 'Backend' },
          { text: '06.11.', ok: true, url: 'https://github.com/run' },
          { text: '82dcf43', sha: '82dcf43' },
        ],
      ],
    },
    verify: null,
    ...fields,
  };
}

function render(
  shown: ChainStation,
  hoveredSha: string | null = null,
  enhanced = false,
): HTMLElement {
  const fixture = TestBed.createComponent(ChainPanel);
  fixture.componentRef.setInput('station', shown);
  fixture.componentRef.setInput('enhanced', enhanced);
  fixture.componentRef.setInput('hoveredSha', hoveredSha);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('ChainPanel', () => {
  it('starts with the sentence of the station', () => {
    const panel = render(station(), null, true);
    expect(panel.firstElementChild?.textContent?.trim()).toBe(
      'Jeder Commit läuft durch die Pipeline.',
    );
  });

  it('names the station in a heading without tabs, so the field stays assignable', () => {
    const panel = render(station(), null, false);
    const heading = panel.querySelector('h3');
    expect(heading?.textContent?.trim()).toBe('Tests & Security-Checks');
    expect(panel.firstElementChild).toBe(heading);
  });

  it('shows no heading once the tabs carry the name', () => {
    expect(render(station(), null, true).querySelector('h3')).toBeNull();
  });

  it('shows no arrow at its links and at the command', () => {
    const panel = render(station({ verify: command }));
    expect(panel.querySelector('td a')?.textContent).toBe('06.11.');
    expect(panel.querySelector('summary')?.textContent).toBe('Signatur selbst prüfen');
  });

  it('[D7] shows the table with its heads, a label per stacked value and the links in their row', () => {
    const panel = render(station());

    expect(texts(panel.querySelectorAll('th'))).toEqual(['Repo', 'CI', 'Commit']);
    const cells = [...panel.querySelectorAll('tbody tr:first-child td')];
    expect(cells.map((cell) => cell.getAttribute('data-label'))).toEqual([null, 'CI', 'Commit']);
    expect(cells[1].querySelector('a')?.getAttribute('href')).toBe('https://github.com/run');
    expect(cells[1].querySelector('[role="img"]')?.getAttribute('aria-label')).toBe('erfolgreich');
    expect(cells[2].querySelector('[data-sha]')?.getAttribute('data-sha')).toBe('82dcf43');
  });

  it('[D6] marks the commit under the pointer', () => {
    expect(render(station()).querySelector('[data-match]')).toBeNull();
    TestBed.resetTestingModule();
    expect(render(station(), '82dcf43').querySelector('[data-sha][data-match]')).not.toBeNull();
  });

  it('offers the verify command only when the station has one', () => {
    expect(render(station()).querySelector('details')).toBeNull();
    TestBed.resetTestingModule();
    const verify = render(station({ verify: command })).querySelector('details.verify');

    expect(verify?.querySelector('summary')?.textContent).toContain('Signatur selbst prüfen');
    expect(verify?.querySelector('pre')?.textContent).toBe(command);
  });
});
