// H6-J: frozen policy challenge; source granularity is not invented.
import {chartFromText} from './transformation-source-audit.mjs';
import {reviewTransformationSourcePolicy} from './transformation-source-policy.mjs';
const key=c=>c.pillars.join(' ');
export function auditSourceChallenge(data,prior){
 if(data.authority!==false||data.independentAdjudication!==false)throw Error('invalid authority');
 const old=new Set(prior.map(key)),seen=new Set(),ids=new Set(),rows=[];
 for(const c of data.cases){
  if(old.has(key(c))||seen.has(key(c))||ids.has(c.id))throw Error('duplicate or exposed chart '+c.id);
  seen.add(key(c));ids.add(c.id);
  if(c.independentAdjudication!==false||c.sourceTrueFalse!==null||!['formed','not-formed'].includes(c.sourceFormation))throw Error('invalid label '+c.id);
  if(!Array.isArray(c.occurrenceIds)||!c.occurrenceIds.length||new Set(c.occurrenceIds).size!==c.occurrenceIds.length||c.labelScope!==(c.occurrenceIds.length===1?'exact-occurrence':'chart-existential'))throw Error('invalid occurrence scope');
  const r=reviewTransformationSourcePolicy(chartFromText(c.pillars));
  if(!r.completeHour||r.selectionAuthority!==false)throw Error('policy contract');
  const candidates=c.occurrenceIds.map(id=>{
   const q=r.candidates.find(x=>x.candidateId===id&&x.target===c.target&&x.scope===c.scope);
   if(!q)throw Error('missing occurrence '+c.id+':'+id);
   if(q.transformation!==null||q.selectionAuthority!==false)throw Error('unauthorized transformation');
   const v=q.sourceConditionalConclusion;
   const coarse=v==='transformed'||v==='true-transformation'?'formed':v==='not-transformed'?'not-formed':null;
   return {id,conditional:v,coarse,blockers:q.blockers};
  });
  // Existential positive: a positive match supports existence. A negative
  // is only possible when all listed candidates are negative. Never infer
  // which of the competing occurrences actually transforms.
  const predicted=candidates.some(x=>x.coarse==='formed')?'formed':candidates.every(x=>x.coarse==='not-formed')?'not-formed':null;
  const outcome=predicted===null?'abstained':predicted===c.sourceFormation?'agreed':'disagreed';
  rows.push({id:c.id,labelScope:c.labelScope,sourceFormation:c.sourceFormation,predicted,outcome,candidates});
 }
 const counts=xs=>Object.fromEntries(['agreed','disagreed','abstained'].map(k=>[k,xs.filter(x=>x.outcome===k).length]));
 return {version:'source-challenge-audit-v1',frozenPolicyCommit:data.frozenPolicyCommit,rows,counts:counts(rows),exactCounts:counts(rows.filter(x=>x.labelScope==='exact-occurrence')),existentialCounts:counts(rows.filter(x=>x.labelScope==='chart-existential')),independentAdjudication:false,accuracy:null,selectionAuthority:false};
}
