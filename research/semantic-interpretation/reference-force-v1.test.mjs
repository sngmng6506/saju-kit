import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce,compareForceProfiles} from '../../src/core/relative-force.js';
import {analyzeReferenceForce,REFERENCE_FORCE_VERSION} from '../../src/features/reference/reference-force-v1.js';
const run=saju=>analyzeReferenceForce({saju,policy:REFERENCE_FORCE_VERSION});
test('all anchors reuse exact native profiles and occurrence edges',()=>{
 const saju=getSaju({y:2000,m:2,d:9,hh:12,mm:0}),a=run(saju),native=analyzeStemForceEvidence({saju}),r=observeRelativeForce(native);
 assert.deepEqual(a.forceEvidence.edges,r.edges);
 assert.equal(a.forceEvidence.comparisons.length,6);
 assert.deepEqual(new Set(a.forceEvidence.occurrenceNodes.map(x=>x.actorId)),new Set(a.actors.map(x=>x.id)));
 for(const ref of a.references){
  const o=native.occurrences.find(o=>o.id===ref.anchorId);
  assert.deepEqual(ref.force.profile,r.profiles[ref.anchorId]);
  assert.deepEqual(ref.force.protectionAndMediation,o.protectionAndMediation);
  assert.deepEqual(ref.force.controlReceived,o.controlReceived);
  assert.equal(ref.force.effectiveForce,null);
  assert.equal(ref.force.forceClass,null);
 }
 for(const c of a.forceEvidence.comparisons){
  const {left,right,...rest}=c;
  assert.deepEqual(rest,compareForceProfiles(r.profiles[left],r.profiles[right]));
 }
});
test('partial comparison remains unresolved and hour is unavailable',()=>{
 const a=run(getSaju({y:2000,m:2,d:9}));
 assert.equal(a.references[3].force,null);
 assert.equal(a.forceEvidence.comparisons.length,3);
 assert.ok(a.forceEvidence.comparisons.every(c=>c.relation==='unresolved'&&c.forceComparison===null));
 assert.ok(a.forceEvidence.edges.every(e=>e.effective===null));
});
test('policy is explicit and repeated calls do not share mutable results',()=>{
 const saju=getSaju({y:2000,m:2,d:9,hh:12,mm:0}),a=run(saju),b=run(saju);
 assert.deepEqual(a,b);a.references[0].force.profile.axes.principalSupport='probe';assert.deepEqual(run(saju),b);
 assert.throws(()=>analyzeReferenceForce({saju}));
});
