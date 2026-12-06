// @ts-check
// The Live SQL slide against the real playground: its embed.html must accept the URL this site
// builds (path, ?tab, ?theme, #f=v1. fragment). The main suite stubs the playground, so only this
// check notices a playground change that breaks the slide. It never presses Run.
const { test, expect } = require('@playwright/test');

// The slide's query (src/components/sections/live-aggregation.ts LIVE_FIDDLE).
const QUERY_LINE = 'GROUP BY user_id;';

for (const [siteTheme, playgroundTheme] of [['light', 'cobalt'], ['dark', 'nebula']]) {
  test(`the playground embed loads the Live SQL fiddle in ${playgroundTheme}`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('theme-preference', t), siteTheme);
    await page.goto('/#live-aggregation');
    await expect(page.locator('#section-4')).toHaveClass(/active/);

    const frameEl = page.locator('#live-sql-embed');
    await expect(frameEl).toHaveAttribute('src', /^https:\/\/sql\.selectstar\.stream\/embed\.html\?/);
    const embed = page.frameLocator('#live-sql-embed');

    // The playground decoded the fragment: it says so and shows the slide's query.
    await expect(embed.locator('#status-text')).toHaveText('Fiddle loaded from link', { timeout: 30000 });
    await expect(embed.locator('#query-editor')).toContainText(QUERY_LINE);
    // It honoured ?theme= and ?tab=.
    await expect(embed.locator('html')).toHaveAttribute('data-theme', playgroundTheme);
    await expect(embed.locator('#results-tabs .rtab.is-active')).toHaveAttribute('data-tab', 'changelog');
    // It is the embed (data-embed="1"), and it has a Run button for the reader.
    await expect(embed.locator('html')).toHaveAttribute('data-embed', '1');
    await expect(embed.locator('#run-query-btn')).toBeVisible();
  });
}
