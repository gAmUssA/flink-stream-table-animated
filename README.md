# 🐿️ Flink Table-Stream Duality Interactive Demo

[![Deploy](https://github.com/gAmUssA/flink-stream-table-animated/actions/workflows/deploy.yml/badge.svg)](https://github.com/gAmUssA/flink-stream-table-animated/actions/workflows/deploy.yml)
[![Playwright Tests](https://github.com/gAmUssA/flink-stream-table-animated/actions/workflows/playwright-tests.yml/badge.svg)](https://github.com/gAmUssA/flink-stream-table-animated/actions/workflows/playwright-tests.yml)
[![Lit](https://img.shields.io/badge/Lit-3.3-324FFF?logo=lit&logoColor=white)](https://lit.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/Bun-latest-FBF0DF?logo=bun&logoColor=black)](https://bun.sh/)
[![Playwright](https://img.shields.io/badge/Playwright-1.65.2-45BA4B?logo=playwright&logoColor=white)](https://playwright.dev/)

An interactive educational demo explaining Apache Flink's table-stream duality concept. This application visualizes how streams and tables are two views of the same data.

It is the teaching half of a pair: [selectstar.stream](https://selectstar.stream/) explains, [sql.selectstar.stream](https://sql.selectstar.stream/) (the [Flink SQL playground](https://github.com/gAmUssA/flink-sql-playground)) runs queries. Both share one look: the playground's palette, IBM Plex type and changelog styling.

## Features

- **Core Concept**: Overview of stream-table duality
- **Stream to Table**: Append-only visualization
- **Table to Stream**: Changelog visualization
- **Stream Types**: Documentation of 3 stream types (Insert-only, Retract, Upsert)
- **Live SQL**: the aggregation from the earlier slides, run for real on Flink in the playground's embed (see [ADR 0001](docs/adr/0001-embed-the-playground.md))
- **Code Examples**: Flink API code samples
- **Dark Theme**: Full dark mode support with system preference detection

## Tech Stack

- **Frontend**: [Lit](https://lit.dev/) web components (v3.3)
- **Language**: TypeScript (v7.0)
- **Runtime/Bundler**: [Bun](https://bun.sh/)
- **Styling**: CSS custom properties for theming, responsive design; the palette is the playground's (cobalt light, nebula dark)
- **Deployment**: GitHub Pages via GitHub Actions
- **Testing**: Playwright for end-to-end tests

## Local Development

### Prerequisites

- [Bun](https://bun.sh/) (latest)

### Install Dependencies

```bash
bun install
```

### Serve the Application

```bash
# Development server with hot reload
bun run dev

# Build for production
bun run build

# Preview production build
bun run preview
```

Then open http://localhost:3000 in your browser.

## Testing

This project includes comprehensive Playwright tests for all functionality, including dark theme support.

### Run Tests

```bash
# Install dependencies
bun install
bunx playwright install

# Run all tests (Playwright; `bun test` would start Bun's own test runner instead)
bun run test

# Run tests in UI mode
bun run test:ui

# Run tests in headed mode
bun run test:headed

# View test report
bunx playwright show-report
```

See [tests/README.md](tests/README.md) for detailed testing documentation.

## Deployment

The application is automatically deployed to GitHub Pages when changes are pushed to the `main` branch.

### GitHub Actions Workflows

- **Deploy** (`.github/workflows/deploy.yml`): Deploys to GitHub Pages
- **Playwright Tests** (`.github/workflows/playwright-tests.yml`): Runs automated tests

## Live SQL and the playground

The Live SQL slide frames `https://sql.selectstar.stream/embed.html` with the fiddle in the URL fragment.
Everything else on this site is static; that slide is the one part that depends on the playground's
backend, and only once a reader presses Run:

- The embed opens no Flink session on load and never autoruns.
- The playground's backend sleeps when idle, so the first Run after a quiet spell can take about 40 seconds.
- A reader's first Run opens a session on that backend; later Runs reuse it until the frame reloads (a theme switch reloads it). Each open session counts against the backend's session and memory limits.
- If the playground is down, only the Live SQL slide is affected.

The main suite never reaches the playground: `tests/fixtures.cjs` stubs its origin. A separate
contract check, `bun run test:contract`, loads the real embed with the slide's URL and checks that
the playground decodes the fiddle and honours `tab` and `theme`. It never presses Run, so it opens no
session. CI runs it daily and on every pull request (`.github/workflows/playground-contract.yml`).
Before changing the playground's embed, read [ADR 0001](docs/adr/0001-embed-the-playground.md) for
the contract this site relies on.

## Dark Theme

The application includes a fully functional dark theme with:

- System preference detection
- Manual toggle with localStorage persistence
- Smooth transitions (0.3s)
- Keyboard accessible (Tab + Enter)
- Consistent styling across all 6 sections
- Proper contrast ratios for accessibility

## Project Structure

```
.
├── src/
│   ├── index.html          # HTML shell template
│   ├── index.ts            # Application entry point
│   ├── lib/
│   │   └── playground-embed.ts # Links and fiddle encoding for the playground embed
│   ├── components/         # Lit web components
│   │   ├── app-shell.ts    # Main application shell
│   │   ├── nav-bar.ts      # Navigation component
│   │   ├── theme-toggle.ts # Dark/light theme toggle
│   │   ├── ide-window.ts   # Code block visual component
│   │   ├── changelog-entry.ts # Changelog row component
│   │   └── sections/       # Demo section components
│   │       ├── core-concept.ts
│   │       ├── stream-to-table.ts
│   │       ├── table-to-stream.ts
│   │       ├── changelog-types.ts
│   │       ├── live-aggregation.ts
│   │       └── code-examples.ts
│   └── styles/
│       └── theme.css       # CSS custom properties
├── tests/                  # Playwright tests
│   ├── fixtures.cjs        # Shared test fixture: stubs the playground origin
│   ├── theme.spec.cjs      # Dark theme functionality tests
│   ├── responsive.spec.cjs # Responsive layout tests
│   ├── presentation.spec.cjs # Slide layout and controls
│   ├── keyboard-navigation.spec.cjs # Arrow-key slide navigation
│   ├── live-sql.spec.cjs   # The Live SQL embed
│   └── README.md           # Testing documentation
├── .github/workflows/      # GitHub Actions
│   ├── deploy.yml          # Deployment workflow
│   └── playwright-tests.yml # Testing workflow
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── playwright.config.cjs   # Playwright configuration
```

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari/WebKit (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `bun run test`
5. Submit a pull request

All pull requests must pass automated tests before merging.

## License

MIT License - feel free to use this for educational purposes.

## Target Audience

Developers learning Apache Flink's unified batch/stream processing model.
