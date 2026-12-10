# Scalar website

The website for [Scalar](https://github.com/enclaireee/Scalar), the open-source macOS app for
symbolic math and engineering. It has two jobs: to present the brand, and to get people to
download the app with as little friction as possible.

- `/`: the home page, with a live Quick Bar replica, the ⌥ Space demo, features, examples,
  shortcuts and a download band
- `/download`: the latest release with size and SHA-256, requirements, install steps (including
  the Gatekeeper “Open Anyway” step), checksum verification, updating and building from source
- `/changelog`: `CHANGELOG.md` from the Scalar repository, rendered with version anchors

Every claim, number, shortcut and colour on the site comes from the Scalar repository. See
[Content sources](#content-sources).

## Stack

- Next.js 16 (App Router, Cache Components, Turbopack) and React 19, in strict TypeScript.
  Pages are Server Components. Client code is limited to the interactive islands: the Quick Bar
  demo, the ⌥ Space keycaps, the example tabs, copy buttons, the nav and the theme toggle.
- Tailwind CSS v4. The brand tokens live in `src/styles/tokens.css` as CSS variables, and the
  depth utilities (`raised`, `well`, `accent-gloss`, `icon-tile`, …) are in `src/app/globals.css`.
- Motion (`motion/react`) through `LazyMotion` and `m`, used for the Quick Bar's height morph
  and crossfades and the keycaps' press spring. Scroll reveals, the ƒ stroke-draw, the
  screenshot tilt and the Bode plot are plain CSS.
- KaTeX, rendered on the server with `katex.renderToString` (HTML and MathML output). No math
  is typeset in the browser.
- `next/font` (Inter), `next/image` and `next/og` (Open Graph images).

## Running it

Node.js 20.9 or later.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. Other scripts:

| Script                 | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `npm run build`        | Production build (should finish with no warnings) |
| `npm start`            | Serve the production build                        |
| `npm run lint`         | ESLint, failing on any warning                    |
| `npm run typecheck`    | `tsc --noEmit`                                    |
| `npm run format`       | Prettier, with the Tailwind class sorter          |
| `npm run format:check` | Check formatting without writing                  |

The build downloads Inter from Google Fonts once (`next/font` then serves it from the site) and
calls the GitHub API, so it needs network access. If GitHub can't be reached, the build still
succeeds and the site shows its fallback (see below).

## Environment variables

All are optional.

- `GITHUB_TOKEN`: sent as a bearer token to the GitHub API to raise the rate limit (60
  requests an hour without one). It is read only in `src/lib/github.ts`, which is `server-only`,
  and never reaches the browser. A token with no scopes is enough.
- `NEXT_PUBLIC_SITE_URL`: the public origin, such as `https://scalar.example`, used for
  canonical URLs, the sitemap, `robots.txt`, Open Graph and JSON-LD. On Vercel it defaults to
  the production domain (`VERCEL_PROJECT_PRODUCTION_URL`).
- `GITHUB_API_URL`: another API host (a proxy, GitHub Enterprise, or a local mock for
  testing). Defaults to `https://api.github.com`.

For local development, put them in `.env.local` (ignored by git).

## Release data

`src/lib/github.ts` fetches everything on the server:

1. `GET /repos/enclaireee/Scalar/releases/latest`. The disk image is the asset matching
   `/^Scalar-(.+)-arm64\.dmg$/` (the capture group is the version) and the ZIP the asset matching
   `/^Scalar-(.+)-arm64\.zip$/`. Sizes come from the assets and are shown in MB (10⁶ bytes, as
   Finder counts them).
2. The checksum is read from the `.sha256` asset next to each file (`Scalar-<v>-arm64.dmg.sha256`,
   published by the release workflow): the first 64 hex characters.
3. `GET /repos/enclaireee/Scalar` for the star count in the nav.

`src/lib/changelog.ts` fetches `CHANGELOG.md` from the `main` branch on
`raw.githubusercontent.com` and parses its Keep a Changelog structure (releases, `### Added` /
`### Changed` / `### Fixed` groups, nested lists, inline code, bold, italics and links).

### Caching

Each lookup is a `'use cache'` function.

- A successful lookup uses `cacheLife('hours')`: it is revalidated in the background every hour
  (the Cache Components equivalent of `fetch(url, { next: { revalidate: 3600 } })`).
- A failed lookup uses `cacheLife('minutes')`, so the site recovers within a minute or two once
  GitHub answers again.

Every page is prerendered at build time and served as static HTML, then regenerated in the
background on that schedule. A new release therefore appears on the site within about an hour
without a redeploy.

### When GitHub can't be reached

If the API fails, is rate limited, or the latest release has no arm64 DMG, the download buttons
link to `https://github.com/enclaireee/Scalar/releases/latest`. The version, date, size and
SHA-256 are hidden rather than guessed, and the star count is left out of the nav. If the
`.sha256` asset can't be read, only the checksum is hidden. If the changelog can't be fetched,
`/changelog` links to `CHANGELOG.md` on GitHub instead.

## Deploying on Vercel

1. Import the repository in Vercel.
2. Set **Root Directory** to `website`. The framework preset (Next.js), install command and
   build command are detected from there.
3. Add `GITHUB_TOKEN` (recommended) under Environment Variables. Add `NEXT_PUBLIC_SITE_URL` if
   the site is served from a custom domain that isn't the project's production domain.
4. Deploy.

## Project structure

```text
src/
  app/                 Routes, metadata, sitemap, robots, icons and Open Graph images
  components/
    brand/             ƒ mark, app icon, ambient light, paper grid
    quickbar/          Quick Bar replica (server wrapper + client demo)
    hotkey/            ⌥ Space keycaps
    features/          Feature rows, screenshot frames, Workbench mock and Bode sketch
    examples/          “What you can type” tabs
    download/          Download card, platform note, install steps
    changelog/         Inline Markdown renderer
    sections/          Nav, hero, facts, shortcuts, download band, footer
    motion/            Motion provider, scroll reveals, shared hooks
    math/              Server-rendered KaTeX
    ui/                Raised, Well, buttons, keycaps, icons, code block, copy button
  lib/                 Site facts, examples, shortcuts, GitHub and changelog data, JSON-LD
  styles/tokens.css    Brand tokens (light and dark)
  assets/              Screenshots from the Scalar repository and the Open Graph fonts
```

## Content sources

Nothing on the site is invented. Copy, examples and numbers trace to these files in the Scalar
repository, and the source is noted next to each value in `src/lib/`:

- `README.md`: features, “What you can type” examples, shortcuts, install and update steps,
  requirements, the paste tip and the < 15 MB, offline and native claims
- `docs/brand/README.md` and `ScalarApp/App/ScalarBrand.swift`: colours, depth, the ƒ mark,
  type and motion
- `ScalarApp/Onboarding/`: the tagline, the ⌥ Space and Quick Bar demos and their timing, the
  Bode sketch and the three discipline presets
- `ScalarApp/Views/QuickModeView.swift` and `ScalarCore/Parser/MathParser.swift`: the Quick Bar layout
  and its action pills
- `Engine/`: results the README doesn't state were produced by Scalar's own engine, not by the
  website
- `.github/workflows/release.yml` and `CHANGELOG.md`: asset names, SHA-256 files, ad hoc
  signing and the Gatekeeper “Open Anyway” step
- `project.yml` and `LICENSE`: macOS 14 deployment target and the MIT License

The screenshots in `src/assets/screenshots` are copies of `docs/images` (the Inspector and
history images are crops of `workbench-showcase.png`). Some show an older version of the app; see
[SCREENSHOTS.md](./SCREENSHOTS.md).

## Licences

The site's code is part of the Scalar project. Inter (`src/assets/fonts`, used only to draw the
Open Graph images) is licensed under the SIL Open Font License; see `src/assets/fonts/OFL.txt`.
