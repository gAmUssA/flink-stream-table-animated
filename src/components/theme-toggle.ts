import { LitElement, html, svg } from 'lit';
import { customElement, state } from 'lit/decorators.js';

const STORAGE_KEY = 'theme-preference';
const THEME_LIGHT = 'light';
const THEME_DARK = 'dark';

type Theme = typeof THEME_LIGHT | typeof THEME_DARK;

// The playground's icons (flink-sql-playground js/app.js).
const MOON = svg`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
const SUN = svg`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>`;

@customElement('theme-toggle')
export class ThemeToggle extends LitElement {
  override createRenderRoot() {
    return this;
  }

  @state()
  private currentTheme: Theme = THEME_LIGHT;

  override connectedCallback(): void {
    super.connectedCallback();
    this.currentTheme = this.getCurrentTheme();
    this.applyTheme(this.currentTheme);
    this.watchSystemTheme();
  }

  private getCurrentTheme(): Theme {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === THEME_LIGHT || saved === THEME_DARK) {
        return saved;
      } else if (saved !== null) {
        console.warn(`Invalid theme value "${saved}" found in localStorage. Clearing...`);
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.warn('localStorage not available, theme preference will not persist');
    }
    return this.getSystemTheme();
  }

  private getSystemTheme(): Theme {
    if (!window.matchMedia) {
      return THEME_LIGHT;
    }
    try {
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      return darkModeQuery.matches ? THEME_DARK : THEME_LIGHT;
    } catch {
      return THEME_LIGHT;
    }
  }

  private applyTheme(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
    this.currentTheme = theme;
  }

  private saveTheme(theme: Theme): void {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      console.warn('Could not save theme preference to localStorage');
    }
  }

  private toggleTheme(): void {
    const newTheme = this.currentTheme === THEME_DARK ? THEME_LIGHT : THEME_DARK;
    this.applyTheme(newTheme);
    this.saveTheme(newTheme);
  }

  private watchSystemTheme(): void {
    if (!window.matchMedia) return;

    try {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', (e) => {
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (!saved) {
            const newTheme = e.matches ? THEME_DARK : THEME_LIGHT;
            this.applyTheme(newTheme);
          }
        } catch {
          // Ignore localStorage errors
        }
      });
    } catch {
      // Ignore matchMedia errors
    }
  }

  override render() {
    // The icon names the current theme, as the playground's toggle does: a moon in dark, a sun in light.
    const icon = this.currentTheme === THEME_DARK ? 'moon' : 'sun';
    return html`
      <button
        class="theme-toggle"
        @click=${this.toggleTheme}
        aria-label="Toggle theme"
        id="theme-toggle"
      >
        <span class="theme-icon" data-icon=${icon}>${icon === 'moon' ? MOON : SUN}</span>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'theme-toggle': ThemeToggle;
  }
}
