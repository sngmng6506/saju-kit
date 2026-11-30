// Compare source labels against diagnostic coverage, not predicted classes.
import {chartFromText} from './transformation-source-audit.mjs';
import {reviewStemTransformation} from './stem-transformation-review.mjs';
const state=(row,key)=>row.judgments[key]?.state??null;
export function auditStemTransformationContexts(v1,v2){
 const records=[...v1.cases,...v2.cases.filter(c=>c.layer==='stem')],rows=[],errors=[],ids=new Set();
 for(const c of records){
  if(ids.has(c.id)){errors.push(c.id+':duplicate');continue;}ids.add(c.id);
  const result=reviewStemTransformation(chartFromText(c.pillars));
  const matches=result.candidates.filter(r=>JSON.stringify(r.positions)===JSON.stringify(c.positions)&&(c.target===undefined||c.target===r.target));
  if(matches.length!==1){errors.push(c.id+':occurrence');continue;}
  const r=matches[0];
  if(r.selectionAuthority!==false||r.transformation!==null||r.originalElementRetention!==null||r.effectiveView!==null||r.proof.status!=='diagnostic'){errors.push(c.id+':authority-or-proof');continue;}
  rows.push({id:c.id,source:c.labelSource??c.source,chart:c.pillars.join(' '),positions:c.positions,target:r.target,scope:r.scope,sourceLabel:c.sourceLabels.transformation,
   contexts:Object.fromEntries(Object.keys(r.judgments).map(k=>[k,state(r,k)])),
   applicableRules:r.proof.ruleResults.filter(x=>x.status==='applicable').map(x=>x.id)});
 }
 const byLabel={};
 for(const row of rows){
  const k=row.sourceLabel??'unasserted',g=byLabel[k]??={records:0,contexts:{}};
  g.records++;
  for(const [p,s] of Object.entries(row.contexts)){
   const counts=g.contexts[p]??={};counts[s]=(counts[s]??0)+1;
  }
 }
 const overlap=rows.filter(r=>r.contexts['true-transformation-context']==='supported'&&r.contexts['false-transformation-context']==='supported').map(r=>r.id);
 return {version:'stem-transformation-context-coverage-v1',records:records.length,uniqueCharts:new Set(records.map(c=>c.pillars.join(' '))).size,passed:errors.length===0,errors,byLabel,overlappingDayContexts:overlap,rows,selectionAuthority:false,accuracy:null,independentValidation:false};
}
