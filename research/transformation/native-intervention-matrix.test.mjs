import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {STEMS,BRANCHES} from '../../src/core/ganji.js';

const slots=['year','month','day','hour'];
// Valid individual stem/branch pairs. These are structural stress fixtures,
// not a claim that every four-pillar combination corresponds to a birth date.
const chart=(stems,month,partial)=>({pillars:Object.fromEntries(slots.map((k,i)=>{
 const stem=stems[i],parity=STEMS.indexOf(stem)%2;
 const branch=BRANCHES[(2*((month+i*2)%6)+parity)%12];
 return [k,partial&&k==='hour'?null:{stem,branch,text:stem+branch}];
}))});
const patterns=[
 {name:'two-mediators',stems:['경','임','갑','계']},
 {name:'protection',stems:['경','병','갑','무']},
 {name:'competing-combination',stems:['갑','기','갑','경']},
 {name:'single-element',stems:['갑','을','갑','을']},
 {name:'mixed-generation-control',stems:['신','계','을','정']}
];
for(const {name,stems} of patterns)for(let month=0;month<6;month++)for(const partial of [false,true]){
 test('native intervention matrix: '+name+' season='+month+' partial='+partial,()=>{
  const saju=chart(stems,month,partial),before=structuredClone(saju);
  const r=reviewIntegratedTransformation({saju});
  assert.equal(r.status,partial?'partial':'diagnostic',JSON.stringify(r.issues));
  assert.deepEqual(r.issues,[]);
  const natal=r.stages.natalActions,d=natal.unifiedActionBaseline.dependencies;
  assert.equal(d.status,r.status);
  assert.equal(d.coverageComplete,false);
  assert.equal(d.actualRelief,null);
  assert.equal(d.allocation,null);
  assert.equal(d.jointSufficiencyState,'unresolved');
  const paths=d.routes.map(q=>q.pathId);
  assert.equal(new Set(paths).size,paths.length);
  assert.equal(d.pairs.length,paths.length<2?0:paths.length*(paths.length-1)/2);
  for(const p of d.pairs){
   assert.ok(p.pathIds.every(id=>paths.includes(id)));
   assert.equal(p.jointSufficiencyState,'unresolved');
   assert.equal(p.independenceState,'unresolved');
   assert.equal(p.contentionState,'unresolved');
  }
  for(const ref of d.sharedReferences){
   assert.ok(ref.pathIds.length>=2);
   assert.ok(ref.pathIds.every(id=>paths.includes(id)));
   assert.ok(ref.mandatoryPathIds.every(id=>ref.pathIds.includes(id)));
  }
  if(name==='two-mediators'){
   const routes=d.routes.filter(q=>q.edgeId==='visible:year>visible:day'&&q.kind==='mediation');
   assert.equal(routes.length,partial?1:2);
  }
  if(name==='protection')assert.ok(d.routes.some(q=>q.edgeId==='visible:year>visible:day'&&q.kind==='protection'));
  if(name==='single-element'){
   assert.equal(natal.recipientContext.actions.length,0);
   assert.equal(natal.controlContext.actions.length,0);
   assert.equal(paths.length,0);
  }
  if(partial)assert.ok(d.routes.every(q=>!q.modeledResourceCoverage&&q.mandatoryRootIds.length===0));
  for(const candidate of r.reviews){
   assert.equal(candidate.actualTransformation,null);
   assert.equal(candidate.formationStatus,'unresolved');
   assert.equal(candidate.maintenanceStatus,'unresolved');
  }
  assert.deepEqual(saju,before);
 });
}
