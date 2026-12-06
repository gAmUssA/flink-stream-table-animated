# 0001. Live SQL runs in the playground's embed; the site shares the playground's look

## Status

accepted

## Date

2026-12-05

## Context

selectstar.stream (this repo) teaches the table-stream duality with animated slides.
sql.selectstar.stream ([flink-sql-playground](https://github.com/gAmUssA/flink-sql-playground)) runs
Flink SQL for real. The two looked like different products: Select Star had its own indigo and cyan
palette, Inter type and macOS-style window chrome, and its Live SQL slide was a mockup. That slide
replayed ten scripted events through a fake editor, so it looked like a SQL tool without running SQL.

The playground already offers a framable page, `embed.html` (its ADR 0008). It loads a fiddle from
the URL fragment (`#f=v1.<base64url(deflate-raw(JSON {s, q, m}))>`), takes `tab` and `theme` from
the query string, opens no session until the reader presses Run, and allows framing for that one path.

Options considered for Live SQL:

- Keep the mockup. Static and free, but it teaches what a changelog looks like without letting
  anyone produce one.
- Link out to the playground. Real, but it sends the reader away mid-tutorial.
- Frame the playground's embed. Real Flink output in place, at the cost of a runtime dependency.

## Decision

- The Live SQL slide frames `https://sql.selectstar.stream/embed.html?tab=changelog&theme=<t>#f=v1.…`.
  `src/lib/playground-embed.ts` builds the URL and encodes the fiddle in the playground's format.
- It never passes `autorun`, so a reader must press Run before any session opens.
- The embed's theme follows the site's: `nebula` in dark, `cobalt` in light. The embed reads `theme`
  only at load, so a theme switch reloads the frame and clears its results.
- The fiddle is a streaming `datagen` aggregation, the same shape as the playground's own presets.
  It has no `ORDER BY`, so it emits the `+I`, `-U` and `+U` events the earlier slides explain.
- The whole site takes the playground's look: its palette tokens, IBM Plex type, flat panel heads,
  tabs and changelog rows (`-U` red, `+U` amber).
- Tests stub the playground's origin (`tests/fixtures.cjs`) and check the URL contract, not the
  live service.

## Consequences

- Easier: the tutorial ends in real Flink output, and moving from the tutorial to the playground
  feels like one product.
- Harder: the Live SQL slide depends on the playground being up. If it is down, that slide shows
  the embed's error and every other slide still works.
- Cost: the playground's backend sleeps when idle, so the first Run after a quiet spell can wait
  about 40 seconds. A reader's first Run opens a session and later Runs reuse it until the frame
  reloads, which a theme switch does. Each open session counts against that backend's session and
  memory limits. Check its capacity before promoting the tutorial to a large audience.
- Must honor: the playground's embed contract, which is `embed.html`, the `tab` and `theme` values,
  the `f=v1.` fragment format and framing allowed for that path only. A change to any of these on the
  playground side breaks this slide. `tests/live-sql.spec.cjs` pins the shape this site sends.
- Must honor: palette changes go into the token block at the top of `src/styles/theme.css`, copied
  from the playground's `css/style.css`. Do not reintroduce per-component colours.
