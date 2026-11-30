import test from 'node:test';
import assert from 'node:assert/strict';
import {produceNatalEvidence} from './natal-evidence-producer.mjs';
import {transformationObservation} from './request-observation.mjs';
import {STEMS,BRANCHES} from '../../src/core/ganji.js';
const slots=['year','month','day','hour'];
const chart=(stems,partial=false)=>({pillars:Object.fromEntries(slots.map((k,i)=>{
 const stem=stems[i],branch=BRANCHES[STEMS.indexOf(stem)%2];
 return [k,partial&&k==='hour'?null:{stem,branch,text:stem+branch}];
}))});
const kinds=new Set(['stem-combination-observed','shared-participant-competition-observed','uncontested-substantial-root-observed','natal-generate-edge-observed','natal-control-edge-observed','target-element-root-slot-observed','external-visible-target-projection-observed','literal-predicate-observed']);
for(const [name,stems] of [['earth',['기','병','갑','경']],['metal',['경','무','을','정']],['water',['신','갑','병','임']],['wood',['임','경','정','기']],['fire',['계','병','무','을']],['competition',['갑','기','갑','경']],['no-pair',['갑','병','무','경']]])for(const partial of [false,true]){
 test(name+' partial='+partial,()=>{
  const saju=chart(stems,partial),before=structuredClone(saju);
  const r=produceNatalEvidence({saju});
  assert.equal(r.status,partial?'partial':'diagnostic',r.reason);
  assert.equal(r.decisionAuthority,false);
  assert.ok(Object.isFrozen(r));
  assert.ok(Object.isFrozen(r.reviews));
  assert.equal(r.reviews.length===0,name==='no-pair');
  for(const c of r.reviews){
   assert.equal(c.formationStatus,'unresolved');
   assert.equal(c.decisionAuthority,false);
   assert.equal(new Set(c.facts.map(f=>f.id)).size,c.facts.length);
   assert.ok(Object.isFrozen(c.facts));
   assert.equal(c.facts.find(f=>f.kind==='stem-combination-observed').state,'supported');
   assert.equal(c.facts.find(f=>f.kind==='shared-participant-competition-observed').state,name==='competition'?'supported':partial?'unresolved':'opposed');
   assert.equal(c.facts.filter(f=>f.kind==='uncontested-substantial-root-observed').length,2);
   for(const f of c.facts){
    assert.ok(kinds.has(f.kind));
    assert.equal(f.candidateId,c.candidateId);
    assert.equal(f.evidenceKind,'natal-structural-observation');
    assert.equal(f.effective,null);
    assert.equal(f.decisionAuthority,false);
    assert.ok(Object.isFrozen(f));
    if(partial&&f.kind!=='literal-predicate-observed')assert.notEqual(f.state,'opposed');
   }
  }
  assert.deepEqual(saju,before);
  assert.deepEqual(produceNatalEvidence({saju,request:transformationObservation(saju)}),r);
 });
}
test('foreign observation rejected',()=>{const a=chart(['기','병','갑','경']),b=structuredClone(a);assert.throws(()=>produceNatalEvidence({saju:b,request:transformationObservation(a)}),TypeError);});
test('mutated observation rejected',()=>{const a=chart(['기','병','갑','경']),request=transformationObservation(a);a.pillars.hour=null;assert.throws(()=>produceNatalEvidence({saju:a,request}),TypeError);});
