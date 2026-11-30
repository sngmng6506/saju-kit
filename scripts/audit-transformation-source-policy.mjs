import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewTransformationSourcePolicy} from './lib/transformation-source-policy.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const rows=[],errors=[];
for(const c of data.filter(c=>c.sourceLabels.transformation!==null)){
 const r=reviewTransformationSourcePolicy(chartFromText(c.pillars)),scope=c.scope==='day-master-transformation'?'day-master':c.scope;
 const x=r.candidates.find(x=>x.scope===scope&&x.candidateId.endsWith(':'+c.positions.join('-')));
 if(!x){errors.push(c.id+':missing');continue;}
 rows.push({id:c.id,label:c.sourceLabels.transformation,conditional:x.sourceConditionalConclusion,status:x.sourceConditionalStatus,reviewReasons:x.reviewReasons,blockers:x.blockers,matchedRules:x.rules.filter(q=>q.status==='matched').map(q=>q.id)});
}
console.log(JSON.stringify({version:'transformation-source-policy-audit-v1',passed:errors.length===0,errors,rows,matched:rows.filter(r=>r.conditional===r.label).length,opposed:rows.filter(r=>r.conditional!==null&&r.conditional!==r.label).length,unresolved:rows.filter(r=>r.conditional===null).length,accuracy:null,independentValidation:false,selectionAuthority:false},null,2));
if(errors.length)process.exitCode=1;
