import { landauPerm } from './fast/research/families.mjs';
const out = {};
for (const n of [3,4,5,6,7,8,9,10,12,15,20,25,30,40]) out[n] = landauPerm(n);
console.log(JSON.stringify(out));
