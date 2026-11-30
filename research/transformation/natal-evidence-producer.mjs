import {observeLiteralPredicates} from './literal-predicate-observation.mjs';
import {transformationObservation} from './request-observation.mjs';
import {observeCompetition} from './competition.mjs';
import {observeSharedActionContext} from './shared-action-context.mjs';
import {composeRetentionContext} from './retention-context.mjs';
import {composeTargetContext} from './target-context.mjs';

const slots=['year','month','day','hour'];
const key=(...xs)=>JSON.stringify(xs);
function freezeTree(x){
 if(x&&typeof x==='object'){for(const v of Object.values(x))freezeTree(v);Object.freeze(x);}
 return x;
}
// Only this producer issues its own observations. No external evidence input.
export function produceNatalEvidence({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const competition=observeCompetition(slots.map(k=>saju.pillars[k]?.stem??null));
 const shared=observeSharedActionContext({saju,request:observation});
 const retention=composeRetentionContext({competition,shared});
 const target=composeTargetContext({competition,shared,retention});
 const expected=competition.coverage.visibleStemPairsComplete?'diagnostic':'partial';
 const invalid=reason=>({version:'natal-evidence-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if([shared,retention,target].some(r=>r.status!==expected||r.decisionAuthority!==false))return invalid('upstream');
 const reviews=[];
 for(const c of competition.candidates){
  const original=retention.reviews.find(r=>r.candidateId===c.id),t=target.reviews.find(r=>r.candidateId===c.id);
  if(!original||!t)return invalid('candidate-binding');
  const facts=[];
  const add=(kind,subject,state,owner,ref)=>facts.push({id:key(c.id,kind,subject),candidateId:c.id,kind,subject,state,owner,ref,evidenceKind:'natal-structural-observation',decisionAuthority:false,effective:null});
  const exists=xs=>xs.length?'supported':expected==='diagnostic'?'opposed':'unresolved';
  add('stem-combination-observed',c.id,'supported','competition',c.id);
  add('shared-participant-competition-observed',c.id,exists(competition.conflicts.filter(e=>e.candidateIds.includes(c.id))),'competition',c.id);
  for(const p of original.participants){
   const state=p.rootBasis==='uncontested-root-observed'?'supported':p.rootBasis==='no-uncontested-substantial-root'&&expected==='diagnostic'?'opposed':'unresolved';
   add('uncontested-substantial-root-observed',p.occurrenceId,state,'retention-context',p.occurrenceId);
   for(const a of [...p.generating,...p.controlling,...p.outgoing])
    if(!facts.some(f=>f.id===key(c.id,'natal-'+a.kind+'-edge-observed',a.edgeId)))
     add('natal-'+a.kind+'-edge-observed',a.edgeId,'supported','shared-action-context',a.edgeId);
  }
  add('target-element-root-slot-observed',c.id,exists(t.targetRoots),'target-context',c.id);
  add('external-visible-target-projection-observed',c.id,t.independentVisibleProjectionObserved===true?'supported':t.independentVisibleProjectionObserved===false?'opposed':'unresolved','target-context',c.id);
  const literal=observeLiteralPredicates({saju,competition,candidate:c});
  if(literal)for(const [field,value] of Object.entries(literal)){
   if(field==='solitaryPair')continue;
   add('literal-predicate-observed',field,value===true?'supported':value===false?'opposed':'unresolved','literal-predicate-observation',c.id);
  }
  if(new Set(facts.map(f=>f.id)).size!==facts.length)return invalid('duplicate-fact');
  reviews.push({candidateId:c.id,facts,formationStatus:'unresolved',decisionAuthority:false});
 }
 return freezeTree({version:'natal-evidence-v1',status:expected,reviews,decisionAuthority:false,limitations:['structural-facts-only','not-conditional-operation-premises','not-source-sufficiency','not-actual-effect']});
}
