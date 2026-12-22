import { expect, test, type Page } from '@playwright/test';
import { projects } from '../src/content/projects';

// Project pages /projekte/<slug>/ (spec 7). The site-wide checks in
// site, layout, seo and a11y cover them through the prerender manifest.

// Breakpoint card of src/styles/_breakpoints.scss: image and rows side by side from here.
const isBeside = (page: Page) => (page.viewportSize()?.width ?? 0) >= 960;

/** Architecture, decision and failure below each other, from the breakpoint on in two columns. */
async function expectThreeRows(page: Page) {
  const rows = page.locator('main .how-built .row');
  await expect(rows.locator('h3')).toHaveText(['Architektur', 'Entscheidung', 'Fehler & Fix']);
  let bottom = 0;
  for (const row of await rows.all()) {
    const box = (await row.boundingBox())!;
    const name = (await row.locator('h3').boundingBox())!;
    const text = (await row.locator('p').first().boundingBox())!;
    // One pixel for rounding, the rows share an edge.
    expect(box.y).toBeGreaterThanOrEqual(bottom - 1);
    bottom = box.y + box.height;
    if (isBeside(page)) expect(text.x).toBeGreaterThanOrEqual(name.x + name.width);
    else expect(text.y).toBeGreaterThanOrEqual(name.y + name.height);
  }
}

for (const project of projects) {
  test.describe(`Projektseite ${project.slug}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/projekte/${project.slug}/`);
    });

    test('[D1] [D9] Kopf, Software Delivery und drei Zeilen in dieser Reihenfolge', async ({
      page,
    }) => {
      const main = page.locator('main');
      await expect(main.locator(':is(h1, h2)')).toHaveText([
        project.title,
        'Software Delivery',
        'Wie es gebaut ist',
      ]);
      await expect(main.locator('.summary')).toHaveText(project.summary);
      await expect(main.locator('.media')).toBeVisible();
      const links = main.locator('.links a');
      await expect(links).toHaveCount(project.links.length);
      for (const [index, link] of project.links.entries()) {
        await expect(links.nth(index)).toHaveAccessibleName(link.label);
        await expect(links.nth(index)).toHaveAttribute('href', link.url);
      }
      // One filled button, the other links are text.
      await expect(main.locator('.button-primary')).toHaveText([project.links[0].label]);
      await expectThreeRows(page);
    });

    test('keine Pfeile in Texten, Knöpfen und Links', async ({ page }) => {
      expect(await page.locator('main').innerText()).not.toMatch(/[←→↗›]/);
    });

    const preview = project.preview;
    if (preview) {
      test('[Spec 7] Vorschaubild ist geladen und hat die angegebenen Maße', async ({ page }) => {
        const image = page.locator('main img');
        await expect(image).toBeVisible();
        await expect
          .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
          .toBe(preview.width);
        expect(await image.evaluate((el: HTMLImageElement) => el.naturalHeight)).toBe(
          preview.height,
        );
      });
    }

    test('[Regel web-quality] Links und Rückweg sind Touch-Ziele ab 44 px', async ({ page }) => {
      for (const link of await page.locator('main a:visible').all()) {
        const box = (await link.boundingBox())!;
        expect(box.height, await link.innerText()).toBeGreaterThanOrEqual(44);
      }
    });

    test('[Spec 3.4] Rückweg führt zur Projektliste', async ({ page }) => {
      await page.locator('main a.back').click();
      await expect(page).toHaveURL(/\/#projekte$/);
      await expect(page.locator('#projekte h2')).toBeInViewport();
    });

    test('[h3] Nächstes Projekt führt zur nächsten Seite, ganz oben', async ({ page }) => {
      const index = projects.indexOf(project);
      const next = projects[(index + 1) % projects.length];
      await page.locator('main a.next').click();
      await expect(page).toHaveURL(new RegExp(`/projekte/${next.slug}/?$`));
      await expect(page.locator('main h1')).toHaveText(next.title);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    });

    test('[h3] Schreib mir ist ein mailto-Link mit Projektname als Betreff', async ({ page }) => {
      const mail = page.locator('main .ask a');
      await expect(mail).toHaveText('Schreib mir');
      await expect(mail).toHaveAttribute('href', /^mailto:.+\?subject=/);
      expect(decodeURIComponent((await mail.getAttribute('href'))!)).toContain(
        `subject=${project.title}`,
      );
    });

    test('[Spec 3.4 Motion] Reduced Motion: nichts bewegt sich', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/projekte/${project.slug}/`);
      const moving = await page
        .locator('main')
        .evaluate(
          (main) =>
            main
              .getAnimations({ subtree: true })
              .filter((a) => Number(a.effect?.getTiming().duration ?? 0) > 1).length,
        );
      expect(moving).toBe(0);
    });
  });
}

test('[Hosting] unbekannter Slug liefert Status 404', async ({ page }) => {
  const response = await page.goto('/projekte/gibts-nicht/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Seite nicht gefunden');
  // Within main: the logos in header and footer lead to the start page as well.
  const home = page.locator('main').getByRole('link', { name: 'Zur Startseite' });
  expect((await home.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test('[Spec 16.3] ohne Bild bleibt kein leerer Rahmen', async ({ page }) => {
  // The page of the site itself is the only one without a preview image.
  await page.goto('/projekte/portfolio/');
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('main .media')).toHaveCount(0);
});

test('[Spec 16.3] Bild ab 960 px neben dem Text, darunter unter dem Text', async ({ page }) => {
  await page.goto('/projekte/videoflix/');
  const text = (await page.locator('main .intro').boundingBox())!;
  const media = (await page.locator('main .media').boundingBox())!;
  if (isBeside(page)) {
    expect(media.x).toBeGreaterThanOrEqual(text.x + text.width);
  } else {
    expect(media.y).toBeGreaterThanOrEqual(text.y + text.height);
  }
});

test('Titel „Neuro Check-in“ bricht nie innerhalb von „Check-in“', async ({ page }) => {
  await page.goto('/projekte/neuro-check-in/');
  await page.evaluate(() => document.fonts.ready);
  const { height } = page.viewportSize()!;
  for (const width of [page.viewportSize()!.width, 960, 320]) {
    await page.setViewportSize({ width, height });
    const lines = await page
      .locator('main h1 .word')
      .last()
      .evaluate((word) => {
        const range = document.createRange();
        range.selectNodeContents(word);
        return range.getClientRects().length;
      });
    expect(lines, `„Check-in“ bei ${width} px`).toBe(1);
  }
});

test('[g3] bei 320 px ohne horizontales Scrollen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const project of projects) {
    await page.goto(`/projekte/${project.slug}/`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, project.slug).toBeLessThanOrEqual(0);
  }
});

test('[a2] Bildrahmen folgt dem Bild: keine Fläche über oder unter dem Bild', async ({ page }) => {
  await page.goto('/projekte/videoflix/');
  // clientHeight leaves out the border of the frame.
  const frame = await page.locator('main .media').evaluate((el) => el.clientHeight);
  const image = (await page.locator('main .media img').boundingBox())!;
  expect(Math.abs(frame - image.height)).toBeLessThanOrEqual(1);
});
