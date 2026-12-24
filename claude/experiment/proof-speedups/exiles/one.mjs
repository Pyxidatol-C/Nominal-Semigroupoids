// one.mjs <set> <key> <mode> <ms> [files]: a single input of random-sets.mjs
import { run, inputs, randomInput } from './exiles.mjs';
const [set, key, mode, ms, files] = process.argv.slice(2);
const inp = set === 'kill' || set === 'library' ? inputs(set, (files || '').split(',')).find(i => i.key === key) : randomInput(set, +key);
const S = run(inp.dsl, mode, { ms: +ms, maxLen: 12, maxOrbits: 20000 });
console.log(JSON.stringify({ name: key, ...S }));
