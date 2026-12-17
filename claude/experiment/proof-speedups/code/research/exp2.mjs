// research/exp2.mjs <family> <args…> [--ms budget]: the host with naive's search and the tests on every
// record, until naive's verdict or the budget; prints the reasons the tests gave on the records
import * as F from './families.mjs';
import { host } from './lib.mjs';
const a = process.argv.slice(2);
const mi = a.indexOf('--ms'); const ms = mi >= 0 ? +a[mi + 1] : 60000;
const fam = a[0], nums = a.slice(1).filter((x, i) => !(a[i] === '--ms') && x !== '--ms' && /^\d+$/.test(x)).map(Number).slice(0, 2);
const dsl = F[fam](...nums);
const S = host(dsl, { tests: true, search: true, stop: 'naive', ms, maxLen: 1000 });
console.log(JSON.stringify({ fam, args: nums, kind: S.kind, why: S.why, levels: S.levels, levelMs: S.levelMs, orbits: S.store.reps.length, ms: S.ms,
  naive: S.naive && { kind: S.naive.kind, level: S.naive.level, len: S.naive.len, x: S.naive.x, A: S.naive.A },
  first: S.firstTest && { test: S.firstTest.test, level: S.firstTest.level, N: S.firstTest.N, len: S.firstTest.len },
  whyCounts: S.whyCounts, bugs: S.bugs.length }));
