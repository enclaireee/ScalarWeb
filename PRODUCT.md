# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anyone who does math on a Mac (confirmed): students, engineers, scientists and people who just
need an exact answer mid-task. They are in the middle of something else (a homework PDF, a
spreadsheet, a circuit, a lab report) and want a result without opening a heavy tool. The website
has to win them over in seconds and get the app onto their Mac.

## Product Purpose

Scalar is a free, open-source macOS app for symbolic math and engineering. Press ⌥ Space from any
app, type math the way you would write it, and the answer appears as you type: exact forms,
decimals, plots. When one line isn't enough, ⌘ ↩ expands it into the Workbench, a scratchpad with
live variables, plots and history.

The website presents the brand and gets people to download the app with as little friction as
possible: `/` (home), `/download` (latest release, checksum, install steps) and `/changelog`.

## Positioning

A Spotlight-style math bar that knows calculus, linear algebra and electrical engineering, runs
entirely on the Mac (offline, native, under 15 MB) and is free and open source. Results are
symbolic and exact, not just numeric.

## Operating Context

Visitors arrive from GitHub, search, or a friend's link, usually on a Mac (sometimes on a phone, to
send themselves the link). Release data (version, size, SHA-256) comes live from the GitHub API
for `enclaireee/Scalar`; the changelog is `CHANGELOG.md` from the same repository.

## Capabilities and Constraints

- Quick Mode (⌥ Space, customizable): live "Interpreted as" preview, exact and decimal results,
  context action pills on ⌘ 1–3, inline 2D and Bode plots with −3 dB markers.
- The Workbench (⌘ ↩): sheets (⌘ T), cascading variables, custom functions, comments, Result
  Inspector, searchable history.
- Plotter: 2D with roots and extrema, Bode magnitude and phase, pole-zero maps.
- Conventions: RAD/DEG, j or i, SI prefixes, parallel operator `||`, number formats.
- Requirements: macOS 14 or later, Apple Silicon (arm64 releases); Intel Macs build from source.
  Liquid Glass appears on macOS 26.
- Release assets are named `Scalar-<version>-arm64.dmg` / `.zip` with `.sha256` sidecars, ad hoc
  signed (Gatekeeper "Open Anyway" step on first launch).
- Stack: Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS v4, Motion, KaTeX
  rendered on the server, deployed on Vercel.

## Brand Commitments

- The name stays **Scalar** (confirmed during the 2026 rebrand).
- The rebrand is a replacement visual identity for the website first and then the macOS app:
  minimal, 3D Liquid Glass, native Mac (the user's words: "minimalistic, new 3d liquid glass
  native mac app branding").
- Voice: short, plain, confident. Show the product working first ("don't make it too wordy, show
  not tell"), then tell briefly: a plain sentence of explanation is welcome where a visitor would
  otherwise have to guess (what Scalar is, what each part does, what a fact means). The home page
  has a short description in the hero, a "What's inside" tour of the app's real windows, a note under each
  statement line and a questions section.

## Evidence on Hand

- Every example input and result in `src/lib/examples.ts`, traced to the Scalar README and to
  results produced by Scalar's own engine.
- Facts from the README: 100% offline, no account, native (AppKit, SwiftUI, C++17 engine, zero
  Electron, zero WebKit), under 15 MB, MIT License, SHA-256 verified updates.
- The welcome tour's RC filter: R = 4.7k, C = 100n, −3 dB cutoff at ≈ 338.6 Hz.
- No testimonials, user counts, press or benchmarks exist. Do not invent them.
- The v1.1.2 screenshots in the Scalar repository's docs/images carry the new brand; "What's
  inside" uses them (see SCREENSHOTS.md). The demos above it stay live replicas.

## Product Principles

1. Show it working. A demo beats a sentence.
2. One keystroke away: speed and lightness are the product.
3. Nothing invented: every number and claim traces to the app or its repository.
4. Native and private: it is a real Mac app that never needs the network to do math.

## Accessibility & Inclusion

WCAG 2.1 AA contrast in light and dark, full keyboard access, visible focus, and every animation
respects Reduce Motion (content is visible without motion).
