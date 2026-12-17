// research/drive2.mjs <out.jsonl> <parallel> <script> <job>…   job = family:arg1[,arg2]:budget_s
// runs `node <script> family args… --budget|--ms …` per job in a child process (heap 12 GB)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [out, par, script, ...jobs] = process.argv.slice(2);
let running = 0, i = 0;
const next = () => {
  while (running < +par && i < jobs.length) {
    const [fam, as, b] = jobs[i++].split(':');
    const args = as.split(',');
    running++;
    const t0 = Date.now();
    const flag = script === 'engine-run.mjs' ? ['--budget', b] : ['--ms', String(1000 * +b)];
    const ch = spawn(process.execPath, ['--max-old-space-size=12288', path.join(here, script), fam, ...args, ...flag], { stdio: ['ignore', 'pipe', 'pipe'] });
    let so = '', se = '';
    ch.stdout.on('data', d => so += d); ch.stderr.on('data', d => se += d);
    const kill = setTimeout(() => ch.kill('SIGKILL'), (+b + 300) * 1000);
    ch.on('close', (code, sig) => {
      clearTimeout(kill);
      let line = so.trim().split('\n').pop();
      try { const r = JSON.parse(line); r.script = script; r.wallMs = Date.now() - t0; line = JSON.stringify(r); } catch { line = JSON.stringify({ fam, args, script, verdict: 'crash', why: (/heap out of memory/.test(se) ? 'out of memory' : sig ? 'killed ' + sig : 'exit ' + code), wallMs: Date.now() - t0, err: se.slice(-300) }); }
      fs.appendFileSync(out, line + '\n');
      running--; next();
    });
  }
};
next();
