/*
 * Links into the Flink SQL playground (sql.selectstar.stream). The contract is the playground's:
 * - embed.html is its one framable page (flink-sql-playground docs/adr/0008-embed-mode.md).
 * - ?tab= picks the results tab, ?theme= one of its themes; anything else is ignored there.
 * - The fiddle travels in the fragment as f=v1.<base64url(deflate-raw(JSON {s, q, m}))>
 *   (flink-sql-playground js/fiddle-link.js), so it never reaches a server.
 * See docs/adr/0001-embed-the-playground.md.
 */

export const PLAYGROUND_ORIGIN = 'https://sql.selectstar.stream';

export type FiddleMode = 'STREAMING' | 'BATCH';
export type PlaygroundTab = 'table' | 'changelog' | 'graph' | 'timeline';
export type PlaygroundTheme = 'nebula' | 'cobalt';

export interface Fiddle {
  schema: string;
  query: string;
  mode: FiddleMode;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The fragment body for a fiddle, without the leading '#'. */
export async function encodeFiddle({ schema, query, mode }: Fiddle): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify({ s: schema, q: query, m: mode }));
  const deflated = new Uint8Array(await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  return 'f=v1.' + toBase64Url(deflated);
}

/** The playground's embed page for a fiddle, opened on `tab` in `theme`. Never autoruns. */
export async function embedUrl(fiddle: Fiddle, tab: PlaygroundTab, theme: PlaygroundTheme): Promise<string> {
  const params = new URLSearchParams({ tab, theme });
  return `${PLAYGROUND_ORIGIN}/embed.html?${params}#${await encodeFiddle(fiddle)}`;
}

/** The full playground with the same fiddle loaded. */
export async function playgroundUrl(fiddle: Fiddle): Promise<string> {
  return `${PLAYGROUND_ORIGIN}/#${await encodeFiddle(fiddle)}`;
}

/** The playground theme that matches this site's light or dark theme. */
export function playgroundTheme(siteTheme: string | null): PlaygroundTheme {
  return siteTheme === 'dark' ? 'nebula' : 'cobalt';
}
