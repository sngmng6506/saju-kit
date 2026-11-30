import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewBranchGroupTransformation} from './lib/branch-group-transformation.mjs';
const data=JSON.parse(readFileSync(new URL('../test/fixtures/transformation-source-v2.json',import.meta.url),'utf8'));
const rows=[],errors=[];
for(const c of data.cases.filter(c=>c.positions.length===3)){
 const r=reviewBranchGroupTransformation(chartFromText(c.pillars)),matches=r.candidates.filter(x=>x.positions.join()===c.positions.join()&&x.family===c.scope&&x.target===c.target);
 if(matches.length!==1){errors.push(c.id+':occurrence');continue;}
 const x=matches[0];if(!x.structurallyComplete||x.transformation!==null||x.selectionAuthority!==false||x.proof.status!=='diagnostic'||c.sourceLabels.transformation!==null)errors.push(c.id+':contract');
 rows.push({id:c.id,groupId:x.groupId,positions:x.positions,sourceGroupLabel:c.sourceLabels.groupFormation,sourceTransformationLabel:c.sourceLabels.transformation,contexts:Object.fromEntries(Object.entries(x.judgments).map(([k,v])=>[k,v.state]))});
}
console.log(JSON.stringify({version:'branch-group-context-audit-v1',passed:errors.length===0,errors,rows,accuracy:null,independentValidation:false,selectionAuthority:false},null,2));
if(errors.length)process.exitCode=1;
