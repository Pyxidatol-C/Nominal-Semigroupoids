// research/drive1.mjs <out.jsonl> <parallel> <job>…   job = fam:n:mode:budget_s
// runs each job of exp1.mjs in its own child process (heap 12 GB, killed at budget + 120 s)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [out, par, ...jobs] = process.argv.slice(2);
let running = 0, i = 0;
const next = () => {
  while (running < +par && i < jobs.length) {
    const [fam, n, mode, b] = jobs[i++].split(':');
    running++;
    const t0 = Date.now();
    const ch = spawn(process.execPath, ['--max-old-space-size=12288', path.join(here, 'exp1.mjs'), fam, n, mode, b], { stdio: ['ignore', 'pipe', 'pipe'] });
    let so = '', se = '';
    ch.stdout.on('data', d => so += d); ch.stderr.on('data', d => se += d);
    const kill = setTimeout(() => ch.kill('SIGKILL'), (+b + 120) * 1000);
    ch.on('close', (code, sig) => {
      clearTimeout(kill);
      let line = so.trim().split('\n').pop();
      try { JSON.parse(line); } catch { line = JSON.stringify({ fam, n, mode, verdict: 'crash', why: (/heap out of memory/.test(se) ? 'out of memory' : sig ? 'killed ' + sig : 'exit ' + code), wallMs: Date.now() - t0, err: se.slice(-300) }); }
      fs.appendFileSync(out, line + '\n');
      console.log(line);
      running--; next();
    });
  }
};
next();
