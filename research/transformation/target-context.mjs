import {reviewRetentionContext} from './retention-context.mjs';
import {elementRelation} from '../../src/core/elements.js';

const toward=(a,b,kind)=>{const r=elementRelation(a,b);return r.type===kind&&r.direction==='left-to-right';};
export function composeTargetContext({competition,shared,retention}={}){
 const empty=reason=>({version:'target-context-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 const complete=competition?.coverage?.visibleStemPairsComplete;
 if(typeof complete!=='boolean')return empty('competition-scope');
 const expected=complete?'diagnostic':'partial';
 if(shared?.status!==expected||shared.completeHour!==complete||retention?.status!==expected||shared.decisionAuthority!==false||retention.decisionAuthority!==false)return empty('upstream-scope');
 if(![competition.candidates,shared.occurrences,shared.actions,shared.rootSlots,retention.reviews].every(Array.isArray))return empty('inventory');
 const unique=(xs,key)=>new Set(xs.map(key)).size===xs.length;
 if(!unique(shared.occurrences,o=>o.occurrenceId)||!unique(shared.actions,a=>a.edgeId)||!unique(shared.rootSlots,r=>r.id)||!unique(retention.reviews,r=>r.candidateId))return empty('duplicate-inventory');
 const actors=new Map(shared.occurrences.map(o=>[o.occurrenceId,o]));
 const roots=new Map(shared.rootSlots.map(r=>[r.id,r]));
 if(shared.actions.some(a=>!actors.has(a.from)||!actors.has(a.to)||a.effective!==null))return empty('invalid-action');
 const reviews=[];
 for(const c of competition.candidates){
  const original=retention.reviews.find(r=>r.candidateId===c.id);
  if(!original||original.target!==c.target||original.participants.length!==2||c.participants.some(p=>!original.participants.some(o=>o.occurrenceId==='visible:'+p)))return empty('retention-parity');
  const targetActors=shared.occurrences.filter(o=>o.element===c.target);
  const targetIds=new Set(targetActors.map(o=>o.occurrenceId));
  const participantIds=new Set(c.participants.map(p=>'visible:'+p));
  const targetRoots=shared.rootSlots.filter(r=>r.element===c.target);
  const projections=targetActors.filter(o=>o.layer==='visible').map(o=>({occurrenceId:o.occurrenceId,participating:participantIds.has(o.occurrenceId),rootIds:[...new Set([...o.uncontestedRootIds,...o.contestedRootIds])]}));
  if(projections.some(p=>p.rootIds.some(id=>roots.get(id)?.element!==c.target)))return empty('root-parity');
  const routes=shared.actions.filter(a=>targetIds.has(a.to)).map(a=>({...a,sourceParticipates:participantIds.has(a.from),targetParticipates:participantIds.has(a.to),scope:'natal-occurrence-only',transformationEffect:null}));
  const sources=shared.occurrences.filter(o=>toward(o.element,c.target,'generate')).map(o=>({occurrenceId:o.occurrenceId,layer:o.layer,participating:participantIds.has(o.occurrenceId),rootIds:o.uncontestedRootIds}));
  const controllers=shared.occurrences.filter(o=>toward(o.element,c.target,'control')).map(o=>({occurrenceId:o.occurrenceId,layer:o.layer,participating:participantIds.has(o.occurrenceId),rootIds:o.uncontestedRootIds}));
  const originalRootIds=new Set(original.participants.flatMap(p=>[...p.root.uncontestedRootIds,...p.root.contestedRootIds]));
  reviews.push({candidateId:c.id,target:c.target,projections,targetRoots,sources,controllers,routes,
   sharedOriginalRootIds:targetRoots.filter(r=>originalRootIds.has(r.id)).map(r=>r.id),
   independentVisibleProjectionObserved:projections.some(p=>!p.participating)?true:complete?false:null,
   hypotheticalTarget:{modeled:false,force:null,effectiveSupply:null},
   establishmentStatus:'unresolved',decisionAuthority:false});
 }
 if(reviews.length!==retention.reviews.length)return empty('candidate-parity');
 return {version:'target-context-v1',status:expected,reviews,decisionAuthority:false};
}
export function reviewTargetContext({saju}={}){
 const retention=reviewRetentionContext({saju});
 return {...composeTargetContext({competition:retention.competition,shared:retention.shared,retention}),retention};
}
