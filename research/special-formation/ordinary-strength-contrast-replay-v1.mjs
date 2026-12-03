import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {collectStrengthEvidence,resolveStrengthEvidence} from '../../src/features/strength-decision-v1/index.js';
import {reviewFormationScope} from './formation-scope-v1.mjs';
import {reviewChallenges} from './strength-model-dependence-v1.mjs';

const packet=JSON.parse(readFileSync(new URL('./ordinary-strength-contrast-intake-v1.json',import.meta.url),'utf8'));
const metric=(rows,flag)=>({n:rows.length,agree:rows.filter(r=>!flag(r)&&r.direction===r.reference).length,
 disagree:rows.filter(r=>!flag(r)&&r.direction!==null&&r.direction!==r.reference).length,
 abstain:rows.filter(r=>flag(r)||r.direction===null).length});
export function replayOrdinaryContrasts(){
 const rows=packet.cases.map(c=>{
  const args={saju:chartFromReference(c.pillars),birthBasis:'verified-chart'},before=JSON.stringify(args);
  const e=collectStrengthEvidence(args),r=resolveStrengthEvidence(e),f=reviewFormationScope(args);
  const conditionalMargin=Object.fromEntries(['output','wealth','officer'].map(k=>[k,{min:Math.min(...e.interaction.rows.map(x=>x.support-x.burden[k]))/1e6}]));
  const row={direction:r.direction,grounds:r.decision.grounds,conditionalMargin,actualForce:null};
  const v=reviewChallenges(row,f);
  assert.equal(JSON.stringify(args),before);
  assert.equal(e.standard.scope,'ordinary-chart-assumption');
  assert.equal(v.actualDirection,null);assert.equal(v.decisionAuthority,false);
  assert.ok(!v.route.challenge||r.direction==='strong');assert.ok(!v.peer.challenge||r.direction==='weak');
  return {id:c.id,source:c.source,reference:c.reference,basis:c.basis,exposure:c.exposure.length?'exposed-or-near':'unmatched',direction:r.direction,grounds:r.decision.grounds,conflicts:r.decision.conflicts,conditionalMargin,...v};
 });
 const unmatched=rows.filter(r=>r.exposure==='unmatched'),labeled=unmatched.filter(r=>r.reference!==null);
 const variants={fixed:()=>false,route:r=>r.route.challenge,peer:r=>r.peer.challenge,both:r=>r.route.challenge||r.peer.challenge};
 const results=Object.fromEntries(Object.entries(variants).map(([id,flag])=>[id,{...metric(labeled,flag),matchingLost:labeled.filter(r=>flag(r)&&r.direction===r.reference).map(r=>r.id),mismatchesWithheld:labeled.filter(r=>flag(r)&&r.direction!==r.reference).map(r=>r.id)}]));
 return {version:'ordinary-strength-contrast-replay-v1',decisionAuthority:false,independentGold:false,counts:{total:rows.length,unmatched:unmatched.length,labeled:labeled.length},results,
 unmatchedStructure:{sharedPeripheral:unmatched.filter(r=>r.peer.shared.length).map(r=>({id:r.id,reference:r.reference,direction:r.direction,shared:r.peer.shared})),routeEligible:unmatched.filter(r=>r.route.eligible).map(r=>r.id),peerEligible:unmatched.filter(r=>r.peer.eligible).map(r=>r.id)},rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(replayOrdinaryContrasts(),null,2));
