import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewJointTransformation} from './lib/joint-transformation.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const unique=new Map(data.map(c=>[c.pillars.join(' '),c.pillars])),rows=[],errors=[];
for(const [chart,p] of unique){
 const r=reviewJointTransformation(chartFromText(p));
 if(!r.allocation.complete||r.selectionAuthority!==false||r.selectedScenario!==null)errors.push(chart);
 rows.push({chart,candidates:r.nodes.length,edges:r.edges.length,allocationExclusiveEdges:r.edges.filter(e=>e.allocationExclusive).length,
  dependencyEdges:r.edges.filter(e=>e.dependencies.length).length,excluded:r.allocation.excluded,scenarioCount:r.allocation.count});
}
console.log(JSON.stringify({version:'joint-transformation-audit-v1',passed:errors.length===0,errors,charts:rows.length,rows,accuracy:null,selectionAuthority:false},null,2));
if(errors.length)process.exitCode=1;
