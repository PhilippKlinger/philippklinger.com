import { expect, type Page } from '@playwright/test';
import { fragmentSource, vertexSource } from '../../src/app/layout/haze/haze-shader';

/** One decorative layer per page that nobody can read or click, whatever state it is in. */
export async function expectOneDecorativeLayer(page: Page): Promise<void> {
  const haze = page.locator('app-haze');
  await expect(haze).toHaveCount(1);
  await expect(haze).toHaveAttribute('aria-hidden', 'true');
  const canvas = haze.locator('canvas');
  for (const layer of [canvas, haze.locator('.haze-static')]) {
    await expect(layer).toHaveCSS('position', 'fixed');
    await expect(layer).toHaveCSS('pointer-events', 'none');
  }
  const zIndex = await canvas.evaluate((el) => getComputedStyle(el).zIndex);
  expect(Number(zIndex)).toBeLessThan(0);
}

export async function expectBehindContent(page: Page): Promise<void> {
  const hit = await page.evaluate(() =>
    document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('app-haze'),
  );
  expect(hit, 'der Inhalt nimmt den Klick an, nicht die Ebene').toBeNull();
  // Hit testing skips pointer-events: none, so only with it switched on does the
  // order prove the stacking, and the canvas has to be in the list to pass.
  const order = await page.locator('app-haze canvas').evaluate((canvas) => {
    canvas.style.pointerEvents = 'auto';
    const stack = document.elementsFromPoint(innerWidth / 2, innerHeight / 2);
    canvas.style.pointerEvents = '';
    return { canvas: stack.indexOf(canvas), main: stack.indexOf(document.querySelector('main')!) };
  });
  expect(order.main, 'Inhalt an dieser Stelle').toBeGreaterThanOrEqual(0);
  expect(order.canvas, 'das Canvas liegt unter dem Inhalt').toBeGreaterThan(order.main);
}

/** One picture of the haze: its size and the RGBA values row by row, from the bottom up. */
export interface HazePicture {
  width: number;
  height: number;
  rgba: number[];
}

/**
 * The shader of the site on a bare canvas at a chosen time, without the light of the pointer.
 * On the site the time only comes from the clock, so nobody could wait for a late picture.
 */
export async function paintHaze(page: Page, time: number): Promise<HazePicture> {
  const [width, height] = [480, 270];
  await page.setContent(`<canvas width="${width}" height="${height}"></canvas>`);
  const rgba = await page.locator('canvas').evaluate(
    (el, { vertex, fragment, now }) => {
      const canvas = el as HTMLCanvasElement;
      const gl = canvas.getContext('webgl')!;
      const program = gl.createProgram()!;
      const add = (type: number, source: string) => {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      };
      add(gl.VERTEX_SHADER, vertex);
      add(gl.FRAGMENT_SHADER, fragment);
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(gl.getAttribLocation(program, 'a'));
      gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(program, 'uRes'), canvas.width, canvas.height);
      gl.uniform2f(gl.getUniformLocation(program, 'uPointer'), -9, -9);
      gl.uniform1f(gl.getUniformLocation(program, 'uTime'), now);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const pixels = new Uint8Array(canvas.width * canvas.height * 4);
      gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return [...pixels];
    },
    { vertex: vertexSource, fragment: fragmentSource, now: time },
  );
  return { width, height, rgba };
}

/**
 * Mean step of the red value from one whole column to the next and from one whole row to the
 * next. Even grain cancels out along a line, a stripe does not.
 */
export function lineSteps({ width, height, rgba }: HazePicture): { columns: number; rows: number } {
  const red = (x: number, y: number) => rgba[(y * width + x) * 4];
  const columns = Array.from({ length: width }, (_, x) =>
    mean(Array.from({ length: height }, (_, y) => red(x, y))),
  );
  const rows = Array.from({ length: height }, (_, y) =>
    mean(Array.from({ length: width }, (_, x) => red(x, y))),
  );
  return { columns: meanStep(columns), rows: meanStep(rows) };
}

/** Share of the picture, 0 to 1, where the haze is clearly brighter than the background of 28. */
export function visibleShare({ rgba }: HazePicture): number {
  const green = rgba.filter((_, index) => index % 4 === 1);
  return green.filter((value) => value >= 40).length / green.length;
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const meanStep = (values: number[]) =>
  mean(values.slice(1).map((value, index) => Math.abs(value - values[index])));
