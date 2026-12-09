import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeHiddenPatternRoutes,HIDDEN_PATTERN_ROUTE_VERSION} from 'saju-kit/service';
import {enumerateHiddenProjectionAssignments} from '../../src/features/service/hidden-pattern-route-v1.js';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]);
test('joint assignment rejects occupied or duplicate slots',()=>{
 const profiles=new Map([['a',{slot:'year'}],['b',{slot:'month'}],['c',{slot:'hour'}]]);
 const role=(name,ids)=>({role:name,hiddenId:name,projected:ids.map(actorId=>({actorId}))});
 assert.deepEqual(enumerateHiddenProjectionAssignments({anchor:'hidden',helper:'a'},[role('anchor',['a','b'])],profiles).map(x=>x.roles),[{anchor:'b',helper:'a'}]);
 assert.deepEqual(enumerateHiddenProjectionAssignments({one:'h1',two:'h2'},[role('one',['a','b']),role('two',['a'])],profiles).map(x=>x.roles),[{one:'b',two:'a'}]);
});
const opts={birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:HIDDEN_PATTERN_ROUTE_VERSION};
test('36 charts: projected roles preserve original identity, direction and exact threat assignment',()=>{
 let witnesses=0,alternatives=0,grounded=0,rescues=0,arrivals=0;
 for(let i=0;i<36;i++){
 const r=analyzeHiddenPatternRoutes({...opts,birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0}});
 const access=r.transit.access,pattern=access.capacity.v2.review.pattern.frames[0];
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const a=access.frames[0].scenarios[j],cap=access.capacity.frames[0].scenarios[j],profiles=new Map(cap.profiles.map(p=>[p.actorId,p]));
 for(const [k,c] of s.candidates.entries()){
 const old=a.candidates[k],raw=pattern.candidates.find(x=>x.candidateId===c.candidateId),byWitness=new Map(c.witnesses.map(w=>[wk(w),w]));
 assert.deepEqual(c.witnesses.map(wk),old.witnesses.map(wk));
 for(const w of c.witnesses){
 const original=raw.rules.find(x=>x.ruleId===w.ruleId).witnesses.find(x=>x.id===w.witnessId);
 assert.equal(w.actualEffect,null);witnesses++;
 for(const q of w.alternatives){
 assert.deepEqual(Object.keys(q.roles),Object.keys(original.roles));
 assert.equal(new Set(Object.values(q.roles).map(id=>profiles.get(id).slot)).size,Object.keys(q.roles).length);
 for(const [role,id] of Object.entries(q.roles)){
 const h=w.hiddenRoles.find(x=>x.role===role);
 if(!h)assert.equal(id,original.roles[role]);else assert.ok(h.projected.some(b=>b.actorId===id));
 }
 assert.deepEqual(q.edges.map(e=>[e.originalFromActorId,e.originalToActorId,e.kind]),original.edges.map(e=>[e.from,e.to,e.kind]));
 assert.ok(q.requiredTransitLayers.every(l=>s.activeLayers.includes(l)));
 if(!s.completeScope)assert.equal(q.state,'scope-incomplete');
 if(q.state==='projected-route-grounded'){assert.ok(q.edges.length&&q.edges.every(e=>e.observed&&e.kind!=='combine'));assert.ok(q.bridges.every(b=>b.unclashedSubstantial&&!b.combinationContactIds.length));grounded++;}
 if(w.kind==='rescue'){
 const t=byWitness.get(key([w.threatRuleId,w.threatWitnessId]));
 assert.equal(q.projectedThreatRefs.length,1);
 const matched=t.alternatives.find(x=>x.id===q.projectedThreatRefs[0].alternativeId);
 assert.ok(Object.entries(matched.roles).every(([role,id])=>q.roles[role]===id));rescues++;
 }
 assert.equal(q.actualEffect,null);alternatives++;
 }
 }
 for(const x of c.monthArrivalContexts){assert.ok(pattern.changeReview.candidates.some(y=>y.id===x.changeId&&y.kind==='month-hidden-arrival'));for(const l of x.links){assert.ok(byWitness.get(wk(l)).alternatives.some(a=>a.id===l.alternativeId));arrivals++;}}
 }
 }
 }
 assert.ok(witnesses>0&&alternatives>0);
 console.log('V53_HIDDEN_PATTERN '+key({witnesses,alternatives,grounded,rescues,arrivals}));
});
test('provisional chart has no projected routes',()=>{
 const r=analyzeHiddenPatternRoutes({...opts,birthBasis:'provisional-chart',birth:{y:1990,m:3,d:15,hh:12,mm:0}});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
