import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';

interface AggRow {
  user: string;
  total: number;
  count: number;
}

const demoEvents = [
  { user: 'Alice', amount: 100 },
  { user: 'Bob', amount: 50 },
  { user: 'Alice', amount: 200 },
  { user: 'Charlie', amount: 150 },
  { user: 'Bob', amount: 100 },
  { user: 'Alice', amount: 50 },
  { user: 'Diana', amount: 80 },
  { user: 'Charlie', amount: 200 },
  { user: 'Bob', amount: 75 },
  { user: 'Diana', amount: 120 }
];

@customElement('section-live-aggregation')
export class SectionLiveAggregation extends LitElement {
  override createRenderRoot() { return this; }


  @state() private events: Array<{ user: string; amount: number }> = [];
  @state() private aggData: Map<string, AggRow> = new Map();
  @state() private rowAnimations: Map<string, string> = new Map();
  @state() private isRunning = false;
  @state() private isPaused = false;
  private timeouts: number[] = [];
  private currentEventIndex = 0;

  private runDemo(): void {
    if (this.isRunning && !this.isPaused) return;
    
    if (this.isPaused) {
      this.isPaused = false;
      this.continueDemo();
      return;
    }
    
    this.isRunning = true;
    this.isPaused = false;
    this.events = [];
    this.aggData = new Map();
    this.rowAnimations = new Map();
    this.currentEventIndex = 0;
    this.continueDemo();
  }

  private continueDemo(): void {
    const remainingEvents = demoEvents.slice(this.currentEventIndex);
    
    remainingEvents.forEach((evt, index) => {
      const actualIndex = this.currentEventIndex + index;
      const timeout = window.setTimeout(() => {
        if (this.isPaused) return;
        
        this.currentEventIndex = actualIndex + 1;
        this.events = [...this.events, evt];
        
        // Auto-scroll Input Stream container
        requestAnimationFrame(() => {
          const inputStream = document.getElementById('agg-input');
          if (inputStream) {
            inputStream.scrollTop = inputStream.scrollHeight;
          }
        });
        
        const existing = this.aggData.get(evt.user);
        if (existing) {
          this.aggData = new Map(this.aggData).set(evt.user, {
            user: evt.user,
            total: existing.total + evt.amount,
            count: existing.count + 1
          });
          this.rowAnimations = new Map(this.rowAnimations).set(evt.user, 'row-update');
        } else {
          this.aggData = new Map(this.aggData).set(evt.user, {
            user: evt.user,
            total: evt.amount,
            count: 1
          });
          this.rowAnimations = new Map(this.rowAnimations).set(evt.user, 'row-insert');
        }
        
        setTimeout(() => {
          if (!this.isPaused) this.rowAnimations = new Map(this.rowAnimations).set(evt.user, '');
        }, 500);
      }, index * 1200);
      this.timeouts.push(timeout);
    });

    const finalTimeout = window.setTimeout(() => { 
      if (!this.isPaused) this.isRunning = false; 
    }, remainingEvents.length * 1200 + 500);
    this.timeouts.push(finalTimeout);
  }

  private pauseDemo(): void {
    if (!this.isRunning || this.isPaused) return;
    this.isPaused = true;
    this.timeouts.forEach(t => clearTimeout(t));
    this.timeouts = [];
  }

  private reset(): void {
    this.timeouts.forEach(t => clearTimeout(t));
    this.timeouts = [];
    this.events = [];
    this.aggData = new Map();
    this.rowAnimations = new Map();
    this.isRunning = false;
    this.isPaused = false;
    this.currentEventIndex = 0;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.timeouts.forEach(t => clearTimeout(t));
  }

  override render() {
    return html`
      <h2 class="section-title">Live SQL Aggregation</h2>
      <div class="description">
        Watch a continuous SQL query update in real-time as new events arrive.
      </div>

      <div class="visualization">
        <!-- SQL Editor with IDE Toolbar -->
        <div class="ide-window">
          <div class="ide-titlebar">
            <div class="ide-titlebar-buttons">
              <span class="ide-titlebar-btn close"></span>
              <span class="ide-titlebar-btn minimize"></span>
              <span class="ide-titlebar-btn maximize"></span>
            </div>
            <span class="ide-titlebar-title">live_aggregation.sql</span>
          </div>
          <!-- IDE Toolbar with Run/Pause/Reset buttons -->
          <div class="ide-toolbar">
            <div class="ide-toolbar-left">
              <button 
                class="ide-toolbar-btn run ${this.isRunning && !this.isPaused ? 'disabled' : ''}" 
                @click=${this.runDemo}
                title="${this.isPaused ? 'Resume' : 'Start Query'}"
                ?disabled=${this.isRunning && !this.isPaused}
              >
                <span class="ide-toolbar-icon">▶</span>
              </button>
              <button 
                class="ide-toolbar-btn pause ${!this.isRunning || this.isPaused ? 'disabled' : ''}" 
                @click=${this.pauseDemo}
                title="Pause"
                ?disabled=${!this.isRunning || this.isPaused}
              >
                <span class="ide-toolbar-icon">⏸</span>
              </button>
              <button 
                class="ide-toolbar-btn stop" 
                @click=${this.reset}
                title="Reset"
              >
                <span class="ide-toolbar-icon">↻</span>
              </button>
              <span class="ide-toolbar-separator"></span>
              <span class="ide-toolbar-label">live_aggregation.sql</span>
            </div>
            <div class="ide-toolbar-right">
              <span class="ide-toolbar-status ${this.isRunning ? (this.isPaused ? 'paused' : 'running') : 'ready'}">
                ${this.isRunning ? (this.isPaused ? '⏸ Paused' : '● Running') : '○ Ready'}
              </span>
            </div>
          </div>
          <div class="ide-content">
            <div class="ide-editor">
              <div class="ide-line-numbers">
                ${[1,2,3,4].map(n => html`<div class="ide-line-number">${n}</div>`)}
              </div>
              <div class="ide-code-content">
                <div class="ide-code-line"><span class="comment">-- Continuous aggregation query</span></div>
                <div class="ide-code-line"><span class="keyword">SELECT</span> user_id, <span class="function">SUM</span>(amount) <span class="keyword">AS</span> total, <span class="function">COUNT</span>(*) <span class="keyword">AS</span> cnt</div>
                <div class="ide-code-line"><span class="keyword">FROM</span> orders</div>
                <div class="ide-code-line"><span class="keyword">GROUP BY</span> user_id;</div>
              </div>
            </div>
          </div>
        </div>

        <div class="split-view">
          <div>
            <ide-window title="Input Stream (orders)">
              <div id="agg-input" class="stream-events">
                ${this.events.length === 0
                  ? html`<div style="color: var(--ui-muted-text); text-align: center;">Waiting for events...</div>`
                  : this.events.map(e => html`
                      <div class="stream-event">
                        <span class="event-label">+I</span>
                        <span class="event-data">{user: "${e.user}", amount: ${e.amount}}</span>
                      </div>
                    `)
                }
              </div>
            </ide-window>
          </div>
          <div>
            <ide-window title="Query Result (live updating)">
              <div class="table-container">
                <table>
                  <thead><tr><th>user_id</th><th>total</th><th>cnt</th></tr></thead>
                  <tbody id="agg-result-body">
                    ${this.aggData.size === 0
                      ? html`<tr><td colspan="3" style="text-align: center; color: var(--ui-muted-text);">Run to see results</td></tr>`
                      : Array.from(this.aggData.values()).map(row => html`
                          <tr class="${this.rowAnimations.get(row.user) || ''}">
                            <td>${row.user}</td><td>$${row.total}</td><td>${row.count}</td>
                          </tr>
                        `)
                    }
                  </tbody>
                </table>
              </div>
            </ide-window>
          </div>
        </div>

        <div class="info-box">
          <strong>Continuous Query:</strong> The aggregation result updates instantly as each new event arrives.
          In production, this query runs 24/7 with sub-second latency.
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
