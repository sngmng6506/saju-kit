import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewTransformationRelativeReadiness} from './lib/transformation-relative-readiness.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const cases=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const rows=[];
for(const p of new Map(cases.map(c=>[c.pillars.join(),c.pillars])).values()){
 const r=reviewTransformationRelativeReadiness(chartFromText(p)),groups=r.candidates.flatMap(c=>c.groups),pairs=groups.flatMap(g=>g.comparisons);
 const counts=(xs,f)=>{const n={};for(const x of xs){const k=f(x);n[k]=(n[k]??0)+1;}return n;};
 rows.push({chart:p.join(' '),candidates:r.candidates.length,groups:groups.length,comparisons:pairs.length,relations:counts(pairs,x=>x.relation),footprints:counts(pairs,x=>x.footprintSeparation.status),counterContacts:r.candidates.reduce((n,c)=>n+c.counterRouteContacts.length,0),finalSelections:0});
}
console.log(JSON.stringify({version:'transformation-relative-readiness-audit-v1',rows,accuracy:null,selectionAuthority:false},null,2));
