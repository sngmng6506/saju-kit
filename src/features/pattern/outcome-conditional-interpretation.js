// Compact interpretation of V10's existing witnesses. No new evidence,
// selection, numerical capacity or classical-effect inference is introduced.
const key=w=>JSON.stringify([w.ruleId,w.witnessId]);
const ref=w=>({ruleId:w.ruleId,witnessId:w.witnessId});
const states=new Set(['supported','opposed','conflicting','unresolved']);
function candidateView(c,complete){
 const base={candidateId:c.candidateId,family:c.family,anchorIds:[...c.anchorIds],selectionAuthority:false,formed:null,broken:null,rescued:null,assistantConfirmed:null};
 const empty=status=>({...base,status,formationRoutes:[],breakageRoutes:[],rescueRoutes:[],regulationRoutes:[],exceptionRoutes:[],assistants:[],jointPlan:null});
 if(c.status!=='abstained')return empty(c.status);
 if(!complete)return empty('partial');
 const j=c.jointHypothesis;
 if(!j||j.status!=='diagnostic'||j.selectionAuthority!==false||j.candidateId!==c.candidateId)return empty('unavailable');
 const s=c.structural, map=new Map(), put=w=>{
  const k=key(w);
  if(map.has(k)||!states.has(w.hypothesis)||w.effective!==null)return false;
  map.set(k,w);return true;
 };
 const all=[...j.supports,...j.regulation,...j.exceptions,...j.threats.flatMap(t=>[t.threat,...t.alternatives])];
 if(!all.every(put))return empty('invalid-evidence');
 const groups=[s.support,s.damage,s.rescue,s.regulation,s.exception];
 const matching=[j.supports,j.threats.map(t=>t.threat),j.threats.flatMap(t=>t.alternatives),j.regulation,j.exceptions];
 if(groups.some((g,i)=>g.length!==matching[i].length||new Set(g.map(key)).size!==g.length||g.some(w=>!matching[i].some(a=>key(a)===key(w)))))return empty('invalid-evidence');
 const route=(w,requires)=>({...ref(w),hypothesis:map.get(key(w)).hypothesis,screen:w.status,
  unresolvedConditions:[...new Set([...w.conditions,...w.flags,...w.edgeBlockers])].sort(),requires,effective:null});
 const formationRoutes=s.support.map(w=>route(w,['family-applicable','support-effective-and-sufficient','all-relevant-damage-absent-or-resolved','no-decisive-new-injury']));
 const breakageRoutes=s.damage.map(w=>route(w,['family-applicable','damage-effective-and-decisive','damage-not-adequately-resolved']));
 const rescueRoutes=j.threats.map(t=>({threat:ref(t.threat),threatHypothesis:t.threat.hypothesis,coverage:t.coverage,reviewState:t.reviewState,
  alternatives:t.alternatives.map(a=>route(s.rescue.find(w=>key(w)===key(a)),['exact-threat-effective','rescue-effective-and-sufficient','support-preserved','no-decisive-collateral-injury'])),resolutionConfirmed:null}));
 const regulationRoutes=s.regulation.map(w=>route(w,['regulation-needed','regulation-effective-and-appropriate']));
 const exceptionRoutes=s.exception.map(w=>route(w,['exception-applicable','exception-effective']));
 const assistants=c.decisions.assistant.evidence.participants.map(a=>({occurrenceId:a.occurrenceId,classification:a.classification,
  observedRouteDependencyKeys:[...a.dependencyKeys],necessityConfirmed:null,assistantConfirmed:null}));
 const summarize=x=>x?{status:x.status,allocationStatus:x.allocationReview?.status??null,allocationExhaustive:x.allocationReview?.exhaustive??null}:null;
 return {...base,status:'conditional',formationRoutes,breakageRoutes,rescueRoutes,regulationRoutes,exceptionRoutes,assistants,
  jointPlan:{assumption:j.search?.assumption??null,observed:summarize(j.search?.observed),supportedOnly:summarize(j.search?.supportedOnly),allThreatsResolved:null}};
}
export function projectConditionalOutcome(d){
 const base={version:'pattern-conditional-interpretation-v1',completeHour:d.completeHour,selectionAuthority:false,selectedPattern:null,formed:null,broken:null,rescued:null,assistantGod:null};
 const empty=status=>({...base,status,familyHypothesis:null,candidates:[]});
 if(d.status!=='abstained')return empty(d.status);
 if(d.selectionAuthority!==false||d.confirmed!==false)return empty('invalid-evidence');
 const candidates=d.candidates.map(c=>candidateView(c,d.completeHour));
 if(candidates.some(c=>c.status==='invalid-evidence'))return empty('invalid-evidence');
 return {...base,status:d.completeHour?'conditional':'partial',familyHypothesis:d.completeHour?d.pattern.evidence.hypothesis:null,candidates,
  limitations:['route-hypothesis-not-effect','requirements-not-proven-sufficient','no-witness-not-absence','joint-plan-not-actual-rescue','observed-dependency-not-classical-necessity','no-final-authority']};
}
