import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewEffectiveElementViews} from './lib/effective-element-view.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const cases=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const unique=new Map(cases.map(c=>[c.pillars.join(' '),c.pillars])),rows=[],errors=[];
for(const [chart,p] of unique){
 const r=reviewEffectiveElementViews(chartFromText(p));
 if(!r.allocationComplete||r.selectionAuthority!==false||r.selectedScenario!==null){errors.push(chart+':contract');continue;}
 for(const s of r.scenarios){
  if(Object.values(s.delta.elementCountDelta).reduce((a,b)=>a+b,0)!==0||s.confirmed!==false||s.hiddenInventory.length!==r.original.hidden.length)errors.push(chart+':'+s.scenarioId);
 }
 rows.push({chart,scenarios:r.scenarioCount,changedElementScenarios:r.scenarios.filter(s=>s.delta.changedElements.length>0).length,
  dayAllocatedScenarios:r.scenarios.filter(s=>s.reference.dayStemAllocated).length,monthAllocatedScenarios:r.scenarios.filter(s=>s.reference.monthBranchAllocated).length,
  rootContactChangedScenarios:r.scenarios.filter(s=>s.delta.lostRootContacts.length+s.delta.addedRootContacts.length>0).length});
}
console.log(JSON.stringify({version:'effective-element-view-audit-v1',passed:errors.length===0,errors,charts:rows.length,rows,accuracy:null,selectionAuthority:false},null,2));
if(errors.length)process.exitCode=1;
