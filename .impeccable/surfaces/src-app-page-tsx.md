---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/download/page.tsx", "src/app/changelog/page.tsx"]
---

# Home page (/)

- Scope: the home page, plus the shared nav and footer it introduces; /download and /changelog inherit the world in Operate/Read register.
- Mode: Persuade.
- Audience: anyone who does math on a Mac (confirmed).
- Job: make Scalar desirable in seconds and get the DMG downloaded.
- Proof on hand: real Quick Bar examples and engine results (src/lib/examples.ts), the welcome tour's RC filter (R = 4.7k, C = 100n, fc ≈ 338.6 Hz), README facts. No testimonials, counts or benchmarks.
- Constraints: release data from GitHub with graceful fallback; Reduce Motion shows everything without motion; light and dark appearances; KaTeX stays server-rendered.

## Direction contract

THESIS: Scalar is a drop of liquid glass that answers. The page shows the app working at real scale, driven by the visitor's own scroll, and refuses the category's screenshot-and-feature-list page and its dark-launcher-with-neon twin.

OWN-WORLD: Porcelain white (graphite at night) under one warm light. The only colour is molten glass: amber to orange to ember, living in the 3D glass ƒ, the caret, the plot trace and the light it casts. UI is clear Liquid Glass: capsules, squircles, specular top rims, soft offset shadows, no borders. Funnel Display for words, KaTeX for math.

STORY: The visitor sees the glass ƒ, scrolls, watches ⌥ Space summon the Quick Bar and an integral answer itself; then the same ƒ carries the page: it becomes the lens that turns typed input into answers, the pen that draws a Bode plot to its −3 dB point while a Workbench recomputes as R changes, stands on each of the app's real windows, walks beside the facts, presses each shortcut, docks in the nav, and lands on the app icon by the download button.

FIRST VIEWPORT: Full-bleed porcelain stage. The live 3D glass ƒ, about 46vh tall, centred, turning slowly with the pointer and casting an orange caustic. "Scalar" in Funnel Display at about 120px beneath, one line "Math, one keystroke away.", then a graphite "Download for Mac" capsule with version, size and requirements under it. The floating glass nav sits on top.

FORM: seed: none (pinned) "minimalistic, new 3d liquid glass native mac app branding" and "professional animations and wow factor when you scroll through that tells the user that my product is worthy, dont make it too wordy, show not tell".

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Signature interaction

A pinned stage: the 3D ƒ shrinks into the Quick Bar's icon slot while ⌥ and Space press, the glass capsule grows out of it, and the visitor's scroll types `int_0^pi sin(x) dx` letter by letter until the answer 2 appears.

## Travelling ƒ (remake, 2026-12)

One persistent glass ƒ, one fixed canvas, with a role in every section after the hero (see DESIGN.md, "The travelling ƒ"). The hero and Quick Bar story are unchanged; answers, Workbench, What's inside, statement, shortcuts and finale were redesigned around it. Reduce Motion shows a still ƒ per section; no JavaScript collapses every pinned stage.

## What's inside and statement revamp (2026-12)

What's inside became a pinned flight through the app's real windows under a Liquid Glass title slab, with molten callouts on each window and a glass tab bar with a sliding lens. The statement became one fact at a time in plain words, each with a small proof played on a glass card (Wi‑Fi off, the native stack, the download and its SHA-256, the source). Both keep a still list for Reduce Motion and no JavaScript. See DESIGN.md for the details.

## Open decisions

- The macOS app adopts the icon and palette later (brand/ holds the renders and notes).
