import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { pages } from './support/site';

// Responsive pass over cards, project rows, steps and footer (spec 11, 16.1, AK15). Runs in every
// project, each with the widths around it: common phones from 320 px, the narrowest width a page
// has to reflow to (WCAG 1.4.10), tablets, laptops and large monitors.
const fixtureText = readFileSync('e2e/fixtures/status.json', 'utf8');
const projectPages = pages.filter((path) => path.startsWith('/projekte/'));
const widthsAround: Record<number, number[]> = {
  390: [320, 360, 390, 412, 430, 600, 767],
  768: [768, 844, 959, 960, 1024, 1099],
  1440: [1100, 1280, 1366, 1440],
  1920: [1920, 2560],
};
const boxes = '.card, .row, .panel, .block, footer .footer';

/** Real snapshot with a fresh time, so every step shows its longest real label. */
async function serveStatus(page: Page): Promise<void> {
  const document = JSON.parse(fixtureText) as { generatedAt: string };
  document.generatedAt = new Date().toISOString();
  await page.route('**/status.json', (route) => route.fulfill({ json: document }));
}

async function open(page: Page, path: string): Promise<void> {
  await serveStatus(page);
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  // After hydration the chain shows one field, so its links stay where they were measured.
  await page.waitForFunction(() => !document.querySelector('app-delivery-chain .tab:not([role])'));
}

async function atEachWidth(page: Page, check: (width: number) => Promise<void>): Promise<void> {
  const { width: own, height } = page.viewportSize()!;
  for (const width of widthsAround[own]) {
    await page.setViewportSize({ width, height });
    await check(width);
  }
}

/** Elements that leave the content box of their nearest card, row or panel, or clip their text. */
function outsideTheirBox(page: Page, selector: string): Promise<string[]> {
  return page.evaluate((boxSelector) => {
    const name = (el: Element) =>
      `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${(el.textContent ?? '').trim().slice(0, 30)}"`;
    const offenders: string[] = [];
    for (const el of document.querySelectorAll(`:is(${boxSelector}) *`)) {
      const box = el.parentElement!.closest(boxSelector)!;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const frame = box.getBoundingClientRect();
      const style = getComputedStyle(box);
      // Clipped on purpose: the tech line ends in an ellipsis, the CTA text is for screen readers.
      const { textOverflow, clipPath } = getComputedStyle(el);
      const intended = textOverflow === 'ellipsis' || clipPath !== 'none';
      const right =
        frame.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
      const left = frame.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
      const clips = !intended && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1;
      if (rect.right > right + 1 || rect.left < left - 1 || clips) offenders.push(name(el));
    }
    return offenders;
  }, selector);
}

test.describe('Responsive', () => {
  for (const path of ['/', ...projectPages]) {
    test(`[AK15] kein horizontaler Überlauf bei langen Bezeichnungen: ${path}`, async ({
      page,
    }) => {
      await open(page, path);
      await atEachWidth(page, async (width) => {
        const offenders = await outsideTheirBox(page, boxes);
        expect(offenders, `bei ${width} px`).toEqual([]);
        const scrolls = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(scrolls, `bei ${width} px breiter als der Viewport`).toBe(false);
      });
    });

    test(`[AK15] alle Links in Zeilen und Schritten ab 44 px: ${path}`, async ({ page }) => {
      await open(page, path);
      const links = page.locator(
        '#projekte a.row, app-delivery-chain .panel:not([hidden]) a, .project .back, .project .links a',
      );
      expect(await links.count()).toBeGreaterThan(0);
      await atEachWidth(page, async (width) => {
        for (const link of await links.all()) {
          const box = (await link.boundingBox())!;
          const label = `${await link.innerText()} bei ${width} px`;
          expect(box.height, label).toBeGreaterThanOrEqual(44);
          expect(box.width, label).toBeGreaterThanOrEqual(44);
        }
      });
    });
  }

  // Only the project pages show steps; the start page shows one status per row.
  for (const path of projectPages) {
    test(`[AK15] Schrittzustand bleibt in einer Zeile oder bricht sauber um: ${path}`, async ({
      page,
    }) => {
      await open(page, path);
      // On a project page the value of a station carries its state, the kit has one private line.
      const states = page.locator('.tab .value, app-delivery-chain .private');
      expect(await states.count()).toBeGreaterThan(0);
      await atEachWidth(page, async (width) => {
        const offenders = await outsideTheirBox(page, '.tab');
        const stateOffenders = offenders.filter((entry) => /\.value\b|^svg/.test(entry));
        expect(stateOffenders, `bei ${width} px`).toEqual([]);
      });
    });
  }

  test('[Design] Name in einer Zeile, Projekttitel brechen nicht um', async ({ page }) => {
    await open(page, '/');
    await atEachWidth(page, async (width) => {
      const broken = await page.locator('.hero .name, #projekte h3').evaluateAll((titles) =>
        titles
          .filter((title) => {
            const { lineHeight } = getComputedStyle(title);
            return title.getBoundingClientRect().height > parseFloat(lineHeight) * 1.5;
          })
          .map((title) => title.textContent),
      );
      expect(broken, `bei ${width} px`).toEqual([]);
    });
  });

  test('[Design] der Hero passt samt allen Stationen auf den ersten Bildschirm', async ({
    page,
  }) => {
    const sizes: Record<number, [number, number][]> = {
      390: [
        [360, 800],
        [390, 844],
        [412, 915],
        [430, 932],
      ],
      768: [
        [768, 1024],
        [820, 1180],
      ],
      1440: [
        [1280, 720],
        [1440, 900],
      ],
      1920: [
        [1920, 1080],
        [2560, 1440],
      ],
    };
    await open(page, '/');
    for (const [width, height] of sizes[page.viewportSize()!.width]) {
      await page.setViewportSize({ width, height });
      const last = (await page.locator('.hero .station').last().boundingBox())!;
      expect(last.y + last.height, `${width} × ${height}`).toBeLessThanOrEqual(height);
    }
  });

  test('[Design] ein großer Monitor zeigt die Seite größer, nicht kleiner in der Mitte', async ({
    page,
  }) => {
    test.skip(page.viewportSize()!.width !== 1920, 'die Größen stellt der Test selbst ein');
    await open(page, '/');
    const share = async (width: number, height: number) => {
      await page.setViewportSize({ width, height });
      return (await page.locator('.hero .stations').boundingBox())!.width / width;
    };
    const usual = await share(1920, 1080);
    expect(Math.abs((await share(2560, 1440)) - usual)).toBeLessThan(0.06);
  });

  test('[AK15] Footer-Zeile bleibt lesbar', async ({ page }) => {
    await open(page, '/');
    const line = page.locator('footer .built');
    await atEachWidth(page, async (width) => {
      expect(await outsideTheirBox(page, 'footer .footer'), `bei ${width} px`).toEqual([]);
      const size = await line.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(size, 'no smaller than 14 px').toBeGreaterThanOrEqual(14);
      for (const link of await line.locator('a').all()) {
        const box = (await link.boundingBox())!;
        expect(box.height, `${await link.innerText()} bei ${width} px`).toBeGreaterThanOrEqual(44);
      }
    });
  });

  test('[Spec 11] Header-Logo ist ein Touch-Ziel ab 44 px', async ({ page }) => {
    await open(page, '/');
    const logo = page.locator('header .logo');
    await atEachWidth(page, async (width) => {
      const box = (await logo.boundingBox())!;
      expect(box.height, `Logo bei ${width} px`).toBeGreaterThanOrEqual(44);
      expect(box.width, `Logo bei ${width} px`).toBeGreaterThanOrEqual(44);
    });
  });

  test('[Spec 11] Footer-Links sind Touch-Ziele ab 44 px, © bricht nicht um', async ({ page }) => {
    await open(page, '/');
    const copyright = page.locator('footer .copyright');
    await atEachWidth(page, async (width) => {
      for (const link of await page.locator('footer a').all()) {
        const box = (await link.boundingBox())!;
        const label = `${await link.innerText()} bei ${width} px`;
        expect(box.height, label).toBeGreaterThanOrEqual(44);
        expect(box.width, label).toBeGreaterThanOrEqual(44);
      }
      const lines = await copyright.evaluate((el) => {
        const { height } = el.getBoundingClientRect();
        return Math.round(height / parseFloat(getComputedStyle(el).lineHeight));
      });
      expect(lines, `© in einer Zeile bei ${width} px`).toBe(1);
    });
  });
});
