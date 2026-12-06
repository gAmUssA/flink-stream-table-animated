// @ts-check
const { test, expect } = require('./fixtures.cjs');

// WCAG AA for normal text. The playground enforces the same floor in its own e2e suite.
const MIN_CONTRAST = 4.5;

/**
 * Contrast of each element's text against the first opaque background behind it, measured in
 * the page: computed colours are drawn to a 1px canvas, so oklab and color-mix() resolve to sRGB.
 */
async function contrasts(page, selectors) {
  return page.evaluate(sels => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const rgba = css => { g.clearRect(0, 0, 1, 1); g.fillStyle = css; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data]; };
    const lum = ([r, gr, b]) => {
      const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * f(r) + 0.7152 * f(gr) + 0.0722 * f(b);
    };
    const backgroundOf = el => {
      for (let n = el; n; n = n.parentElement) {
        const c = rgba(getComputedStyle(n).backgroundColor);
        if (c[3] === 255) return c;
      }
      return rgba(getComputedStyle(document.body).backgroundColor);
    };
    return sels.map(sel => {
      const el = document.querySelector(sel);
      if (!el) return { sel, ratio: null };
      const fg = lum(rgba(getComputedStyle(el).color));
      const bg = lum(backgroundOf(el));
      return { sel, ratio: Math.round(((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)) * 100) / 100 };
    });
  }, selectors);
}

// The Core Concept slide's duality panels (issue #3).
const DUALITY_TEXT = [
  '.duality-box.stream-box h3',
  '.duality-box.stream-box p',
  '.duality-box.stream-box code',
  '.duality-box.table-box h3',
  '.duality-box.table-box p',
  '.duality-box.table-box code',
];

for (const theme of ['light', 'dark']) {
  test(`Core Concept duality panels reach ${MIN_CONTRAST}:1 in ${theme}`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('theme-preference', t), theme);
    // No transitions or animations: colours are read at their final values.
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const s = document.createElement('style');
        s.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }';
        document.head.appendChild(s);
      });
    });
    await page.goto('/#concept');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('.duality-box.table-box h3')).toBeVisible();

    const results = await contrasts(page, DUALITY_TEXT);
    // Soft assertions: one run reports every pair below the floor, not just the first.
    for (const { sel, ratio } of results) {
      expect.soft(ratio, `${sel} in ${theme}`).not.toBeNull();
      expect.soft(ratio, `${sel} in ${theme}`).toBeGreaterThanOrEqual(MIN_CONTRAST);
    }
  });
}
