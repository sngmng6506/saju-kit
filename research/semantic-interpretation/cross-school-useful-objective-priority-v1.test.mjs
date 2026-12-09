import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeUsefulObjectivePriority,USEFUL_OBJECTIVE_PRIORITY_VERSION} from 'saju-kit/service';
const opts={policy:USEFUL_OBJECTIVE_PRIORITY_VERSION,birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),subset=(a,b)=>a.every(x=>b.includes(x));
test('36 charts: objective-local order, exact helper and climate grouping',()=>{
 let objectives=0,options=0,orders=0,climateMembers=0,rescueObjectives=0;
 for(let i=0;i<36;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeUsefulObjectivePriority({...opts,birth}),f=r.frames[0],p=r.review.pattern.frames[0],a=r.review.action.frames[0];
 assert.equal(r.usefulElement,null);assert.equal(r.selectionAuthority,false);
 for(const s of f.scenarios){
 const original=r.review.frames[0].scenarios.find(x=>key(x.activeLayers)===key(s.activeLayers));
 const actors=a.actors.filter(x=>x.id!=='visible:day'&&subset(x.requiredTransitLayers,s.activeLayers));
 const check=o=>{
 const met=o.options.filter(x=>x.screenMet).map(x=>x.actorId),pending=o.options.filter(x=>!x.screenMet).map(x=>x.actorId);
 assert.deepEqual(o.screenMetActorIds,met);assert.deepEqual(o.reviewActorIds,pending);
 assert.deepEqual(o.reviewOrder,s.completeScope&&met.length&&pending.length?[met,pending]:null);
 assert.equal(o.actualPriority,null);
 if(o.reviewOrder)orders++;objectives++;options+=o.options.length;
 };
 for(const c of s.climate){
 const src=r.strengthUseful.authority.sourceReview.candidates.find(x=>x.id===c.sourceId);
 assert.equal(c.sourceOrder,src.order);assert.equal(c.conditionResolved,false);
 assert.deepEqual(c.groups?.map(g=>g.members.map(m=>m.stem))??null,src.groups);
 for(const g of c.groups??[c.ungrouped])for(const m of g.members){
 assert.deepEqual(m.options.map(x=>x.actorId),actors.filter(x=>x.stem===m.stem).map(x=>x.id));
 for(const x of m.options)assert.equal(x.screenMet,s.completeScope&&x.exactRootIds.length>0&&!x.combinationContactIds.length);
 check(m);climateMembers++;
 }
 }
 for(const b of s.balance){
 const src=r.strengthUseful.branches.find(x=>x.assumedDirection===b.assumedDirection);
 assert.deepEqual(b.options.map(x=>x.actorId),actors.filter(x=>src.elements.some(e=>e.element===x.element&&e.membership==='candidate')).map(x=>x.id));
 }
 for(const c of s.candidates){
 const raw=p.candidates.find(x=>x.candidateId===c.candidateId),oc=original.candidates.find(x=>x.candidateId===c.candidateId);
 const native=new Map(raw.rules.flatMap(q=>q.witnesses.map(w=>[key([q.ruleId,w.id]),w])));
 const validate=(o,ws)=>{
 const expected=[...new Set(ws.flatMap(w=>{const role=native.get(wk(w)).roles;return (w.kind==='rescue'?[role.helper]:[role.helper,role.controller]).filter(id=>actors.some(a=>a.id===id));}))];
 assert.deepEqual(o.options.map(a=>a.actorId),expected);
 for(const a of o.options)for(const w of a.witnessRefs){
 const source=ws.find(q=>wk(q)===wk(w));assert.ok(source);
 const roles=native.get(wk(w)).roles;assert.ok(a.actorId===roles.helper||a.actorId===roles.controller);
 }
 check(o);
 };
 for(const o of c.supportObjectives)validate(o,oc.witnesses.filter(w=>w.kind==='support'&&w.ruleId===o.ruleId));
 for(const o of c.rescueObjectives){validate(o,oc.witnesses.filter(w=>w.kind==='rescue'&&w.threatRuleId===o.threat.ruleId&&w.threatWitnessId===o.threat.witnessId));rescueObjectives++;}
 assert.equal(c.elementContexts.length,5);assert.equal(c.selectedElement,null);
 }
 }
 }
 assert.ok(objectives>0&&options>0&&climateMembers>0&&rescueObjectives>0);
 console.log('V51_USEFUL_OBJECTIVES '+key({objectives,options,orders,climateMembers,rescueObjectives}));
});
test('provisional scope never prioritizes a candidate',()=>{
 const r=analyzeUsefulObjectivePriority({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);assert.equal(r.usefulElement,null);
});
