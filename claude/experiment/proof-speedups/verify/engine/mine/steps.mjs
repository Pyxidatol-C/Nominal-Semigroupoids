import * as F from '../fast/research/families.mjs';
import { ctxOf, runToEnd, Engine } from '../fast/test/load.mjs';
const [fam, ...ns] = process.argv.slice(2);
const ctx = ctxOf(F[fam](...ns.map(Number)), { noVerify: false });
runToEnd(ctx, {});
for (const s of ctx.steps) {
  if (!['lemma14','claim25','lemma23b','subst','gamma','gamma-prime','inclusion','gc-input','quotient','base','claim12','strong-closed','forget','saturate','verify','verdict'].includes(s.kind)) continue;
  const n = ctx.nodes[s.node];
  const d = s.data || {};
  const extra = s.kind === 'lemma14' ? JSON.stringify({ step: d.step, label: d.label, wordLen: d.out && d.out.word ? d.out.word.length : undefined, semi: d.semi && typeof d.semi === 'object' ? undefined : d.semi }) : '';
  console.log(s.kind, '|', Engine.pathOf(ctx, n), '|', (s.brief || '').slice(0, 140), extra);
}
