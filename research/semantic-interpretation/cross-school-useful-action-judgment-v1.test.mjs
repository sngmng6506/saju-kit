import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeUsefulActionJudgment,USEFUL_ACTION_JUDGMENT_VERSION} from 'saju-kit/service';
const wk=w=>JSON.stringify([w.ruleId,w.witnessId]),grounded=w=>['direct-root-route','route-with-indirect-supply'].includes(w.state);
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:USEFUL_ACTION_JUDGMENT_VERSION};
test('36 charts: preserve candidate sets, compare same objective, hold conflicting order, exact rescue',()=>{
 let objectives=0,options=0,orders=0,conflicts=0,rescues=0;
 for(let i=0;i<36;i++){
 const r=analyzeUsefulActionJudgment({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 assert.equal(r.usefulElement,null);assert.ok(!Object.hasOwn(r.priorities,'review'));
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const p=r.priorities.frames[0].scenarios[j],cap=r.capacity.frames[0].scenarios[j];
 for(const [k,c] of s.candidates.entries()){
 const w=new Map(cap.candidates[k].witnesses.map(w=>[wk(w),w])),o=p.candidates.find(x=>x.candidateId===c.candidateId);
 assert.deepEqual(c.witnesses.map(wk),[...w.keys()]);
 for(const [now,old] of [[c.supportObjectives,o.supportObjectives],[c.rescueObjectives,o.rescueObjectives]])for(const [n,x] of now.entries()){
 const b=old[n];assert.deepEqual(x.options.map(a=>a.actorId),b.options.map(a=>a.actorId));
 assert.deepEqual(x.originalReviewOrder,b.reviewOrder);
 for(const [z,a] of x.options.entries()){
 assert.deepEqual(a.witnesses.map(wk),b.options[z].witnessRefs.map(wk));
 assert.deepEqual(a.groundedRefs.map(wk),b.options[z].witnessRefs.filter(ref=>grounded(w.get(wk(ref)))).map(wk));
 assert.equal(a.groundedDamageObserved,c.damageContexts.some(d=>d.actorId===a.actorId&&grounded(d)));
 if(x.threat)for(const ref of a.witnesses){const y=w.get(wk(ref));assert.equal(y.threatRuleId,x.threat.ruleId);assert.equal(y.threatWitnessId,x.threat.witnessId);}
 assert.equal(a.actualPriority,null);
 }
 const ready=x.options.filter(a=>a.groundedRefs.length).map(a=>a.actorId),pending=x.options.filter(a=>!a.groundedRefs.length).map(a=>a.actorId);
 assert.deepEqual(x.groundedActorIds,ready);assert.deepEqual(x.pendingActorIds,pending);
 const conflict=x.options.filter(a=>a.groundedRefs.length&&a.groundedDamageObserved).map(a=>a.actorId);
 assert.deepEqual(x.conflictingActorIds,conflict);
 assert.deepEqual(x.reviewOrder,s.completeScope&&ready.length&&pending.length&&!conflict.length?[ready,pending]:null);
 if(x.reviewOrder)orders++;if(x.orderWithheldForConflict)conflicts++;if(x.threat)rescues++;
 objectives++;options+=x.options.length;
 }
 assert.equal(c.selectedElement,null);
 }
 for(const [k,c] of s.climate.entries()){
 const old=p.climate[k];assert.equal(c.conditionResolved,false);
 assert.deepEqual((c.groups??[c.ungrouped]).map(g=>g.members.map(m=>m.stem)),(old.groups??[old.ungrouped]).map(g=>g.members.map(m=>m.stem)));
 for(const g of c.groups??[c.ungrouped])for(const m of g.members)for(const a of m.options)assert.equal(a.stem,m.stem);
 }
 }
 }
 assert.ok(objectives>0&&options>0&&rescues>0);
 console.log('V52_USEFUL_ACTION '+JSON.stringify({objectives,options,orders,conflicts,rescues}));
});
test('provisional scope remains restricted',()=>{
 const r=analyzeUsefulActionJudgment({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);assert.equal(r.usefulElement,null);
});
