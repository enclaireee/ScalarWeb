# Scalar website

The website for [Scalar](https://github.com/enclaireee/Scalar), the open-source macOS app for
symbolic math and engineering. It has two jobs: to present the brand, and to get people to
download the app with as little friction as possible.

- `/`: the home page, told in scroll and carried by one live 3D glass ƒ that travels through
  every section: it flies into the Quick Bar as ⌥ and Space press, turns typed input into answers
  as a lens, draws a Workbench's Bode plot and finds its −3 dB point, stands on each of the app's
  real windows in a 3D fly-through, walks beside the facts, presses the shortcuts, and lands on
  the app icon at the download close
- `/download`: the latest release with size and SHA-256, requirements, install steps (including
  the Gatekeeper “Open Anyway” step), checksum verification, updating and building from source
- `/changelog`: `CHANGELOG.md` from the Scalar repository, rendered with version anchors

Every claim, number and shortcut on the site comes from the Scalar repository. See
[Content sources](#content-sources). The visual identity (palette, type, the glass ƒ icon) is
new; it is documented in [DESIGN.md](./DESIGN.md), and [brand/](./brand) holds the icon
renderer and notes for applying it to the app.

## Stack

- Next.js 16 (App Router, Cache Components, Turbopack) and React 19, in strict TypeScript.
  Pages are Server Components. Client code is limited to the travelling ƒ and the scroll scenes (hero,
  answers, Workbench, what's inside, statement, shortcuts), copy buttons, the nav and the theme controls (a light/dark switch in the
  header that reveals the new appearance with a View Transition, and System/Light/Dark in the
  phone menu).
- three.js for the travelling glass ƒ (`src/components/glyph/glass-scene.ts`), drawn on one
  fixed transparent canvas over the page and steered by `src/components/glyph/journey.ts`: a physical
  transmission material with dispersion and attenuation, lit by a `RoomEnvironment`, in front of
  a backdrop shader that paints the page ground, the glass's light and the engineering paper it
  stands on (24px squares, a heavier line every fifth, axes through the glyph), so the glyph
  refracts the grid, and casts its own soft orange shadow onto it. CSS draws the same paper
  (`.hero-paper`) until the scene paints. It is loaded after hydration, paused off screen, and
  skipped on software WebGL (the rendered glyph, `src/assets/brand/scalar-glyph-3d.png`, stands
  in, following the same route). Add `?software-gl` to the URL to force
  it, for headless screenshots.
- Tailwind CSS v4. The brand tokens live in `src/styles/tokens.css` as CSS variables; the
  Liquid Glass utilities (`glass`, `glass-chip`), buttons and keycaps are in
  `src/app/globals.css`.
- Motion (`motion/react`) through `LazyMotion` and `m`: every scroll scene is driven by
  `useScroll` progress. Lenis (`src/components/motion/SmoothScroll.tsx`) glides wheel scrolling
  on Motion's frame loop, so the scenes move continuously instead of in wheel-notch steps; touch
  scrolling stays native and Reduce Motion turns it off. Reduce Motion gets a still, unpinned version of each scene, and without
  JavaScript the scenes show their finished state.
- KaTeX, rendered on the server with `katex.renderToString` (HTML and MathML output). No math
  is typeset in the browser.
- `next/font` (Funnel Display and Funnel Sans), `next/image` and `next/og` (Open Graph
  images).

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

The build downloads Funnel Display and Funnel Sans from Google Fonts once (`next/font` then serves it from the site) and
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
    brand/             ƒ mark and the rendered app icon
    glyph/             The travelling ƒ: glass scene (three.js), its route and the conductor
    hero/              The pinned ⌥ Space → Quick Bar story
    answers/           The prism: typed inputs drift through the ƒ and leave as answers
    workbench/         The Workbench window, its scratchpad and the live Bode plot
    download/          Download card, platform note, install steps
    changelog/         Inline Markdown renderer
    inside/            "What's inside": the app's windows as a 3D stack the scroll flies through
    sections/          Nav, statement, shortcuts, finale, footer, theme toggle
    motion/            Motion provider, scroll reveals, shared hooks
    math/              Server-rendered KaTeX
    ui/                Buttons, keycaps, icons, code block, copy button
  lib/                 Site facts, examples, shortcuts, GitHub and changelog data, JSON-LD
  styles/tokens.css    Brand tokens (light and dark)
  assets/              The rendered icons and the Open Graph fonts
brand/                 Icon renderer (three.js) and its 1024 px renders
DESIGN.md              The design system: tokens, type, depth, components, rules
PRODUCT.md             Who the site is for and what it must do
```

## Content sources

Nothing on the site is invented. Copy, examples and numbers trace to these files in the Scalar
repository, and the source is noted next to each value in `src/lib/`:

- `README.md`: features, “What you can type” examples, shortcuts, install and update steps,
  requirements, the paste tip and the < 15 MB, offline and native claims
- `docs/brand/app-icon.svg` (and `ScalarGlyph` in `ScalarApp/App/ScalarBrand.swift`), via
  `src/lib/glyph.ts`: the ƒ mark's two strokes, which the new glass icon is built from
- `ScalarApp/Onboarding/`: the tagline, the ⌥ Space and Quick Bar demos and their timing, the
  Bode sketch and the three discipline presets
- `ScalarApp/Views/QuickModeView.swift` and `ScalarCore/Parser/MathParser.swift`: the Quick Bar layout
  and its action pills
- `Engine/`: results the README doesn't state were produced by Scalar's own engine, not by the
  website
- `.github/workflows/release.yml` and `CHANGELOG.md`: asset names, SHA-256 files, ad hoc
  signing and the Gatekeeper “Open Anyway” step
- `project.yml` and `LICENSE`: macOS 14 deployment target and the MIT License

The demos (hero, answers, Workbench) are live replicas of the app's own surfaces. "What's inside"
uses the app's real windows: the v1.1.2 screenshots from the Scalar repository's `docs/images`,
cut out of their backdrop, and its rendered glass ƒ. See [SCREENSHOTS.md](./SCREENSHOTS.md).

## Licences

The site's code is part of the Scalar project. Funnel Display and Funnel Sans (served by
`next/font`, and in `src/assets/fonts` to draw the Open Graph images) are licensed under the SIL
Open Font License; see `src/assets/fonts/OFL.txt`.
