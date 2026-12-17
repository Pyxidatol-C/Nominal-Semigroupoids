// ============================================================================
//  fixture-worker.js — a fake worker for the fixture build. It replays the
//  recorded engine streams in FIXTURES (from record-fixtures.mjs) with the protocol
//  of design §4.1, simulating compute time: while an event's dt runs it posts
//  progress every 250 ms; Next stops after one step record; a step that runs
//  past the budget posts paused; Stop posts paused {stopped: true}.
//  A line "# fixture-speed X" in the definition scales the times by 1/X.
// ============================================================================
const FixtureWorker = (() => {
  'use strict';
  const TICK = 250;
  function main(self) {
    const post = m => self.postMessage(m);
    let fx = null, idx = 0, inEvent = 0, mode = 'step', budget = 20000, deadline = 0, timer = null, speed = 1, lastProg = null, finished = false;
    const clear = () => { if (timer) clearTimeout(timer); timer = null; };
    function progAt(ev, frac) {
      if (!ev.prog) return null;
      const counts = {};
      for (const k of Object.keys(ev.prog.counts || {})) {
        const v = ev.prog.counts[k];
        counts[k] = Array.isArray(v) ? Math.round(v[0] + (v[1] - v[0]) * Math.min(1, frac)) : v;
      }
      return { node: ev.prog.node, proc: ev.prog.proc, what: ev.prog.what, counts };
    }
    function loop() {
      timer = null;
      if (!fx || finished) return;
      if (idx >= fx.events.length) { finished = true; post({ type: 'done' }); return; }
      const ev = fx.events[idx];
      const dt = (ev.dt || 0) / speed;
      if (inEvent < dt) {
        if (Date.now() > deadline) { post({ type: 'paused', info: lastProg || progAt(ev, inEvent / dt), budget }); return; }
        const slice = Math.min(TICK, dt - inEvent);
        timer = setTimeout(() => {
          inEvent += slice;
          if (ev.prog) { lastProg = progAt(ev, inEvent / dt); post({ type: 'progress', info: lastProg }); }
          loop();
        }, slice);
        return;
      }
      post(ev.msg); idx++; inEvent = 0;
      if (ev.msg.type === 'done') { finished = true; return; }
      if (ev.msg.type === 'step') {
        deadline = Date.now() + budget; lastProg = null;
        if (mode === 'step') {
          while (idx < fx.events.length && !(fx.events[idx].dt > 0) && fx.events[idx].msg.type !== 'step') {
            const e = fx.events[idx++]; post(e.msg); if (e.msg.type === 'done') { finished = true; return; }
          }
          return;
        }
      }
      loop();
    }
    function drive(m, b) { clear(); mode = m; budget = b; deadline = Date.now() + b; loop(); }
    function batch(msg) {
      const kinds = ['closed', 'leak', 'closed', 'trap', 'open', 'closed', 'error', 'closed'];
      const ids = Object.keys(FIXTURES);
      let n = 0;
      const one = () => {
        if (n >= msg.count) { post({ type: 'batchdone' }); return; }
        const seed = msg.seed + n, res = kinds[n % kinds.length], fxi = FIXTURES[ids[n % ids.length]];
        n++;
        post({ type: 'row', row: { seed, dsl: fxi.dsl || ('# ' + fxi.id + ': fixture\norbit p 1\n'), ms: 300 + 70 * (n % 5), result: res, count: res === 'closed' ? 2 + (seed % 5) : undefined,
          depth: res === 'trap' || res === 'leak' ? 3 + (seed % 2) : undefined, mu: [1 + (seed % 2), 1], ih: 1 + (seed % 3), nodes: 4 + (seed % 7),
          recheck: res === 'open' || res === 'error' ? null : true, concrete: res === 'trap' || res === 'leak' ? true : null,
          where: res === 'open' ? 'Σ › Σ_top › Σ~, round 2' : undefined, err: res === 'error' ? 'E2: Claim 12\'s bound exceeded (fixture)' : undefined } });
        setTimeout(one, 300);
      };
      one();
    }
    self.onmessage = e => {
      const m = e.data;
      if (m.cmd === 'load') {
        clear(); fx = null; idx = 0; inEvent = 0; finished = false; lastProg = null;
        const src = String(m.dsl || '');
        const sp = src.match(/#\s*fixture-speed\s+([\d.]+)/);
        speed = sp ? Math.max(0.01, +sp[1]) : 1;
        // the recording whose definition this is (comments aside, so "# fixture-speed X" may be added), else a
        // header line "# id: …"
        const body = t => String(t || '').split('\n').map(l => l.replace(/#.*$/, '').trim()).filter(Boolean).join('\n');
        const hd = src.match(/^\s*#\s*([A-Za-z0-9_]+)\s*:/);
        const id = Object.keys(FIXTURES).find(k => FIXTURES[k].dsl && body(FIXTURES[k].dsl) === body(src)) || (hd && FIXTURES[hd[1]] ? hd[1] : null);
        setTimeout(() => {
          if (!/^\s*orbit\s/m.test(src)) { post({ type: 'error', message: 'no orbit declared: start with a line such as "orbit p 1"' }); return; }
          if (!id) { post({ type: 'error', message: 'fixture build: no recorded stream for this definition (the fixtures are ' + Object.keys(FIXTURES).join(', ') + ')' }); return; }
          fx = FIXTURES[id];
          post(fx.loaded ? Object.assign({}, fx.loaded, { info: Object.assign({}, fx.loaded.info, { fixture: id }) }) : { type: 'loaded', info: { objects: 1, gens: 1, warnings: [], fixture: id } });
        }, 60 / speed);
      } else if (m.cmd === 'next') drive('step', m.budget);
      else if (m.cmd === 'run') drive('run', m.budget);
      else if (m.cmd === 'continue') drive(mode, m.budget);
      else if (m.cmd === 'stop') { clear(); post({ type: 'paused', info: lastProg, budget, stopped: true }); }
      else if (m.cmd === 'detail') post({ type: 'detail', ref: m.ref, data: fx && fx.details[JSON.stringify(m.ref)] || null });
      else if (m.cmd === 'batch') batch(m);
    };
  }
  return { main };
})();
if (typeof module !== 'undefined') module.exports = FixtureWorker;
