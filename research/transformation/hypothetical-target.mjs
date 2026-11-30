import {transformationObservation} from './request-observation.mjs';
import {observeCompetition} from './competition.mjs';
import {elementRelation} from '../../src/core/elements.js';

const slots=['year','month','day','hour'];
export function observeHypotheticalTargets({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const force=observation.stemForce();
 const competition=observeCompetition(slots.map(k=>saju.pillars[k]?.stem??null));
 const actors=force.occurrences;
 const reviews=competition.candidates.map(c=>{
  const participantIds=c.participants.map(p=>'visible:'+p);
  const id=JSON.stringify(['hypothetical-target',c.id]);
  const assumptionId=JSON.stringify(['assume-transformation',c.id]);
  const external=actors.filter(a=>!participantIds.includes(a.id));
  const relations=external.map(a=>{
   const relation=elementRelation(a.element,c.target);
   return {occurrenceId:a.id,element:a.element,layer:a.layer,position:a.position,relation,
    scope:'external-natal-occurrence-to-hypothetical-target',actualEffect:null};
  });
  return {candidateId:c.id,assumption:{id:assumptionId,state:'unresolved',scope:'counterfactual-only'},
   target:{id,element:c.target,stem:null,polarity:null,position:null,force:null,tenGod:null},
   participants:participantIds.map(p=>{
    const a=actors.find(x=>x.id===p);
    if(!a)throw Error('missing participant');
    return {occurrenceId:p,originalElement:a.element,originalStem:a.stem,
     hypotheticalDisposition:'unresolved',effectiveRetention:null};
   }),
   externalRelations:relations,competingCandidateIds:competition.conflicts.filter(x=>x.candidateIds.includes(c.id)).flatMap(x=>x.candidateIds.filter(i=>i!==c.id)),
   rootAccess:null,allocation:null,actualTransformation:null,decisionAuthority:false,
   evidenceForFormation:false};
 });
 return {version:'hypothetical-target-v1',status:force.completeHour?'diagnostic':'partial',reviews,
  limitations:['one-candidate-per-hypothesis','participants-not-independent-external-donors','no-pillar-rewrite','no-target-polarity-or-position','no-formation-evidence-from-assumed-formation'],decisionAuthority:false};
}
