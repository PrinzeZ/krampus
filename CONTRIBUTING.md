# Contributing

1. Fork the repo, clone it, run `sh start.sh`.
2. Pick a task from `docs/TASKS.md`, find its issue, and comment that you are taking it. One person per task.
3. Branch: `fix/<short-name>` or `feature/<short-name>`. Keep PRs small and focused on one task.
4. Test in the browser: play the part you touched and check the dev console for errors.
5. Open a PR using the template: what changed, how you tested, and a screenshot or GIF for visual changes.
6. `main` must stay playable. The `check` workflow must pass.

**Code:** plain JavaScript, no bundler, 2-space indent. Data in `js/data/`, engine in `js/scenes/` and `js/core/`. Use `localStorage` only in `js/core/state.js` and `js/core/settings.js`.
**Art:** pixel art, transparent PNG. Actor sheets are 4x4 cells of 40x56 (rows: down, left, right, up; cols: idle, walk A, pass, walk B). Only submit art you made yourself or that is CC0 / CC BY, and say which in the PR.
**Writing:** cold, tender, a little funny.
**Licence:** by contributing you agree your code is released under MIT and your art, text and audio under CC BY 4.0 (or CC0 if you say so in the PR). Credit is added to `CONTRIBUTORS.md`.
Be kind: see `CODE_OF_CONDUCT.md`.
