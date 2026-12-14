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
  exponential ease-out. Interface motion (presses, menus, icons) is short and never in the way.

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
it (the hero glyph, the icons' coloured shadow), and it travels with that object: when the ƒ
pours into the Quick Bar's slot, its light shrinks with it to a small pool behind the slot. No
free-floating radial haze behind copy, and no visible ring at a glow's edge (glows and paper
masks fade on eased, many-stop gradients).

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
300svh, Workbench 380svh, statement 440svh, shortcuts 260svh) separated by free-scrolling sections with 112–160px of vertical breathing room. What's inside is not pinned: its list scrolls freely past a sticky drawing.
On phones a pinned scene's stage starts below the nav (76px), so no headline sits under it.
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

## Motion

Two kinds of motion, kept apart. **Scenes** are authored by scroll: the travelling ƒ, the pinned
demos and the windows tour move exactly as far as the visitor scrolls, on the long glass ease.
**Interface** motion answers a press or a hover, and is short enough that nobody waits for it.

### Curves and durations

- **Curves** (`globals.css`, `src/lib/motion.ts` for JS): `ease-out` (cubic-bezier(0.23, 1,
  0.32, 1)) for anything entering or answering input; `ease-in-out` (cubic-bezier(0.77, 0,
  0.175, 1)) for something already on screen moving to a new place; `ease-glass`
  (cubic-bezier(0.16, 1, 0.3, 1)) for the ƒ, scroll glides and the theme reveal. Never ease-in:
  it makes an interface feel late. Colour changes may use plain `ease`.
- **Durations** (`tokens.css`): `--dur-press` 160ms, `--dur-hover` 150ms, `--dur-enter` 220ms,
  `--dur-exit` 150ms. Interface motion stays under 300ms, and leaving is always faster than
  arriving. Scroll reveals run 500–600ms; jumps to an anchor take 0.5–1.2s, scaled by distance.

### Named Rules

**The Press Rule.** Everything pressable answers on `:active` with a scale: 0.97 for buttons and
links (`press`), 0.95 for icon buttons and chips (`press-icon`), 0.985 for wide cards. Reduce
Motion keeps it; it is feedback, not decoration.

**The Real Hover Rule.** Hover effects only apply where there is a real pointer: Tailwind's
`hover:` and every hover rule in `globals.css` sit behind `(hover: hover) and (pointer: fine)`,
so a tap on a phone never leaves a button stuck in its hover state.

**The Interruptible Rule.** Interface state changes are CSS transitions, not keyframes, so a
second click mid-way reverses from where the element is. Nothing starts from `scale(0)`: a sheet
grows from 0.96, an icon from 0.6, a callout balloon from 0.6.

**The No Loops Rule.** Nothing that stays on screen animates forever. A callout lands once;
icons stand still. The only idle motion is the ƒ's slow sway (drawn at half rate
at rest) and the blink of a text caret, as in the app.

**The One Entrance Rule.** A container reveals once (`data-reveal`, 12px up, out of a 4px blur);
its children follow with a stagger that shrinks as it goes (`--i` gives 0, 78, 133, 171ms…, never
more than 260ms), and quiet meta lines just fade (`data-reveal="fade"`).

### Patterns

- **Icon swap** (`IconSwap`): menu ↔ close and copy ↔ check cross-fade in place, scaling from 0.6
  out of a 2px blur, with the leaving icon on the faster exit.
- **Nav tuck:** the capsule narrows over 280ms while its links fade out in 120ms; on the way back
  they fade in 100ms after it starts to widen.
- **Phone menu sheet:** grows from the menu button (0.96, 6px up) and is inert while closed, so
  closing it can be interrupted and no hidden link takes focus.
- **FAQ:** an answer opens over 280ms and closes in 180ms, its text fading in just after the
  height starts.
- **Callouts:** numbered balloons land one after another, 70ms apart, starting 160ms after
  their window, so the window arrives first. A window comes in over 260ms (opacity) and 320ms
  (scale from 0.98) and leaves on the faster exit. Hovering a balloon or its note lights both.
- **Proof labels:** the statement's plate labels fade in only once the layers have spread, so a
  label never names a plate that is still stacked.
- **Live values:** the Workbench cutoff is written into the DOM by a motion value, and the hero's
  typed input re-renders only its own line, so scrolling never re-renders a whole scene.

### Accessibility and materials

- **Reduce Motion** means gentler, not nothing: scenes render still and unpinned, reveals become
  200ms fades, the menu sheet and icon swap fade without moving, and presses still scale.
- **Reduce Transparency** turns every glass surface into a solid surface with no backdrop blur.
  **Increase Contrast** does the same and strengthens edges and hairlines.
- The browser chrome follows the page: `theme-color` switches with the appearance (porcelain by
  day, graphite by night), including a manual choice that differs from the system.
- Controls are made for touch: no tap highlight, no double-tap zoom delay
  (`touch-action: manipulation`), and button labels can't be selected by a long press.

## Components

### Buttons

- **Shape:** capsule (9999px), 32/40/52px tall.
- **Primary:** graphite capsule with white text by day, white capsule with ink text by night, a
  specular top edge, and on hover a sliver of molten light rising inside it.
- **Glass:** clear Liquid Glass capsule with ink text, for the secondary action.
- **Press:** scale to 0.97 over 160ms with ease-out. The hover light only appears with a real
  pointer.

### Glass panels

- **Corner Style:** 26–32px.
- **Background:** white (day) or graphite (night) at 58–78% with 22px blur and 1.8 saturation.
- **Shadow Strategy:** the Glass shadow above.
- **Internal Padding:** 24–32px.

### Navigation

A floating glass capsule centred 16px from the top (max 780px). Scrolling down past 480px it
tucks to a 300px capsule holding just the mark and Download; links return on scroll up. On phones
the links move into a glass sheet with the System/Light/Dark control, which grows from the menu
button as its icon turns into a close mark. A sun/moon switch sits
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
stays clear and the page shows through. Its warm light is a DOM glow behind all content that
follows the glass and shrinks with it.

| Section       | The ƒ's role                                                               |
| ------------- | -------------------------------------------------------------------------- |
| Hero          | Stands on the engineering paper, then pours into the Quick Bar's slot      |
| Answers       | The lens: typed input slides in from the right and leaves it typeset       |
| Workbench     | A pen that draws the magnitude curve, then slides back to the −3 dB marker |
| What's inside | Stands on the top edge of the window being read, hopping to the next one   |
| Statement     | Sits after the full stop of the fact on stage, gliding to the next one     |
| Shortcuts     | Hops onto each key combination and presses it                              |
| Nav           | Docks into the mark                                                        |
| Finale        | Comes to rest on the app icon's plate                                      |

Without fast WebGL (software renderer or none) a sprite of the rendered glyph follows the same
route. With Reduce Motion nothing travels: each section shows a `glyph-still` image instead.

### Quick Bar (signature)

The app's floating bar at its real geometry (600 × 62, radius 24): molten ƒ in the slot, input
in the system face with an orange caret, typeset results below, action pills and the RAD|j chip.
In the hero it grows out of a single drop as ⌥ and Space press, and the ƒ's light settles into a
small pool behind the slot rather than spreading across the bar.

### Answers (the prism)

Three rows of real examples drift left through the ƒ, which stands in the middle as a lens: right
of it each row is what you type (monospace, on a recessed well), left of it the same row is
Scalar's typeset answer on raised glass. Both copies share widths, so a pill turns into its answer
as it crosses the glass. Screen readers get one plain list of the examples.

### What's inside (a parts list)

Read like an engineering drawing's parts list. On the left, the five parts in order (Quick Mode,
Plotter, The Workbench, History, Your conventions), each with its name, keys, one sentence and a
short numbered list of what's on the window, in facts from the README ("The −3 dB point, found",
"⌘ ⇧ C copies LaTeX"). On the right, a sticky drawing on the hero's engineering paper shows the
real window of the part being read (cut from the v1.1.2 screenshots with their own corner radius,
at no more than their real size). Numbered balloons with short leader lines point at the
features, as on a drawing; hovering a balloon or its line in the list lights both. The part in
the middle of the viewport is the one on the drawing; the others dim to the tertiary ink. Scroll
is never taken over: the list scrolls freely and the window crossfades. The ƒ stands on the top
edge of the window being read and hops to the next as the reader moves on.

Phones, Reduce Motion and no JavaScript get the same list with each window above its words (on
wide screens without motion, beside them), balloons included. Screen readers get each part's
words and its notes as a list, and a description of the window.

### Statement (four facts, each proved)

The four README facts, one at a time on a pinned stage, in plain words: "Your math stays on your
Mac.", "Built from Mac parts.", "{size} for the whole app." (the size and file name come live from
the latest release) and "Free. The code is on GitHub." Each headline rolls in letter by letter
(clipped, a short turn on the X axis) after the last one has rolled out; the ƒ sits after its
full stop. Beside it a Liquid Glass card plays a small proof as the visitor scrolls: the Wi‑Fi
switch turns off and an integral still answers; the C++17 engine, AppKit and SwiftUI separate as
isometric plates, each named on a leader from its corner; the .dmg downloads and its SHA-256 settles into "Verified"; a terminal clones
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
- **Do** give every pressable element a press scale, and keep interface motion under 300ms.
- **Do** render the brand icon from `brand/render` rather than redrawing it by hand.

### Don't:

- **Don't** add radial colour haze behind copy; light needs a glass source.
- **Don't** use gradient text, eyebrow labels, emoji icons or identical card grids.
- **Don't** nest glass in glass; inner chips use the flat `glass-chip` treatment.
- **Don't** add a second accent hue.
- **Don't** loop an animation on anything that stays on screen, or use ease-in for interface
  motion.
