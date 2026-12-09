import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeInterpretationConflicts,INTERPRETATION_CONFLICT_VERSION} from 'saju-kit/service';
const opts={policy:INTERPRETATION_CONFLICT_VERSION,birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun']};
const key=JSON.stringify;
test('36 charts: exact controller roles, climate contact endpoints and dual roles',()=>{
 let balanceRefs=0,climateContacts=0,dualRoles=0;
 for(let i=0;i<36;i++){
 const birth={y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0};
 const r=analyzeInterpretationConflicts({...opts,birth}),p=r.pattern.frames[0],f=r.frames[0];
 const actors=new Map([...r.pattern.natalActors,...p.arrivals].map(a=>[a.id,a]));
 const climate=r.strengthUseful.authority.sourceReview;
 assert.equal(r.actualOutcome,null);assert.equal(f.candidates.length,p.candidates.length);
 for(const c of p.candidates){
 const row=f.candidates.find(x=>x.candidateId===c.candidateId);
 const ref=(q,w)=>({ruleId:q.ruleId,witnessId:w.id,scope:w.scope,requiredTransitLayers:w.requiredTransitLayers});
 const ws=c.rules.flatMap(q=>q.witnesses.map(w=>({q,w})));
 const damage=ws.filter(x=>x.q.kind==='damage');
 const expectedBalance=damage.flatMap(({q,w})=>r.strengthUseful.branches.flatMap(b=>[...new Set(w.edges.filter(e=>e.kind==='control').map(e=>e.from))].filter(id=>b.elements.some(e=>e.element===actors.get(id).element&&e.membership==='candidate')).map(id=>({...ref(q,w),actorId:id,element:actors.get(id).element,assumedDirection:b.assumedDirection,kind:'balance-candidate-controls-pattern-target',targetActorIds:[...new Set(w.edges.filter(e=>e.kind==='control'&&e.from===id).map(e=>e.to))],actualConflict:null}))));
 assert.deepEqual(row.balanceRefs,expectedBalance);
 const expectedClimate=ws.flatMap(({q,w})=>w.edges.filter(e=>['control','combine'].includes(e.kind)).flatMap(e=>[...new Set(e.kind==='control'?[e.to]:[e.from,e.to])].flatMap(id=>{
 const a=actors.get(id),req=climate.climate.requirementContext?.requirements.find(x=>x.stem===a.stem);
 const sourceIds=climate.candidates.filter(x=>x.stems.includes(a.stem)).map(x=>x.id);
 if(!sourceIds.length||a.layer!=='visible'||a.dayReference||a.scope==='natal'&&!req?.exactVisible.includes(a.position))return [];
 return [{...ref(q,w),routeKind:q.kind,fromActorId:e.from,toActorId:e.to,edgeKind:e.kind,climateActorId:id,stem:a.stem,sourceIds,supplyScope:a.scope==='transit'?'arriving-exact-stem':'observed-natal-exact-stem',otherNatalExactActorIds:(req?.exactVisible??[]).map(p=>'visible:'+p).filter(x=>x!==id),actualInterference:null}];
 })));
 assert.deepEqual(row.climateContacts,expectedClimate);
 const expectedActors=[...actors.keys()].filter(id=>damage.some(({w})=>w.edges.some(e=>e.kind==='control'&&e.from===id))&&ws.some(({q,w})=>q.kind==='rescue'&&w.roles.helper===id));
 assert.deepEqual(row.dualRoles.map(x=>x.actorId).sort(),expectedActors.sort());
 for(const x of row.dualRoles){
 assert.deepEqual(x.damageRefs,damage.filter(({w})=>w.edges.some(e=>e.kind==='control'&&e.from===x.actorId)).map(({q,w})=>ref(q,w)));
 assert.deepEqual(x.rescueRefs,ws.filter(({q,w})=>q.kind==='rescue'&&w.roles.helper===x.actorId).map(({q,w})=>ref(q,w)));
 const sets=x.damageRefs.flatMap(d=>x.rescueRefs.map(a=>[...new Set([...d.requiredTransitLayers,...a.requiredTransitLayers])].sort()));
 const distinct=[...new Set(sets.map(key))].map(JSON.parse);
 const minimal=distinct.filter(s=>!distinct.some(t=>t.length<s.length&&t.every(l=>s.includes(l))));
 assert.deepEqual(x.minimalLayerSets.map(s=>key([...s].sort())).sort(),minimal.map(key).sort());
 }
 balanceRefs+=row.balanceRefs.length;climateContacts+=row.climateContacts.length;dualRoles+=row.dualRoles.length;
 }
 }
 assert.ok(balanceRefs>0&&climateContacts>0);
 console.log('V50_INTERPRETATION_CONFLICT '+JSON.stringify({balanceRefs,climateContacts,dualRoles}));
});
test('provisional chart retains no conflict assertions',()=>{
 const r=analyzeInterpretationConflicts({...opts,birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart'});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].candidates,[]);
});
