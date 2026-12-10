# Outdated screenshots

The redesigned site no longer shows screenshots: it uses live replicas of the Quick Bar and the
Workbench instead. The screenshots in the Scalar repository's `docs/images` (used by its README)
were taken before Scalar 1.1.0 and 1.1.1 changed the app's look, and the new brand (molten glass
on porcelain and graphite, see [DESIGN.md](./DESIGN.md)) will change it again. Retake them once
the app carries the new identity (see [brand/README.md](./brand/README.md)).

Differences are measured against the current source (`ScalarApp/`) and `CHANGELOG.md`.

| Screenshot               | What's out of date                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero-quick-mode.png`    | The Quick Bar shows the generic `f(x)` symbol, which 1.1.1 replaced with the Scalar ƒ mark. The action row shows Plot 2D, Factor and Derivative as plain text buttons; the Quick Bar now shows glass capsule pills, and for an equation like this one the parser currently suggests only Plot.                                                                                                           |
| `bode-quick-plot.png`    | Same `f(x)` symbol, and the glass has none of 1.1.1's Scalar Blue tint. The result reads `100000 / (47s + 100000)`; the engine built from the current source returns `1 / (47s/100000 + 1)` for the same input.                                                                                                                                                                                          |
| `workbench-showcase.png` | The selected line, plot tab and toolbar buttons use macOS system blue; since 1.1.1 Scalar Blue is the app's accent colour, and the Workbench has the brand canvas colour and raised cards. Line 5 reads `H(s) = 1 / (1 + s*R*C` with the closing parenthesis missing. `workbench-inspector.png` and `workbench-history.png` in `src/assets/screenshots` are crops of this image, so retake them with it. |
| `settings-showcase.png`  | Shows the old toolbar-tab Settings window, with an `f(x)` icon on the Math & EE tab. Since 1.1.0 Settings has a sidebar with a searchable Reference tab, and since 1.1.1 the sidebar shows the app icon and version.                                                                                                                                                                                     |

`app-icon.png` is the old flat icon; replace it with the glass renders in [brand/](./brand).

## Retaking them

- Take each in light and dark, with the new accent and icon in place.
- Keep the same sizes if possible (`hero-quick-mode` 1440 × 725, `bode-quick-plot` 1440 × 1062,
  `workbench-showcase` 1800 × 1205, `settings-showcase` 1440 × 1330).
