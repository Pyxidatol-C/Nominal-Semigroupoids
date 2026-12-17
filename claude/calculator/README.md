# The step-by-step calculator

`index.html` is the built page. Open it in a browser. When the user is happy with it, it goes to the main branch as `index.html`.

- **Build:** `node build.mjs` assembles `dist/step-by-step.html` from `src/`. Copy it over `index.html`.
- **Tests:**
  - `node --test test/*.test.mjs` for the engine;
  - `node test/ui-smoke.mjs` and `node test/ui-engine.mjs` for the page, in headless Chrome. test/REPORT.md lists the options.
- **Specs:** in `spec/`. `design-final.md` is the engine; `design-minimal.md` is the page.
