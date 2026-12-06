import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('slide-controls')
export class SlideControls extends LitElement {
  static override styles = css`
    /* The playground's floating-surface look; colours come from theme.css tokens,
       which reach this shadow root through inheritance. */
    :host {
      display: flex;
      position: fixed;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      align-items: center;
      gap: 16px;
      z-index: 1000;
      background: color-mix(in oklab, var(--surface) 85%, transparent);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      padding: 8px;
      border-radius: 999px;
      border: 1px solid var(--border-2);
      box-shadow: var(--shadow);
      opacity: 1;
      transition: opacity 0.4s ease, transform 0.4s ease;
    }

    :host([hidden-controls]) {
      opacity: 0;
      pointer-events: none;
      transform: translateX(-50%) translateY(20px);
    }

    /* Next/previous: the playground's Run button (.btn.run), round */
    button {
      width: 44px;
      height: 44px;
      color: #fff;
      border: 1px solid color-mix(in oklab, var(--accent) 70%, black);
      background: linear-gradient(140deg, color-mix(in oklab, var(--accent) 96%, white), color-mix(in oklab, var(--accent) 78%, black));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      cursor: pointer;
      font-size: 1.2rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform .12s, filter .15s, box-shadow .2s;
    }

    button:hover:not(:disabled) {
      filter: brightness(1.08);
      box-shadow: 0 8px 24px -8px var(--accent), inset 0 1px 0 rgba(255, 255, 255, 0.35);
    }

    button:active:not(:disabled) {
      transform: translateY(1px);
    }

    button:disabled {
      cursor: not-allowed;
      color: var(--text-3);
      background: var(--surface-3);
      border-color: var(--border);
      box-shadow: none;
    }

    button:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 3px;
    }

    .progress {
      font-size: 0.875rem;
      color: var(--text);
      font-weight: 600;
      min-width: 140px;
      text-align: center;
      font-family: var(--ui);
      letter-spacing: -0.005em;
    }

    .arrow {
      display: inline-block;
      line-height: 1;
      font-weight: bold;
    }

    @media (prefers-reduced-motion: reduce) {
      button:hover:not(:disabled) {
        transform: none;
      }
      :host {
        transition: opacity 0.2s ease;
      }
    }
    
    @media (max-width: 768px) {
      :host {
        bottom: 20px;
        padding: 10px 20px;
        gap: 14px;
      }
      
      button {
        width: 44px;
        height: 44px;
        font-size: 1.1rem;
      }
      
      .progress {
        font-size: 0.8rem;
        min-width: 100px;
      }
    }
  `;

  @property({ type: Number })
  current = 0;

  @property({ type: Number })
  total = 0;

  @property({ type: Boolean, reflect: true })
  visible = false;

  @property({ type: Boolean, reflect: true, attribute: 'hidden-controls' })
  hiddenControls = false;

  @state()
  private _hideTimeout: number | null = null;

  @state()
  private _isHovering = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('mouseenter', this._handleMouseEnter);
    this.addEventListener('mouseleave', this._handleMouseLeave);
    // Start auto-hide timer on load
    this._startHideTimeout();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('mouseenter', this._handleMouseEnter);
    this.removeEventListener('mouseleave', this._handleMouseLeave);
    this._clearHideTimeout();
  }

  private _handleMouseEnter = (): void => {
    this._isHovering = true;
    this._clearHideTimeout();
    this.hiddenControls = false;
  };

  private _handleMouseLeave = (): void => {
    this._isHovering = false;
    this._startHideTimeout();
  };

  private _clearHideTimeout(): void {
    if (this._hideTimeout !== null) {
      window.clearTimeout(this._hideTimeout);
      this._hideTimeout = null;
    }
  }

  private _startHideTimeout(): void {
    this._clearHideTimeout();
    this._hideTimeout = window.setTimeout(() => {
      if (!this._isHovering) {
        this.hiddenControls = true;
      }
    }, 3000);
  }

  public showControls(): void {
    this.hiddenControls = false;
    this._startHideTimeout();
  }

  private _emitNavigate(direction: 'prev' | 'next'): void {
    this.dispatchEvent(new CustomEvent('slide-navigate', {
      detail: { direction },
      bubbles: true,
      composed: true
    }));
    // Reset hide timeout on navigation
    this._startHideTimeout();
  }

  private _getSectionName(index: number): string {
    const sections = [
      'Core Concepts',
      'Stream → Table',
      'Table → Stream',
      'Changelog Types',
      'Live SQL',
      'Code Examples'
    ];
    return sections[index] || `Section ${index + 1}`;
  }

  override render() {
    const isFirst = this.current <= 0;
    const isLast = this.current >= this.total - 1;
    const sectionName = this._getSectionName(this.current);

    return html`
      <button
        @click=${() => this._emitNavigate('prev')}
        ?disabled=${isFirst}
        title="Previous slide (←)"
        aria-label="Previous slide"
      >
        <span class="arrow">←</span>
      </button>
      
      <span class="progress" aria-live="polite">
        ${sectionName}
      </span>
      
      <button
        @click=${() => this._emitNavigate('next')}
        ?disabled=${isLast}
        title="Next slide (→)"
        aria-label="Next slide"
      >
        <span class="arrow">→</span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'slide-controls': SlideControls;
  }
}
