import te from '../../data/lang/te.js';
import { LETTERS } from '../../data/letters.js';
const out = [];
for (const [id, v] of Object.entries(te.words)) out.push([id, Array.isArray(v) ? v[0] : v]);
for (const [id, v] of Object.entries(te.sentences)) out.push([id, Array.isArray(v) ? v[0] : v]);
for (const g of LETTERS.te.groups) for (const l of g.letters) out.push(['L_' + [...l[0]].map(c => c.codePointAt(0).toString(16)).join('-'), l[2] || l[0]]);
console.log(JSON.stringify(out));
