import {readFileSync} from 'node:fs';
import {auditBinaryRouteOrder} from './lib/route-order-sensitivity.mjs';
import {auditTransformationOrderChart} from './lib/transformation-order-chart-audit.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const algebra=auditBinaryRouteOrder(),rows=[];
for(const p of new Map(data.map(c=>[c.pillars.join(),c.pillars])).values()){
 const r=auditTransformationOrderChart(p),groups=r.ablation.flatMap(c=>c.groups),comparisons=r.interventions.flatMap(i=>i.comparisons);
 rows.push({chart:p.join(' '),groups:groups.length,sensitiveGroups:groups.filter(g=>g.stable===false).length,
 omittedAxisChanges:Object.fromEntries([...new Set(groups.flatMap(g=>g.ablations.map(a=>a.omittedAxis)))].map(axis=>[axis,groups.filter(g=>g.ablations.some(a=>a.omittedAxis===axis&&(a.added.length||a.lost.length))).length])),
 interventions:r.interventions.length,matchedCandidateComparisons:comparisons.length,matchedRoutes:comparisons.reduce((n,c)=>n+c.matchedRouteCount,0),changedRoutes:comparisons.reduce((n,c)=>n+c.changedRoutes.length,0)});
}
console.log(JSON.stringify({version:'transformation-order-validation-v1',algebra,rows,accuracy:null,selectionAuthority:false},null,2));
if(!algebra.passed)process.exitCode=1;
