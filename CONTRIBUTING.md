# Contributing

1. Fork, clone, run `./start.sh`.
2. Pick an item from `docs/ISSUES.md` (or open an issue) and comment that you're taking it.
3. Branch: `feature/<short-name>` or `fix/<short-name>`. Keep PRs small and focused.
4. Test in the browser: play the part you touched, and check the dev console for errors.
5. In the PR: what changed, how you tested, a screenshot/GIF for visual changes.

**Code:** plain JS (no bundler), 2-space indent, data in `js/data/`, engine in `js/scenes/` and `js/core/`. Don't use localStorage outside `js/core/state.js`.
**Art:** pixel art at the sheet's native scale (characters ~27x47, tiles 32x32; the game zooms 2x). Actor sheets are 4x4 cells of 40x56 (rows: down, left, right, up; cols: idle, walk A, pass, walk B). PNG with transparency. Replace the file in `assets/` or add it in `tools/build_from_sheet.py` (it regenerates `js/data/assets_manifest.js`). Only submit art you made or that is CC0/CC-BY with credit.
**Writing:** keep the tone cold, tender and a little funny. Story scripts live in `js/data/dialogue.js`.
**License:** contributions are MIT.
