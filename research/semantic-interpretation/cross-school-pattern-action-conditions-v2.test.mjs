import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternActionConditionsV2,PATTERN_ACTION_CONDITIONS_V2_VERSION} from 'saju-kit/service';
const key=JSON.stringify;
test('36 charts: preserve original witness and constraints, separate route control and contextual target roots',()=>{
 let witnesses=0,intrinsic=0,external=0,grounded=0,combine=0,missingTarget=0,killing=0;
 for(let i=0;i<36;i++){
 const r=analyzePatternActionConditionsV2({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:PATTERN_ACTION_CONDITIONS_V2_VERSION});
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const old=r.review.frames[0].scenarios[j],map=new Map(old.edges.map(e=>[e.id,e]));
 assert.deepEqual(s.activeLayers,old.activeLayers);
 for(const [k,c] of s.candidates.entries()){
 const prior=old.candidates[k];
 assert.equal(c.candidateId,prior.candidateId);
 assert.equal(c.witnesses.length,prior.witnesses.length);
 for(const [n,w] of c.witnesses.entries()){
 const p=prior.witnesses[n];
 assert.equal(w.witnessId,p.witnessId);assert.equal(w.ruleId,p.ruleId);assert.deepEqual(w.originalConcerns,p.concerns);assert.equal(w.originalScreen,p.screen);
 assert.deepEqual(w.edges.map(e=>e.edgeId),p.edgeIds);assert.equal(w.actualEffect,null);
 for(const e of w.edges){
 const raw=map.get(e.edgeId);
 assert.deepEqual(e.originalConcerns,raw.concerns);
 assert.deepEqual(e.pressure.map(x=>x.actorId),raw.otherSourcePressureIds);
 for(const x of e.pressure){
 const match=p.edgeIds.map(id=>map.get(id)).some(q=>q.kind==='control'&&q.fromActorId===x.actorId&&q.toActorId===raw.fromActorId);
 assert.equal(x.kind,match?'required-route-control':'external-control-contact');
 if(match)intrinsic++;else external++;
 }
 assert.ok(!e.prerequisites.some(x=>x.id.includes('target-root')));
 assert.deepEqual(e.combination.map(x=>x.contactId),raw.combinationContactIds);
 if(e.kind==='combine'){assert.ok(!e.prerequisites.some(x=>x.id==='source-root-evidence'));assert.ok(!['grounded-direction','grounded-direction-with-review'].includes(e.state));combine++;}
 else if(e.state.startsWith('grounded-direction')){assert.equal(raw.sourceRootObserved,true);if(raw.targetRootObserved!==true)missingTarget++;}
 if(!s.completeScope)assert.equal(e.state,'basis-unresolved');
 }
 if(w.state.startsWith('grounded-route')){assert.ok(s.completeScope&&w.edges.length&&w.edges.every(e=>e.state.startsWith('grounded-direction')));grounded++;if(w.ruleId==='killing-food')killing++;}
 witnesses++;
 }
 }
 }
 }
 assert.ok(witnesses>0&&intrinsic>0&&external>0&&grounded>0&&combine>0);
 console.log('V52_ACTION_CONDITIONS '+key({witnesses,intrinsic,external,grounded,combine,missingTarget,killing}));
});
test('restricted chart remains unavailable for action inference',()=>{
 const r=analyzePatternActionConditionsV2({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:PATTERN_ACTION_CONDITIONS_V2_VERSION});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
