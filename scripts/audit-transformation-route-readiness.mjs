import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewTransformationRouteReadiness} from './lib/transformation-route-readiness.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const rows=[];
for(const p of new Map(data.map(c=>[c.pillars.join(),c.pillars])).values()){
 const r=reviewTransformationRouteReadiness(chartFromText(p)),routes=r.candidates.flatMap(c=>c.routes);
 const states=Object.fromEntries(['supported','opposed','conflicting','unresolved'].map(k=>[k,routes.filter(x=>x.readiness===k).length]));
 rows.push({chart:p.join(' '),candidates:r.candidates.length,routes:routes.length,states,sharedResources:r.candidates.reduce((n,c)=>n+c.sharedResources.length,0),comparisons:r.candidates.reduce((n,c)=>n+c.comparisons.length,0)});
}
console.log(JSON.stringify({version:'transformation-route-readiness-audit-v1',rows,selectionAuthority:false,accuracy:null},null,2));
