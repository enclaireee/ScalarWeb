# Outdated screenshots

The site uses the screenshots from the Scalar repository's `docs/images` (copied into
`src/assets/screenshots`). Several of them were taken before Scalar 1.1.0 and 1.1.1 changed the
app's look, so they no longer match what people get when they download Scalar. Retaking them
would make the README and this site accurate again.

Differences are measured against the current source (`ScalarApp/`) and `CHANGELOG.md`.

| Screenshot               | Used on the site                                                                 | What's out of date                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero-quick-mode.png`    | No (the home page has a live replica instead)                                    | The Quick Bar shows the generic `f(x)` symbol, which 1.1.1 replaced with the Scalar ƒ mark. The action row shows Plot 2D, Factor and Derivative as plain text buttons; the Quick Bar now shows glass capsule pills, and for an equation like this one the parser currently suggests only Plot.                                                                                                           |
| `bode-quick-plot.png`    | Features → Quick Mode                                                            | Same `f(x)` symbol, and the glass has none of 1.1.1's Scalar Blue tint. The result reads `100000 / (47s + 100000)`; the engine built from the current source returns `1 / (47s/100000 + 1)` for the same input.                                                                                                                                                                                          |
| `workbench-showcase.png` | Features → The Workbench, plus the Result Inspector and Searchable history crops | The selected line, plot tab and toolbar buttons use macOS system blue; since 1.1.1 Scalar Blue is the app's accent colour, and the Workbench has the brand canvas colour and raised cards. Line 5 reads `H(s) = 1 / (1 + s*R*C` with the closing parenthesis missing. `workbench-inspector.png` and `workbench-history.png` in `src/assets/screenshots` are crops of this image, so retake them with it. |
| `settings-showcase.png`  | Features → Tailored to how you work                                              | Shows the old toolbar-tab Settings window, with an `f(x)` icon on the Math & EE tab. Since 1.1.0 Settings has a sidebar with a searchable Reference tab, and since 1.1.1 the sidebar shows the app icon and version.                                                                                                                                                                                     |

`app-icon.png` is current.

## Retaking them

- Light and dark both work on the site; the current images are all dark, which reads well inside
  the site's raised frames in either theme.
- Keep the same sizes if possible (`hero-quick-mode` 1440 × 725, `bode-quick-plot` 1440 × 1062,
  `workbench-showcase` 1800 × 1205, `settings-showcase` 1440 × 1330) so the layouts don't need
  to change.
- After replacing a file in `docs/images`, copy it to `website/src/assets/screenshots`, regenerate
  the two Workbench crops, and update the `alt` text in
  `src/components/features/Features.tsx` if the content changed.
