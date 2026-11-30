import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewFormationQuality} from './lib/formation-quality-review.mjs';
const data=JSON.parse(readFileSync(new URL('../test/fixtures/transformation-opposition-challenge-v1.json',import.meta.url),'utf8')).cases;
const rows=data.map(c=>{
 const review=reviewFormationQuality(chartFromText(c.pillars));
 return {id:c.id,sourceFormation:c.sourceFormation,sourceQuality:c.sourceQuality,candidates:c.occurrenceIds.map(id=>{
  const q=review.candidates.find(x=>x.candidateId===id);if(!q)throw Error('missing '+id);
  return {id,formation:q.formationState,conditionalFormation:q.conditionalFormation,issues:q.issues.map(x=>({kind:x.kind,actorId:x.actorId,recipientId:x.recipientId,screened:x.screened,assumedOtherCandidateId:x.assumedOtherCandidateId,rescue:x.rescue.map(r=>({kind:r.kind,routeId:r.routeId,screened:r.screened,assumedCandidateId:r.assumedCandidateId})),states:x.states})),qualityConclusion:q.qualityConclusion};
 })};
});
console.log(JSON.stringify({version:'formation-quality-audit-v1',rows,accuracy:null,selectionAuthority:false},null,2));
