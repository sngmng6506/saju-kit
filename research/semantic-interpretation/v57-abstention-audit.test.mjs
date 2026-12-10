import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnoseOriginalWitness,diagnoseCandidate} from './v57-abstention-audit.mjs';
const w={ruleId:'r',witnessId:'w',state:'basis-unresolved',edges:[{kind:'generate',sourceBasis:null,targetBasis:'direct-root-observed'}],unresolvedClassicalConditions:['resource-heavy','resource-heavy']};
const p={ruleId:'r',witnessId:'w',hiddenRoles:[{}],alternatives:[{state:'projected-route-grounded'}]};
test('alternative screen is not original efficacy',()=>{
 const r=diagnoseOriginalWitness(w,p,true);
 assert.equal(r.basis,false);assert.equal(r.projectionGrounded,true);assert.equal(r.nextReview,'grounded-alternative-already-available');assert.deepEqual(r.classicalConditions,['resource-heavy']);assert.equal(r.actualEffect,null);
 assert.equal(diagnoseOriginalWitness(w,p,false).nextReview,'scope-completion');
});
test('grounded direction retains separate classical conditions',()=>{
 const r=diagnoseOriginalWitness({...w,state:'direct-root-route',edges:[{kind:'generate',sourceBasis:'direct-root-observed',targetBasis:'direct-root-observed'}]},p,true);
 assert.equal(r.nextReview,'classical-effect-conditions');assert.deepEqual(r.classicalConditions,['resource-heavy']);assert.equal(r.actualEffect,null);
});
test('candidate triage never promotes absence or selects a pattern',()=>{
 const c={graphCovered:true,supportRouteIds:[],pendingThreatRouteIds:[],uncoveredGroundedThreatIds:[],coveredGroundedThreatIds:[],contactReviewPairs:[]},m={obligations:[]};
 assert.equal(diagnoseCandidate(c,m,false).primary,'scope-completion');
 assert.equal(diagnoseCandidate(c,m,true).primary,'support-basis-review');
 const r=diagnoseCandidate({...c,supportRouteIds:['s'],coveredGroundedThreatIds:['d']},m,true);
 assert.equal(r.primary,'rescue-effect-review');assert.equal(r.actualSelection,null);
});

test('visible-only source has no projection alternative and remains a valid observation',()=>{
 const r=diagnoseOriginalWitness({...w,state:'direct-root-route',edges:[{kind:'generate',sourceBasis:'direct-root-observed',targetBasis:'direct-root-observed'}]},null,true);
 assert.equal(r.projectionCovered,false);assert.equal(r.projectionGrounded,false);assert.equal(r.basis,true);assert.equal(r.nextReview,'classical-effect-conditions');assert.ok(!r.blockers.includes('no-joint-exact-projection-observed'));
});
