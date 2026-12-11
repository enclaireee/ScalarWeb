# Scalar brand

The identity the website uses, and how to carry it into the macOS app. The full system (tokens,
type, depth, components, rules) is in [DESIGN.md](../DESIGN.md).

## The idea

Scalar is a drop of liquid glass that answers. The ƒ mark is poured in molten glass (amber at
the top of each stroke, orange through the body, ember where it pools) and everything around it
stays neutral: porcelain by day, graphite by night. Orange is the only colour, and it always
reads as glass, light or a stroke, never as a large flat fill.

## Files

| File                     | What it is                                                                   |
| ------------------------ | ---------------------------------------------------------------------------- |
| `scalar-icon-light.png`  | App icon, 1024 px, porcelain plate (the default icon)                        |
| `scalar-icon-dark.png`   | App icon, 1024 px, graphite plate (dark appearance, social cards)            |
| `scalar-plate-light.png` | The porcelain plate alone, 512 px, for the site's finale (the ƒ lands on it) |
| `scalar-plate-dark.png`  | The graphite plate alone, 512 px                                             |
| `render/render.html`     | The three.js scene: squircle plate, glass ƒ, its shadow and caustic          |
| `render/glyph.mjs`       | ƒ geometry (from `docs/brand/app-icon.svg`) and the glass materials          |
| `render/render.mjs`      | Renders both PNGs with headless Chromium                                     |

The site uses copies in `src/assets/brand/`, `src/app/apple-icon.png` (180 px) and a flat
vector favicon, `src/app/icon.svg`.

### Rendering the icon again

Needs Playwright with its Chromium (WebGL runs on SwiftShader, so no GPU is needed).

```bash
node brand/render/render.mjs
```

`VARIANTS=dark` renders one plate, `SIZE=2048` a larger file. `PLATE=1 SIZE=512` renders the
plates without the ƒ (`scalar-plate-*.png`). Copy the results into
`src/assets/brand/` when they change.

## Palette

| Role                       | Light                             | Dark                              | Use                                              |
| -------------------------- | --------------------------------- | --------------------------------- | ------------------------------------------------ |
| Molten amber               | `#FFC21A`                         | `#FFC21A`                         | Lit end of the glass gradient                    |
| Molten orange (accent)     | `#FF6A10`                         | `#FF6A10`                         | Strokes, carets, focus, selection, plot curves   |
| Molten ember               | `#E8261A`                         | `#E8261A`                         | Pooled end of the glass gradient                 |
| Accent text                | `#B93C0A`                         | `#FF8A3D`                         | The only orange for text and links (AA contrast) |
| Ground                     | `#F4F5F7`                         | `#0B0C0E`                         | Window and page background                       |
| Surface                    | `#FFFFFF`                         | `#17181C`                         | Raised surfaces                                  |
| Ink / secondary / tertiary | `#0E0F13` / `#50545E` / `#686D78` | `#F2F3F5` / `#A6AAB3` / `#8A8E98` | Text                                             |

## Applying it to the app

The website is done first; these are the steps for the Mac app.

1. **App icon.** Replace `docs/brand/app-icon.svg` and the `AppIcon` asset with the glass icon.
   For macOS 26, build it in Icon Composer from two layers so the system draws the Liquid Glass
   itself: a neutral plate (light `#FFFFFF` → `#E7E9EE`, dark `#2A2C33` → `#0B0C0E`) and the ƒ
   strokes from `app-icon.svg` filled with the amber → orange → ember gradient. For earlier
   macOS versions, use `scalar-icon-light.png` and `scalar-icon-dark.png` directly.
2. **Accent colour.** Set the `AccentColor` asset to Molten orange (`#FF6A10`) in both
   appearances, and use Accent text (`#B93C0A` / `#FF8A3D`) wherever orange sets text.
   This replaces Scalar Blue.
3. **The ƒ mark.** In the Quick Bar, the menu bar and onboarding, fill `ScalarGlyph` with the
   molten gradient (vertical, amber at the top to ember at the bottom). In the menu bar keep it a
   template image so macOS tints it.
4. **Surfaces.** Keep the Quick Bar and Workbench on system Liquid Glass with neutral tints; the
   brand canvas colours become the ground colours above. No blue tint on glass.
5. **Plots.** Draw the primary curve with the molten gradient (amber → ember along x) and
   secondary curves in the secondary ink.
6. **Type.** The app keeps SF Pro: Funnel Display and Funnel Sans are for the website and
   marketing images.
