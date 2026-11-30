import {observeSharedActionContext} from './shared-action-context.mjs';
import {observeCompetition} from './competition.mjs';

const slots=['year','month','day','hour'];
// The original participant is not the hypothetical transformed occurrence.
export function composeRetentionContext({competition,shared}={}){
 if(!competition||!shared||!Array.isArray(competition.candidates))throw TypeError('invalid retention context');
 const complete=competition.coverage.visibleStemPairsComplete;
 const expected=complete?'diagnostic':'partial';
 const empty=reason=>({version:'retention-context-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(shared.status!==expected||shared.completeHour!==complete||shared.decisionAuthority!==false)return empty('shared-context-scope');
 const byId=new Map(shared.occurrences.map(o=>[o.occurrenceId,o]));
 const edges=new Map(shared.actions.map(a=>[a.edgeId,a]));
 if(byId.size!==shared.occurrences.length||edges.size!==shared.actions.length)return empty('duplicate-observation');
 if(shared.actions.some(a=>!byId.has(a.from)||!byId.has(a.to)||!['generate','control'].includes(a.kind)||a.effective!==null))return empty('invalid-action');
 const reviews=[];
 for(const c of competition.candidates){
  const participants=[];
  for(const position of c.participants){
   const id='visible:'+position,root=byId.get(id);
   if(!root||root.rootEffect!==null)return empty('participant-root-missing-or-promoted');
   const incoming=shared.actions.filter(a=>a.to===id);
   const outgoing=shared.actions.filter(a=>a.from===id);
   participants.push({occurrenceId:id,position,root,
    generating:incoming.filter(a=>a.kind==='generate'),
    controlling:incoming.filter(a=>a.kind==='control'),
    outgoing,
    rootBasis:root.rootAxes.anySubstantial===true?'uncontested-root-observed':root.rootAxes.anySubstantial===false?'no-uncontested-substantial-root':'root-context-unresolved',
    effectiveRetention:null});
  }
  const a=participants[0],b=participants[1];
  const roots=p=>[...p.root.uncontestedRootIds,...p.root.contestedRootIds];
  const sharedRootIds=[...new Set(roots(a).filter(id=>roots(b).includes(id)))].sort();
  reviews.push({candidateId:c.id,target:c.target,participants,sharedRootIds,
   retentionStatus:'unresolved',decisionAuthority:false});
 }
 return {version:'retention-context-v1',status:expected,reviews,decisionAuthority:false};
}
export function reviewRetentionContext({saju}={}){
 const competition=observeCompetition(slots.map(k=>saju.pillars[k]?.stem??null));
 const shared=observeSharedActionContext({saju});
 return {...composeRetentionContext({competition,shared}),competition,shared};
}
