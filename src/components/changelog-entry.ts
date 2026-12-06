import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type ChangelogOperation = 'insert' | 'update-before' | 'update-after' | 'delete';

/** How the playground (sql.selectstar.stream) names and marks each op in its Changelog tab. */
const OPS: Record<ChangelogOperation, { mark: string; label: string; cls: string }> = {
  'insert': { mark: '+I', label: 'insert', cls: 'op-i' },
  'update-before': { mark: '-U', label: 'retract', cls: 'op-du' },
  'update-after': { mark: '+U', label: 'update', cls: 'op-uu' },
  'delete': { mark: '-D', label: 'delete', cls: 'op-d' },
};

/** One changelog event, drawn as a row of the playground's Changelog tab (theme.css .rv-log-row). */
@customElement('changelog-entry')
export class ChangelogEntry extends LitElement {
  override createRenderRoot() {
    return this;
  }

  @property({ type: String })
  operation: ChangelogOperation = 'insert';

  @property({ type: String })
  data = '';

  override render() {
    const op = OPS[this.operation] ?? OPS.insert;
    return html`
      <div class="rv-log-row ${op.cls}">
        <span class="rv-op">${op.mark}</span>
        <span class="rv-op-label">${op.label}</span>
        <span class="rv-log-vals">${this.data}</span>
      </div>
    `;
  }
}

/** The op chips the playground shows above its changelog, used here as a legend. */
export function opLegend(ops: ChangelogOperation[] = ['insert', 'update-before', 'update-after', 'delete']) {
  return html`
    <div class="legend" aria-label="Changelog operations">
      ${ops.map(o => html`
        <span class="op-chip ${OPS[o].cls}"><span class="op-chip-mark">${OPS[o].mark}</span><span class="op-chip-label">${OPS[o].label}</span></span>
      `)}
    </div>
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    'changelog-entry': ChangelogEntry;
  }
}
