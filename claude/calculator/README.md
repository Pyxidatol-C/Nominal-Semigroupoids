# The step-by-step calculator

`index.html` is the built page. Open it in a browser. When the user is happy with it, it goes to the main branch as `index.html`.

- **Build:** `node build.mjs` assembles `dist/step-by-step.html` from `src/`. Copy it over `index.html`.
- **Tests:**
  - `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` for the engine and the naive panel's worker (the heap limit goes in `NODE_OPTIONS`: a flag on the command line does not reach the per-file processes);
  - `node test/ui-smoke.mjs` and `node test/ui-engine.mjs` for the page, in headless Chrome. test/REPORT.md lists the options.
- **Specs:** in `spec/`. `design-final.md` is the engine; `design-minimal.md` is the page; `round2.md` adds the conditions, the syntax help, the shifter, the arrow controls and the naive saturation panel.
