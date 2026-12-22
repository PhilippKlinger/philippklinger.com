import { expect, test, type Page } from '@playwright/test';

// Contact: one block from tablet up, text on the left, links behind a line on the right. On the
// phone both stand below each other.

/**
 * Where text and links are drawn, from their first to their last element. The boxes around them
 * may stretch over the whole section and would look centred with the content at the top.
 */
const contact = (page: Page) =>
  page.locator('#kontakt').evaluate((section) => {
    const drawn = (first: string, last: string) => {
      const { top, left } = section.querySelector(first)!.getBoundingClientRect();
      const { bottom, right } = section.querySelector(last)!.getBoundingClientRect();
      return { top, bottom, left, right };
    };
    const { top, bottom } = section.getBoundingClientRect();
    const { paddingTop, paddingBottom } = getComputedStyle(section);
    return {
      text: drawn('h2', '.availability'),
      links: drawn('.channels li:first-child', '.channels li:last-child'),
      line: getComputedStyle(section.querySelector('.channels')!).borderLeftStyle,
      middle: (top + parseFloat(paddingTop) + bottom - parseFloat(paddingBottom)) / 2,
    };
  });

const isMobile = (page: Page) => page.viewportSize()!.width < 768;

test.beforeEach(async ({ page }) => {
  // Without the fade of the section, which moves its content.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
});

test('ab Tablet stehen Text und Links als ein Block in der Mitte des Abschnitts', async ({
  page,
}) => {
  test.skip(isMobile(page), 'mobil untereinander');
  const { text, links, line, middle } = await contact(page);
  expect(links.left, 'Links rechts vom Text').toBeGreaterThan(text.right);
  expect(line, 'Trennlinie').toBe('solid');
  const shared = Math.min(text.bottom, links.bottom) - Math.max(text.top, links.top);
  const lower = Math.min(text.bottom - text.top, links.bottom - links.top);
  expect(shared, 'Text und Links liegen auf gleicher Höhe').toBeGreaterThan(lower * 0.9);
  for (const part of [text, links]) {
    expect(Math.abs((part.top + part.bottom) / 2 - middle), 'senkrecht mittig').toBeLessThan(2);
  }
});

test('mobil stehen die Links unter dem Text, ohne Linie', async ({ page }) => {
  test.skip(!isMobile(page), 'ab Tablet nebeneinander');
  const { text, links, line } = await contact(page);
  expect(links.top).toBeGreaterThan(text.bottom);
  expect(links.left).toBe(text.left);
  expect(line).toBe('none');
});
