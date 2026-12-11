# Screenshots

"What's inside" on the home page shows the app's real windows. They come from the Scalar
repository's `docs/images`, refreshed for v1.1.2 in the molten glass brand ("docs: refresh README
screenshots for v1.1.2"), and are cut out of their backdrop so they sit on the page's own ground.
The rest of the home page (hero, answers, Workbench) uses live replicas instead.

| File in `src/assets/screens` | Source in the Scalar repository      | Cut                                                 |
| ---------------------------- | ------------------------------------ | --------------------------------------------------- |
| `quick-mode.png`             | `docs/images/hero-quick-mode.png`    | Window at (120, 112)–(1320, 570), corner radius 46  |
| `quick-plot.png`             | `docs/images/bode-quick-plot.png`    | Window at (120, 94)–(1320, 976), corner radius 46   |
| `workbench.png`              | `docs/images/workbench-showcase.png` | Window at (100, 80)–(1940, 1300), corner radius 46  |
| `history.png`                | `docs/images/workbench-showcase.png` | History pane at (101, 186)–(596, 1298), radius 34   |
| `settings.png`               | `docs/images/settings-showcase.png`  | Window at (100, 107)–(1420, 1087), corner radius 46 |

Each cut keeps the window's own pixels and replaces everything outside its rounded rectangle with
transparency (a 4× supersampled mask), because the captures carry a square shadow box behind the
window's corners. `src/assets/brand/scalar-glyph-3d.png` is `docs/brand/scalar-glyph-3d.png`, the
glass ƒ rendered by [brand/render](./brand). `src/assets/brand/scalar-plate-light.png` and
`scalar-plate-dark.png` are the icon's plates without the ƒ, from the same scene
(`PLATE=1 SIZE=512 node brand/render/render.mjs`).

## Known gaps

- The screenshots exist in dark appearance only, so the windows stay dark on the porcelain page
  in light mode. Light captures at the same sizes would let the scene follow the theme.
- `settings-showcase.png` shows "Version 1.1.1" in the sidebar.

## Retaking them

- Keep the sizes (`hero-quick-mode` 1440 × 682, `bode-quick-plot` 1440 × 1070,
  `workbench-showcase` 2040 × 1380, `settings-showcase` 1520 × 1194) and the window positions, or
  update the cut boxes above and in `src/components/inside/InsideSection.tsx`.
