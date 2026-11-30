import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewSixHarmonyTransformation} from './lib/six-harmony-transformation.mjs';
const data=JSON.parse(readFileSync(new URL('../test/fixtures/transformation-source-v2.json',import.meta.url),'utf8'));
const rows=[],errors=[];
for(const c of data.cases.filter(c=>c.scope==='six-harmony')){
 const r=reviewSixHarmonyTransformation(chartFromText(c.pillars)),matches=r.candidates.filter(x=>x.target===c.target&&x.positions.join()===c.positions.join());
 if(matches.length!==1){errors.push(c.id+':occurrence');continue;}
 const x=matches[0];
 if(x.proof.status!=='diagnostic'||x.transformation!==null||x.selectionAuthority!==false)errors.push(c.id+':contract');
 rows.push({id:c.id,sourceLabel:c.sourceLabels.transformation,positions:c.positions,target:x.target,contexts:Object.fromEntries(Object.entries(x.judgments).map(([k,v])=>[k,v.state])),rules:x.proof.ruleResults.filter(r=>r.status==='applicable').map(r=>r.id)});
}
console.log(JSON.stringify({version:'six-harmony-context-audit-v1',passed:errors.length===0,errors,rows,accuracy:null,independentValidation:false,selectionAuthority:false},null,2));
if(errors.length)process.exitCode=1;
