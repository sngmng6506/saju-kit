import {observeHypotheticalTargets} from './hypothetical-target.mjs';
import {elementRelation} from '../../src/core/elements.js';

const signature=r=>r.type+':'+r.direction;
export function reviewHypotheticalRelationDelta(input={}){
 const base=observeHypotheticalTargets(input);
 const reviews=base.reviews.map(c=>{
  const comparisons=c.externalRelations.map(e=>{
   const before=c.participants.map(p=>({participantId:p.occurrenceId,relation:elementRelation(e.element,p.originalElement)}));
   const after=e.relation;
   const matches=before.filter(p=>signature(p.relation)===signature(after)).map(p=>p.participantId);
   return {externalId:e.occurrenceId,externalElement:e.element,layer:e.layer,before,
    after:{targetId:c.target.id,relation:after},
    matchingParticipantIds:matches,
    change:matches.length===before.length?'matches-both':matches.length?'matches-one':'different-from-both',
    directionChangedFor:before.filter(p=>p.relation.direction!==after.direction).map(p=>p.participantId),
    relationTypeChangedFor:before.filter(p=>p.relation.type!==after.type).map(p=>p.participantId),
    actualChange:null};
  });
  return {candidateId:c.candidateId,assumptionId:c.assumption.id,comparisons,
   competingCandidateIds:c.competingCandidateIds,
   participantDisposition:'unresolved',actualTransformation:null,evidenceForFormation:false,decisionAuthority:false};
 });
 return {version:'hypothetical-relation-delta-v1',status:base.status,base,reviews,
  limitations:['compare-element-relations-not-action-edges','no-removal-or-retention-inferred','no-actual-effect','no-formation-evidence'],decisionAuthority:false};
}
