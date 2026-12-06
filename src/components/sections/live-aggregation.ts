import { LitElement, html, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { opLegend } from '../changelog-entry.js';
import { embedUrl, encodeFiddle, playgroundUrl, playgroundTheme, type Fiddle } from '../../lib/playground-embed.js';

/**
 * The same continuous aggregation the earlier slides animate, run for real on Flink in the
 * playground's embed. The embed opens no session until the reader presses Run, and never
 * autoruns: the first Run opens a session on the playground's backend, later Runs reuse it.
 */
export const LIVE_FIDDLE: Fiddle = {
  mode: 'STREAMING',
  schema: `-- 12 orders from 4 users, 2 per second, so you can watch each update arrive
CREATE TEMPORARY TABLE orders (
    user_id INT,
    amount INT
) WITH (
    'connector' = 'datagen',
    'number-of-rows' = '12',
    'rows-per-second' = '2',
    'fields.user_id.min' = '1',
    'fields.user_id.max' = '4',
    'fields.amount.min' = '10',
    'fields.amount.max' = '200'
);`,
  query: `-- Continuous aggregation: every new order updates its user's row
SELECT
    user_id,
    SUM(amount) AS total,
    COUNT(*) AS cnt
FROM orders
GROUP BY user_id;`,
};

@customElement('section-live-aggregation')
export class SectionLiveAggregation extends LitElement {
  override createRenderRoot() { return this; }

  @state() private src = '';
  @state() private openUrl = '';
  private themeWatcher: MutationObserver | null = null;
  // The fiddle never changes, so it is encoded once; every URL update reuses this.
  private fragment: Promise<string> | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.fragment ??= encodeFiddle(LIVE_FIDDLE);
    // The embed takes its theme from the URL at load, so a theme switch reloads it in the new one.
    this.themeWatcher = new MutationObserver(() => this.updateUrls());
    this.themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    this.updateUrls();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.themeWatcher?.disconnect();
    this.themeWatcher = null;
  }

  private async updateUrls(): Promise<void> {
    const fragment = await this.fragment!;
    if (!this.isConnected) return;
    // Read the theme after the await, not before: whichever update finishes last then publishes
    // the theme the page has now, never one a later toggle already replaced.
    const theme = playgroundTheme(document.documentElement.getAttribute('data-theme'));
    const src = embedUrl(fragment, 'changelog', theme);
    if (src !== this.src) this.src = src;
    this.openUrl = playgroundUrl(fragment);
  }

  override render() {
    return html`
      <h2 class="section-title">Live SQL Aggregation</h2>
      <div class="description">
        Now run it for real. This is the Flink SQL playground: press <strong>Run Query</strong> and Flink
        executes the aggregation from the previous slides while the changelog streams in.
      </div>

      <div class="visualization live-sql">
        <div class="embed-frame">
          ${this.src
            ? html`<iframe
                id="live-sql-embed"
                src=${this.src}
                title="Flink SQL playground: continuous aggregation over orders"
                loading="lazy"
                referrerpolicy="strict-origin-when-cross-origin"
                allow="clipboard-write"
              ></iframe>`
            : nothing}
        </div>

        <div class="live-sql-guide">
          <div class="live-sql-watch">
            <strong>What to watch for</strong>
            <ul>
              <li>A user's first order is an insert.</li>
              <li>Every later order for that user retracts the old row, then emits the updated one.</li>
              <li>The Table tab shows the result those events add up to.</li>
            </ul>
          </div>
          ${opLegend(['insert', 'update-before', 'update-after'])}
        </div>

        <div class="info-box">
          <strong>Runs on a shared Flink cluster.</strong> The first Run after a quiet spell can take up to
          about 40 seconds while the cluster wakes up. Want to change the query?
          ${this.openUrl
            ? html`<a id="live-sql-open" href=${this.openUrl} target="_blank" rel="noopener">Open it in the full playground</a>.`
            : nothing}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'section-live-aggregation': SectionLiveAggregation;
  }
}
