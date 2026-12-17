import * as F from '../fast/research/families.mjs';
import { ctxOf, runToEnd, Engine } from '../fast/test/load.mjs';
const [fam, ...ns] = process.argv.slice(2);
const ctx = ctxOf(F[fam](...ns.map(Number)), { noVerify: false });
runToEnd(ctx, {});
for (const s of ctx.steps) if (['strong-closed','gamma-prime','saturate','lemma14','claim12'].includes(s.kind)) console.log(s.kind, '|', Engine.pathOf(ctx, ctx.nodes[s.node]).replace(/Δ_X† .*/, 'Δ_X†…'), '|', (s.brief||'').slice(0,80));
