import {solveAllocationCoexistence} from './parallel-formation-allocation-v1.js';
const copy=x=>structuredClone(x);
const unavailable=(id,reason)=>({id,modeled:false,reason,exhaustive:false,plans:[]});
const ref=x=>({ruleId:x.ruleId,witnessId:x.witnessId});
const route=x=>({...ref(x),screen:x.screen,hypothesis:x.hypothesis,requiredConditions:copy(x.requires),unresolvedConditions:copy(x.unresolvedConditions),effective:null});

// Only the request-owned native decision packet and captured formation scope
// can supply plan evidence. No caller input can prescribe effective routes.
export function projectNativeFormationEvidence(candidates,bundle){
 const scope=bundle.formationScope,decision=bundle.compoundEvidence?.decisionReview;
 const native=new Map((decision?.candidates??[]).map(c=>[c.candidateId,c]));
 const views=new Map((decision?.conditionalInterpretation?.candidates??[]).map(c=>[c.candidateId,c]));
 const hypotheses=new Map((scope?.hypotheses??[]).map(h=>[h.family,h]));
 const rows=[],conditions=[];
 for(const c of candidates){
  const h=hypotheses.get(c.kind==='ordinary'?'ordinary':c.family);
  const obligations=copy(h?.obligations??[]);
  if(c.kind==='ordinary'){
   const d=native.get(c.nativeCandidateId),v=views.get(c.nativeCandidateId);
   const a=d?.jointHypothesis?.search?.observed?.allocationReview;
   conditions.push({candidateId:c.id,source:'native-conditional-outcome',scopeObligations:obligations,
    support:v?.formationRoutes.map(route)??[],damage:v?.breakageRoutes.map(route)??[],
    rescue:v?.rescueRoutes.map(t=>({threat:copy(t.threat),coverage:t.coverage,alternatives:t.alternatives.map(route),resolutionConfirmed:null}))??[],
    regulation:v?.regulationRoutes.map(route)??[],exceptions:v?.exceptionRoutes.map(route)??[],
    decisionBlockers:d?Object.fromEntries(Object.entries(d.decisions).map(([k,q])=>[k,copy(q.blockers)])):null,
    actualFormation:null});
   if(v?.status!=='conditional'||!a||a.status==='missing-route-choice'){
    rows.push(unavailable(c.id,a?.status==='missing-route-choice'?'missing-native-support-or-rescue-choice':'native-allocation-unavailable'));continue;
   }
   rows.push({id:c.id,modeled:true,source:'native-observed-allocation-review',nativeStatus:a.status,exhaustive:a.exhaustive,
    plans:a.samples.map(p=>({id:p.id,partnerPairs:copy(p.partnerPairs),support:ref(p.support),rescues:p.rescues.map(ref),
     anchorAssignments:copy(p.anchorAssignments),actualEffect:null}))});
  }else{
   conditions.push({candidateId:c.id,source:'native-formation-scope',scopeObligations:obligations,
    additionalRequirements:c.family==='huaqi'?copy(c.nativeScreen.requirements):[],
    focusActorIds:copy(h?.focusActorIds??[]),incidentActionIds:copy(h?.incidentActionIds??[]),formationRefs:copy(h?.formationRefs??[]),
    h7Status:c.family==='huaqi'?scope?.h7?.status??null:null,actualFormation:null});
   if(c.family!=='huaqi'){rows.push(unavailable(c.id,'following-family-allocation-not-modeled'));continue;}
   const pair=scope?.formations.find(f=>f.id===c.nativeScreen.formationId&&f.layer==='stem'&&f.dayParticipates);
   const actorIds=pair?.positions.map(p=>'visible:'+p);
   if(!actorIds||actorIds.length!==2||new Set(actorIds).size!==2||!actorIds.every(id=>scope.actors.some(a=>a.id===id))){
    rows.push(unavailable(c.id,'native-day-pair-unavailable'));continue;
   }
   rows.push({id:c.id,modeled:true,source:'native-day-pair-if-transformation-assumed',nativeStatus:'hypothetical-only',exhaustive:true,
    plans:[{id:pair.id,partnerPairs:[actorIds],formationId:pair.id,actualEffect:null}]});
  }
 }
 return {conditions,allocationEvidence:rows,allocationCoexistence:solveAllocationCoexistence(rows),actualFormation:null,
  actualCompatibility:null,selectionAuthority:false};
}
