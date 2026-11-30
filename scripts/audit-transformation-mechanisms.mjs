import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewTransformationMechanisms} from './lib/transformation-mechanisms.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const rows=[],errors=[];
for(const c of data.filter(c=>c.sourceLabels.transformation!==null)){
 const r=reviewTransformationMechanisms(chartFromText(c.pillars));
 const family=c.layer==='branch'?'six-harmony':'stem-pair';
 const x=r.candidates.find(x=>x.family===family&&x.candidateId.endsWith(':'+c.positions.join('-')));
 if(!x){errors.push(c.id);continue;}
 rows.push({id:c.id,label:c.sourceLabels.transformation,rootedProjections:x.targetProjections.filter(n=>n.substantialAnchor&&!n.participating).map(n=>n.id),
  pressures:x.pressures.map(p=>({id:p.id,kinds:p.kinds,controllers:p.controlContacts.map(c=>c.actor.id)})),
  pressuredGenerators:x.generatorPressure.filter(g=>g.controllers.length).map(g=>g.generator.id),transformation:x.transformation});
}
console.log(JSON.stringify({version:'transformation-mechanism-audit-v1',passed:errors.length===0,errors,rows,accuracy:null,selectionAuthority:false},null,2));
if(errors.length)process.exitCode=1;
