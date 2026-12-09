import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternActionReview,PATTERN_ACTION_REVIEW_VERSION} from 'saju-kit/service';
const opts={policy:PATTERN_ACTION_REVIEW_VERSION,birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
const subset=(a,b)=>a.every(x=>b.includes(x));
const key=JSON.stringify;
test('36 charts: scenario-local witness and root closure, exact rescue and uncertainty',()=>{
 let scenarios=0,witnesses=0,edges=0,met=0,rescues=0,dayContexts=0;
 for(let i=0;i<36;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzePatternActionReview({...opts,birth}),f=r.frames[0],p=r.pattern.frames[0],a=r.action.frames[0];
 assert.equal(f.scenarios.length,a.scenarios.length);
 for(const s of f.scenarios){
 const as=a.scenarios.find(x=>key(x.activeLayers)===key(s.activeLayers)),roots=new Map(as.rows.map(x=>[x.actorId,x]));
 assert.deepEqual(s.candidates.map(c=>c.candidateId),p.candidates.map(c=>c.candidateId));
 for(const c of s.candidates){
 const orig=p.candidates.find(x=>x.candidateId===c.candidateId);
 const expected=orig.rules.flatMap(q=>q.witnesses.filter(w=>subset(w.requiredTransitLayers,s.activeLayers)).map(w=>({q,w})));
 assert.deepEqual(c.witnesses.map(w=>[w.ruleId,w.witnessId]),expected.map(({q,w})=>[q.ruleId,w.id]));
 for(const w of c.witnesses){
 const raw=expected.find(x=>x.q.ruleId===w.ruleId&&x.w.id===w.witnessId);
 assert.deepEqual(w.edgeIds,raw.w.edges.map(e=>key([e.from,e.to,e.kind])));
 assert.deepEqual(w.unresolvedClassicalConditions,raw.q.unresolvedConditions);
 assert.equal(w.actualEffect,null);
 if(w.screen==='root-contact-screen-met'){assert.ok(s.completeScope&&w.edgeIds.length);assert.equal(w.concerns.length,0);met++;}
 if(w.dayContext){assert.equal(w.dayContext.unclashedRootObserved,roots.get('visible:day')?.unclashedRootObserved??null);dayContexts++;}
 witnesses++;
 }
 for(const t of c.threats){
 const refs=c.witnesses.filter(w=>w.kind==='rescue'&&w.threatRuleId===t.threat.ruleId&&w.threatWitnessId===t.threat.witnessId);
 assert.deepEqual(t.rescueRefs,refs.map(w=>({ruleId:w.ruleId,witnessId:w.witnessId})));
 assert.deepEqual(t.screenMetRescueRefs,refs.filter(w=>w.screen==='root-contact-screen-met').map(w=>({ruleId:w.ruleId,witnessId:w.witnessId})));
 assert.equal(t.actualResolution,null);rescues+=refs.length;
 }
 }
 for(const e of s.edges){
 assert.deepEqual(e.sourceRootIds,roots.get(e.fromActorId)?.unclashedSubstantialRootIds??[]);
 assert.deepEqual(e.targetRootIds,roots.get(e.toActorId)?.unclashedSubstantialRootIds??[]);
 assert.equal(e.actualEffect,null);
 if(e.screen==='root-contact-screen-met'){assert.equal(e.sourceRootObserved,true);assert.equal(e.targetRootObserved,true);assert.notEqual(e.kind,'combine');}
 if(e.kind==='combine')assert.ok(e.concerns.includes('combination-outcome-unresolved'));
 }
 assert.equal(new Set(s.edges.map(e=>e.id)).size,s.edges.length);
 scenarios++;edges+=s.edges.length;
 }
 }
 assert.ok(witnesses>0&&edges>0&&rescues>0&&dayContexts>0);
 console.log('V51_PATTERN_ACTION '+JSON.stringify({scenarios,witnesses,edges,met,rescues,dayContexts}));
});
test('provisional chart has no action-screen judgments',()=>{
 const r=analyzePatternActionReview({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
