/**
 * Switch shift: does flipping a specimen's mode switch move anything it did not mean to
 * (SPEC §5)? The verify step of `switchless-contrast`, and of any sweep that adds a switch:
 * measure every part's box in every state and require an empty diff. `flat-design` grew by
 * 2px as its gloss arrived (a bevel's border the flat state never reserved), which nothing
 * else in the toolchain could see.
 *
 *   bun <this file> slug-a slug-b ...      (run from the repo root)
 *
 * Needs a BUILT site (`bun run build:nosearch`), served here from `dist/` the way
 * `bun run og` serves it, so it never touches the user's dev server or Astro's global
 * preview lock. It loads `/capture/<slug>` (posed, clock frozen, reduced motion), sets each
 * `sp-segmented[data-stage-mode]` to every one of its values in turn, and compares each
 * `[data-part]` that is painted in BOTH states against the mount state. A part painted in
 * only one state is a layer the switch swaps, and its absence is the point, so it is not
 * compared; the box that holds the layers is.
 *
 * A reported shift is not always a defect: when the size change IS the term, the subject
 * may grow (SPEC §5 asks only that its row and what is below it hold still). Read the line.
 *
 * Output: `slug<TAB>value<TAB>part: dx dy dw dh` per moved part, `slug<TAB>steady` otherwise.
 */
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const DIST = 'dist';
const PORT = 4331;
const slugs = process.argv.slice(2);
if (!slugs.length) throw new Error('name the slugs to measure');

const resolve = (pathname: string) => {
  const path = join(DIST, decodeURIComponent(pathname));
  for (const candidate of [path, `${path}.html`, join(path, 'index.html')]) {
    try {
      if (statSync(candidate).isFile()) return candidate;
    } catch {}
  }
  return undefined;
};

const server = Bun.serve({
  port: PORT,
  fetch(request) {
    const file = resolve(new URL(request.url).pathname);
    return file ? new Response(Bun.file(file)) : new Response('not found', { status: 404 });
  },
});

type Box = [number, number, number, number];
type Probe = { values: string[]; mount: string; states: Record<string, Record<string, Box>> };

const probe = async (): Promise<Probe | string> => {
  const root = document.querySelector('[data-stage-canvas]')?.shadowRoot;
  if (!root) return 'no shadow root';
  const seg = root.querySelector<HTMLElement & { value: string }>('sp-segmented[data-stage-mode]');
  if (!seg) return 'no stage-mode switch';
  const values = [...seg.querySelectorAll<HTMLButtonElement>('.sp-segment')].map((b) => b.value);
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const painted = (el: Element) => {
    if (!el.getClientRects().length) return false;
    for (let at: Element | null = el; at; at = at.parentElement) {
      const style = getComputedStyle(at);
      if (style.visibility === 'hidden' || style.display === 'none') return false;
    }
    return true;
  };
  const measure = () => {
    const boxes: Record<string, Box> = {};
    const seen = new Map<string, number>();
    for (const el of root.querySelectorAll<HTMLElement>('[data-part]')) {
      if (el.closest('sp-segmented') || el.hasAttribute('data-stage-verdict') || !painted(el)) continue;
      const name = el.dataset.part ?? '';
      const n = seen.get(name) ?? 0;
      seen.set(name, n + 1);
      const r = el.getBoundingClientRect();
      boxes[n ? `${name}#${n}` : name] = [r.x, r.y, r.width, r.height];
    }
    return boxes;
  };
  const mount = seg.value;
  const states: Record<string, Record<string, Box>> = {};
  for (const value of [mount, ...values.filter((v) => v !== mount)]) {
    seg.value = value;
    await frame();
    states[value] = measure();
  }
  seg.value = mount;
  return { values, mount, states };
};

const browser = await chromium.launch();
const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 } });
const page = await context.newPage();

for (const slug of slugs) {
  try {
    await page.goto(`http://localhost:${PORT}/capture/${slug}`, { waitUntil: 'load' });
    await page.waitForFunction(() => !!document.querySelector('[data-stage-canvas]')?.shadowRoot?.querySelector('[data-part]'), null, {
      timeout: 15000,
    });
    const result = await page.evaluate(probe);
    if (typeof result === 'string') {
      console.log(`${slug}\tprobe-failed\t${result}`);
      continue;
    }
    const base = result.states[result.mount];
    let moved = 0;
    for (const value of result.values) {
      if (value === result.mount) continue;
      for (const [name, box] of Object.entries(result.states[value])) {
        const was = base[name];
        if (!was) continue;
        const delta = box.map((v, i) => Math.round((v - (was[i] ?? 0)) * 10) / 10);
        if (delta.every((d) => Math.abs(d) < 0.5)) continue;
        moved++;
        console.log(`${slug}\t${value}\t${name}: ${delta.join(' ')}`);
      }
    }
    if (!moved) console.log(`${slug}\tsteady`);
  } catch (error) {
    console.log(`${slug}\tprobe-failed\t${String(error).split('\n')[0]}`);
  }
}

await browser.close();
server.stop(true);
