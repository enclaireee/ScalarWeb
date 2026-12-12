---
name: Scalar
description: Math, one keystroke away. A drop of liquid glass that answers.
colors:
  porcelain: "#f4f5f7"
  surface: "#ffffff"
  sunken: "#eceef1"
  ink: "#0e0f13"
  ink-secondary: "#50545e"
  ink-tertiary: "#686d78"
  graphite: "#0b0c0e"
  graphite-surface: "#17181c"
  ink-night: "#f2f3f5"
  ink-night-secondary: "#a6aab3"
  molten-amber: "#ffc21a"
  molten-orange: "#ff6a10"
  molten-ember: "#e8261a"
  accent-text: "#b93c0a"
  accent-text-night: "#ff8a3d"
typography:
  display:
    fontFamily: "Funnel Display, -apple-system, SF Pro Display, sans-serif"
    fontSize: "clamp(40px, 5.2vw, 80px)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.042em"
  headline:
    fontFamily: "Funnel Display, -apple-system, SF Pro Display, sans-serif"
    fontSize: "clamp(44px, 7vw, 96px)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Funnel Display, -apple-system, SF Pro Display, sans-serif"
    fontSize: "clamp(30px, 3.6vw, 44px)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Funnel Sans, -apple-system, SF Pro Text, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "-apple-system, SF Pro Text, Funnel Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  key: "0.32em"
  field: "12px"
  well: "18px"
  bar: "24px"
  panel: "30px"
  capsule: "9999px"
spacing:
  section: "160px"
  section-compact: "112px"
  gutter: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.capsule}"
    height: "52px"
    padding: "0 28px"
  button-primary-night:
    backgroundColor: "{colors.ink-night}"
    textColor: "{colors.ink}"
    rounded: "{rounded.capsule}"
    height: "52px"
    padding: "0 28px"
  button-glass:
    textColor: "{colors.ink}"
    rounded: "{rounded.capsule}"
    height: "52px"
    padding: "0 28px"
  panel-glass:
    rounded: "{rounded.panel}"
    padding: "32px"
  quick-bar:
    rounded: "{rounded.bar}"
    height: "62px"
    width: "600px"
  keycap:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
---

# Design System: Scalar

## Overview

**Creative North Star: "The Molten Drop"**

Scalar is a single drop of liquid glass that answers. Everything around it is quiet porcelain by
day and graphite by night, so the only colour on any screen is the molten glass itself: amber at
the top of a stroke, orange through the body, ember where it pools. The glass is real (three.js
transmission, refraction, dispersion), and the interface around it borrows macOS Liquid Glass:
clear capsules and squircles that blur and saturate what passes behind them, lit by a bright rim
on top.

The site shows instead of telling. Headlines are short declaratives set huge in Funnel Display;
the product proves itself through replicas of its own surfaces (the Quick Bar, the Workbench, its
Bode plots) driven by the visitor's scroll. Each demo is followed by a short, plain explanation
in Funnel Sans: a sentence or two per idea, never a wall of text.

The drop travels. One glass ƒ crosses the whole home page and has a job in every section, so the
page reads as one continuous object rather than a stack of demos: it stands in the hero, pours
into the Quick Bar's slot, becomes the lens between typed input and answer, draws the Bode curve
like a pen and finds its −3 dB point, stands on each window of the tour, sits after each fact like
its full stop, presses the shortcuts, docks in the nav as the mark, and comes to rest on the app icon at the
close. See [The travelling ƒ](#the-travelling-ƒ).

**Key Characteristics:**

- One colour, used as material: molten glass, never a flat brand fill on large areas.
- Neutral grounds that follow the system appearance (porcelain #f4f5f7, graphite #0b0c0e).
- Liquid Glass surfaces: translucent, blurred, rimmed, softly shadowed.
- Huge, tight Funnel Display headlines; Funnel Sans for reading; the Mac's own face inside app
  replicas.
- Motion is scroll-authored and physical: things fly, press, grow and settle with a long
  exponential ease-out.

## Colors

Porcelain and graphite under one warm light, with molten glass as the only hue.

### Primary

- **Molten Orange** (`molten-orange`): the body of the glass. Plot strokes, carets, focus rings,
  selection tint, the light a drop throws. Graphics only; it fails text contrast on porcelain.
- **Molten Amber** (`molten-amber`): the cool, lit end of the glass gradient (tops of strokes,
  the start of plot curves).
- **Molten Ember** (`molten-ember`): the deep, pooled end of the gradient (feet of strokes, the
  tail of plot curves).
- **Kiln Text** (`accent-text`, `accent-text-night` at night): the one orange that may set text
  and links (5.2:1 on porcelain, 8.3:1 on graphite).

### Neutral

- **Porcelain** (`porcelain`): the day ground for every page.
- **Paper White** (`surface`): raised surfaces and the light glass tint.
- **Sunken Porcelain** (`sunken`): wells for code, checksums and illustrations.
- **Ink** (`ink`, 17.6:1): headlines, body emphasis and the day primary button.
- **Graphite Grey** (`ink-secondary`, 7.0:1): body copy.
- **Slate** (`ink-tertiary`, 4.8:1): meta lines, axis labels, line numbers.
- **Graphite** (`graphite`) with `graphite-surface`, `ink-night` and `ink-night-secondary`: the
  night appearance, mirrored role for role.

### Named Rules

**The One Material Rule.** Orange appears as glass, light, a stroke or a caret, never as a large
flat fill. A screen without the molten glass on it should be fully neutral.

**The Light Has a Source Rule.** Warm light on the ground only exists where a glass object casts
it (the hero glyph, the icons' coloured shadow). No free-floating radial haze behind copy.

## Typography

**Display Font:** Funnel Display (with -apple-system, SF Pro Display)
**Body Font:** Funnel Sans (with -apple-system, SF Pro Text)
**Label/Mono Font:** the Mac system face for app replicas and keycaps; ui-monospace / SF Mono for
code and the Workbench scratchpad

**Character:** Funnel Display's soft, rounded geometry at semibold and very tight tracking reads
like the glass glyph itself: smooth, heavy, poured. Funnel Sans keeps body copy calm and modern.

### Hierarchy

- **Display** (600, clamp(40px, 5.2vw, 80px), 0.95, -0.042em): the hero's promise, "Math, one
  keystroke away.", set on two lines bottom left under the glyph.
- **Headline** (600, clamp(44px, 7vw, 96px), 0.98, -0.04em): one per section ("Type it the way
  you'd write it."). The statement facts go to 88px (-0.045em), one at a time.
- **Title** (600, clamp(30px, 3.6vw, 44px), 1.1, -0.03em): sub-sections on /download, the keys
  row, changelog versions.
- **Body** (400, 17px, 1.6): ink-secondary, max ~62–68ch, `text-wrap: pretty`.
- **Label** (500, 13–15px, system face): pills, tabs, meta lines, axis ticks.

### Named Rules

**The One Line Rule.** A section says one thing, in one headline, usually under eight words. If it
needs a paragraph, show it instead.

## Layout

Full-bleed, centred stages. The home page is a sequence of pinned scroll scenes (hero 420svh, answers
300svh, Workbench 380svh, What's inside 640svh, statement 440svh, shortcuts 260svh) separated by free-scrolling sections with 112–160px of vertical breathing room.
Content columns cap at 960–1180px; reading text caps at ~68ch. On phones every scene keeps the
same story at full width with 12–24px gutters; the glass replicas scale by container units
(`.qb` sizes in units of `min(1px, 100cqi/600)`).

Without JavaScript the pinned scenes collapse to their finished state at natural height; with
Reduce Motion they render still, unpinned, and each section shows a still ƒ where the travelling
one would stop.

## Elevation & Depth

Depth is physical: translucent layers over the ground, lit from above. Glass carries a bright inner
rim (1px top highlight), a hairline edge, a faint bottom shade and a two-part shadow (a tight
contact shadow and a long soft drop). Raised keys have a real side. Nothing else casts shadows.

### Shadow Vocabulary

- **Glass** (`inset 0 1px 0 rim, inset 0 -1px 1px shade, inset 0 0 0 0.5px edge, 0 1px 2px near, 0 22px 60px -18px far`):
  every Liquid Glass surface.
- **Action** (`inset 0 1px 0 action-rim, 0 1px 2px near, 0 10px 28px -10px far`): the primary
  capsule.
- **Key side** (`0 0.14em 0 key-side`, collapsing to 0.03em when pressed): keycaps.
- **Cast light** (`drop-shadow(0 36px 48px rgba(255,106,16,0.32))`): an app icon throwing its own
  orange light.

### Named Rules

**The Glass Over Something Rule.** Glass only goes where something passes behind it (scrolling
content, the hero scene, other rows). On a flat empty ground use a plain surface instead.

## Shapes

Continuous, Mac-like curvature everywhere: full capsules for buttons, pills and the nav; 24px for
the Quick Bar; 26–32px for large panels and windows; 18–22px for wells; squircle app icons. No
sharp corners, no side-stripe borders. Dividers are 1px hairlines in `line`.

## Components

### Buttons

- **Shape:** capsule (9999px), 32/40/52px tall.
- **Primary:** graphite capsule with white text by day, white capsule with ink text by night, a
  specular top edge, and on hover a sliver of molten light rising inside it.
- **Glass:** clear Liquid Glass capsule with ink text, for the secondary action.
- **Press:** scale to 0.97 with the glass ease.

### Glass panels

- **Corner Style:** 26–32px.
- **Background:** white (day) or graphite (night) at 58–78% with 22px blur and 1.8 saturation.
- **Shadow Strategy:** the Glass shadow above.
- **Internal Padding:** 24–32px.

### Navigation

A floating glass capsule centred 16px from the top (max 780px). Scrolling down past 480px it
tucks to a 300px capsule holding just the mark and Download; links return on scroll up. On phones
the links move into a glass sheet with the System/Light/Dark control. A sun/moon switch sits
beside Download at every width (the moon by day, the sun by night): the new appearance spreads
from it as a circle (a View Transition on the root, 620ms, ease-glass), instantly with Reduce
Motion.

### Hero

The glass ƒ alone, centred in the room between the nav and the caption row, standing at the origin
of faint engineering paper (24px squares, a heavier line every fifth, the two axes through the
glyph, fading out in an ellipse). The glass refracts the paper and casts a soft orange shadow on
it; that is the only warm light on the ground. The caption row sits on the 1180px grid at the
bottom: the promise bottom left; the description, Download, "Try it ⌥ Space" (jumps to the Quick
Bar demo) and the release line bottom right. Phones stack the caption under the glyph. No
wordmark (the nav carries the name) and no haze.

### The travelling ƒ

One glass ƒ, drawn by one fixed transparent WebGL canvas above the page and below the nav
(`src/components/glyph/`). The canvas covers only the glyph's box, not the viewport (the camera
renders that part of the full view with a view offset), and a glass at rest is drawn at half rate. Each section marks where the ƒ goes with `data-glyph` anchors; the
journey (`journey.ts`) gives every section a stop with a scroll range and a pose read from those
anchors' live positions, and between stops the ƒ travels on a short arc with one full turn,
scaling in log space so it never looks like it is zooming. The backdrop behind the glass is drawn
only into its transmission buffer, so it refracts the ground, paper and light while the canvas
stays clear and the page shows through. Its warm light is a DOM glow behind all content.

| Section       | The ƒ's role                                                               |
| ------------- | -------------------------------------------------------------------------- |
| Hero          | Stands on the engineering paper, then pours into the Quick Bar's slot      |
| Answers       | The lens: typed input slides in from the right and leaves it typeset       |
| Workbench     | A pen that draws the magnitude curve, then slides back to the −3 dB marker |
| What's inside | Stands on the title, then on the top edge of the window in focus           |
| Statement     | Sits after the full stop of the fact on stage, gliding to the next one     |
| Shortcuts     | Hops onto each key combination and presses it                              |
| Nav           | Docks into the mark                                                        |
| Finale        | Comes to rest on the app icon's plate                                      |

Without fast WebGL (software renderer or none) a sprite of the rendered glyph follows the same
route. With Reduce Motion nothing travels: each section shows a `glyph-still` image instead.

### Quick Bar (signature)

The app's floating bar at its real geometry (600 × 62, radius 24): molten ƒ in the slot, input
in the system face with an orange caret, typeset results below, action pills and the RAD|j chip.
In the hero it grows out of a single drop as ⌥ and Space press.

### Answers (the prism)

Three rows of real examples drift left through the ƒ, which stands in the middle as a lens: right
of it each row is what you type (monospace, on a recessed well), left of it the same row is
Scalar's typeset answer on raised glass. Both copies share widths, so a pill turns into its answer
as it crosses the glass. Screen readers get one plain list of the examples.

### What's inside (a flight through the windows)

The app's real windows (Quick Bar, Bode plot, Workbench, History, Settings), cut from the v1.1.2
screenshots with their own corner radius, stacked in depth behind a Liquid Glass title slab. The
section pins and scrolling flies the camera through the stack: the slab lifts away and the window
in front grows past the camera as the next one comes forward out of the haze (depth reads as
scale, blur and a little dimming; faded windows leave the render tree). While a window is in
focus, molten callouts land on its features one after another, each a dot with a glass label
whose words are facts from the README ("The −3 dB point, found", "⌘ ⇧ C copies LaTeX"). The
chapter's name, keys and one sentence sit on a glass caption beside it (below it on phones). A
Liquid Glass tab bar at the bottom names the five windows; a lens slides between tabs with a
stretch on its leading edge and magnifies the label under it, and each tab glides to its window.
The ƒ stands on the slab, then on the top edge of the window in focus. Phones move a callout's
label to another side or drop it where the window is too small. Reduce Motion and no JavaScript
get a still list of the same windows with their callouts.

### Statement (four facts, each proved)

The four README facts, one at a time on a pinned stage, in plain words: "Your math stays on your
Mac.", "Built from Mac parts.", "{size} for the whole app." (the size and file name come live from
the latest release) and "Free. The code is on GitHub." Each headline rolls in letter by letter
(clipped, a short turn on the X axis) after the last one has rolled out; the ƒ sits after its
full stop. Beside it a Liquid Glass card plays a small proof as the visitor scrolls: the Wi‑Fi
switch turns off and an integral still answers; the C++17 engine, AppKit and SwiftUI separate as
isometric plates; the .dmg downloads and its SHA-256 settles into "Verified"; a terminal clones
the repository and offers the licence and source links. A molten sweep crosses the card at each
change and four short strokes under the copy fill as the facts are read. Reduce Motion and no
JavaScript get the four facts as a still list with each proof at its end state.

### Keycaps

Glass-topped keys with a real side, sized by their legend (2.5em tall); scroll can press them.
In the shortcuts section the ƒ lands on each combination in turn and its keys sink under it.

### Workbench window

A glass window with neutral traffic lights, sheet tabs, a numbered scratchpad (monospace, the
result column typeset with KaTeX) and a Bode plot whose magnitude stroke runs amber → ember.

## Do's and Don'ts

### Do:

- **Do** keep porcelain/graphite neutral and let the molten glass be the only colour.
- **Do** set orange text in `accent-text`, never in `molten-orange`.
- **Do** keep headlines to one short line in Funnel Display at 600 with negative tracking.
- **Do** show the product through replicas of its own surfaces, driven by scroll.
- **Do** honour Reduce Motion with a still, unpinned version of every scene.
- **Do** render the brand icon from `brand/render` rather than redrawing it by hand.

### Don't:

- **Don't** add radial colour haze behind copy; light needs a glass source.
- **Don't** use gradient text, eyebrow labels, emoji icons or identical card grids.
- **Don't** nest glass in glass; inner chips use the flat `glass-chip` treatment.
- **Don't** add a second accent hue.
