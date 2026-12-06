// @ts-check
const { test, expect, PLAYGROUND_ORIGIN } = require('./fixtures.cjs');

// The fiddle the Live SQL slide runs (src/components/sections/live-aggregation.ts LIVE_FIDDLE).
const EXPECTED_QUERY = `-- Continuous aggregation: every new order updates its user's row
SELECT
    user_id,
    SUM(amount) AS total,
    COUNT(*) AS cnt
FROM orders
GROUP BY user_id;`;

/** Inflates the playground's f=v1.<base64url(deflate-raw(JSON))> fragment in the browser. */
async function decodeFragment(page, url) {
  const fragment = new URL(url).hash.slice(1);
  return page.evaluate(async body => {
    if (!body.startsWith('f=v1.')) return null;
    const b64 = body.slice(5).replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const text = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    return JSON.parse(text);
  }, fragment);
}

test.describe('Live SQL embed: theme updates that finish out of order', () => {
  // Holds the first two Response.arrayBuffer() results (the fiddle encode the slide starts on load)
  // until the test releases them, so an update started before a theme toggle finishes after it.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const original = Response.prototype.arrayBuffer;
      let held = 0;
      let release;
      const gate = new Promise(r => { release = r; });
      window.__releaseEncode = () => release();
      window.__encodeStarted = 0;
      window.__encodeDone = 0;
      Response.prototype.arrayBuffer = async function () {
        window.__encodeStarted++;
        const result = await original.call(this);
        if (held < 2) { held++; await gate; }
        window.__encodeDone++;
        return result;
      };
    });
  });

  test('the frame ends in the theme the page has when the last update lands', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/#live-aggregation');
    await expect(page.locator('#section-4')).toHaveClass(/active/);
    await page.waitForFunction(() => window.__encodeStarted > 0);

    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.evaluate(() => window.__releaseEncode());
    await page.waitForFunction(() => window.__encodeDone === window.__encodeStarted);
    // Two frames for Lit to render whatever the updates set.
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

    await expect(page.locator('#live-sql-embed')).toHaveAttribute('src', /[?&]theme=nebula/);
  });
});

test.describe('Live SQL embed', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/#live-aggregation');
    await expect(page.locator('#section-4')).toHaveClass(/active/);
  });

  test('frames the playground embed on its Changelog tab, without autorun', async ({ page }) => {
    const src = await page.locator('#live-sql-embed').getAttribute('src');
    const url = new URL(src);
    expect(url.origin).toBe(PLAYGROUND_ORIGIN);
    expect(url.pathname).toBe('/embed.html');
    expect(url.searchParams.get('tab')).toBe('changelog');
    expect(url.searchParams.get('theme')).toBe('cobalt');
    expect(url.searchParams.has('autorun')).toBe(false);
  });

  test('carries the streaming aggregation fiddle in the fragment', async ({ page }) => {
    const src = await page.locator('#live-sql-embed').getAttribute('src');
    const fiddle = await decodeFragment(page, src);
    expect(fiddle.m).toBe('STREAMING');
    expect(fiddle.q).toBe(EXPECTED_QUERY);
    expect(fiddle.s).toContain("'connector' = 'datagen'");
    expect(fiddle.s).toContain('CREATE TEMPORARY TABLE orders');
  });

  test('loads the frame from the playground origin, which the tests stub', async ({ page, playgroundRequests }) => {
    await expect(page.frameLocator('#live-sql-embed').locator('#playground-stub')).toBeVisible();
    expect(playgroundRequests.some(u => u.startsWith(`${PLAYGROUND_ORIGIN}/embed.html`))).toBe(true);
  });

  test('follows the site theme: nebula in dark, cobalt in light', async ({ page }) => {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await expect(page.locator('#live-sql-embed')).toHaveAttribute('src', /[?&]theme=nebula/);
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await expect(page.locator('#live-sql-embed')).toHaveAttribute('src', /[?&]theme=cobalt/);
  });

  test('links to the full playground with the same fiddle', async ({ page }) => {
    const open = page.locator('#live-sql-open');
    await expect(open).toHaveAttribute('target', '_blank');
    await expect(open).toHaveAttribute('rel', /noopener/);
    const href = await open.getAttribute('href');
    expect(new URL(href).origin + new URL(href).pathname).toBe(`${PLAYGROUND_ORIGIN}/`);
    const src = await page.locator('#live-sql-embed').getAttribute('src');
    expect(await decodeFragment(page, href)).toEqual(await decodeFragment(page, src));
  });

  test('warns that the first run can wait on a cold start', async ({ page }) => {
    await expect(page.locator('section-live-aggregation .info-box')).toContainText('40 seconds');
  });

  test('leaves focus on the page, so arrow keys still change slides', async ({ page }) => {
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.tagName);
    expect(focused).not.toBe('IFRAME');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#section-5')).toHaveClass(/active/);
  });
});
