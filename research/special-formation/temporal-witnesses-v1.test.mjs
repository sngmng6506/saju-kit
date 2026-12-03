import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,getWolun} from '../../src/index.js';
import {analyzeTemporalWitnesses} from './temporal-witnesses-v1.mjs';
import {buildTemporalObjectivesBundle} from './temporal-objectives-v1.mjs';
const id=(...x)=>JSON.stringify(x);
const unique=xs=>[...new Set(xs.filter(Boolean))];
const at=t=>({...t,timeBasis:'UTC+09:00'});
const totals={complete:0,partial:0,provisional:0,witnesses:0,kinds:{},alternatives:0,actors:0,groups:0,groupContacts:0,rootContacts:0,arrivalRefs:0,rescues:0,damageGroupWitnesses:0,stableWitnessComparisons:0};
function inspect(input){
 const before=JSON.stringify(input),b=analyzeTemporalWitnesses(input),{witnessReview:r,...previous}=b;
 const {pattern:p,result}=buildTemporalObjectivesBundle(input);
 assert.deepEqual(previous,result);assert.equal(JSON.stringify(input),before);
 assert.equal(r.decisionAuthority,false);
 for(const k of ['formed','broken','rescued','actualForce','actualOutcome','score'])assert.equal(r[k],null);
 if(!b.temporal.observations){assert.deepEqual(r.witnesses,[]);assert.deepEqual(r.actors,[]);totals.provisional++;return b;}
 const obs=b.temporal.observations,am=new Map(r.actors.map(x=>[x.id,x])),lm=new Map(b.review.layers.map(x=>[x.id,x])),ar=new Map(b.review.arrivals.map(x=>[x.id,x])),wm=new Map(r.witnesses.map(x=>[x.id,x]));
 assert.equal(am.size,r.actors.length);assert.equal(wm.size,r.witnesses.length);
 assert.deepEqual(r.candidates.map(x=>x.candidateId),p.reviews.map(x=>x.candidateId));
 const expected=p.reviews.filter(x=>x.status!=='out-of-scope').flatMap(q=>q.rules.flatMap(rule=>rule.witnesses.map(w=>({q,rule,w}))));
 assert.equal(expected.length,r.witnesses.length);
 for(const {q,rule,w} of expected){
  const x=wm.get(id(q.candidateId,rule.id,w.id));assert.ok(x);assert.equal(x.effective,null);assert.deepEqual(x.roles,w.roles);assert.deepEqual(x.edges,w.edges);
  assert.deepEqual(x.mandatoryActorIds,unique([...Object.values(w.roles),...w.edges.flatMap(e=>[e.from,e.to])]));
  assert.ok(x.mandatoryActorIds.every(k=>am.has(k)));
  assert.deepEqual(x.alternatives.map(a=>a.binding),w.anchorBindings??[]);
  for(const a of x.alternatives){assert.deepEqual(a.actorIds,unique([a.binding.anchorId,a.binding.targetId,...(a.binding.edge?[a.binding.edge.from,a.binding.edge.to]:[])]));assert.ok(a.actorIds.every(k=>am.has(k)));assert.equal(a.effective,null);}
  if(rule.kind==='rescue'){const d=wm.get(x.threatId);assert.equal(d.kind,'damage');assert.equal(d.candidateId,x.candidateId);assert.equal(d.ruleId,rule.threatRuleId);assert.equal(d.witnessId,w.threatWitnessId);totals.rescues++;}
  else assert.equal(x.threatId,null);
  if(rule.kind==='damage'&&x.mandatoryActorIds.some(k=>am.get(k).layer==='group'))totals.damageGroupWitnesses++;
  totals.kinds[rule.kind]=(totals.kinds[rule.kind]??0)+1;totals.alternatives+=x.alternatives.length;
 }
 for(const a of r.actors){
  assert.equal(a.effective,null);assert.equal(a.layers.length,obs.layers.length);
  if(a.layer==='group'){
   const g=p.access.groups.find(g=>g.id===a.id);assert.ok(g);assert.deepEqual(a.slots.map(s=>s.id),g.positions.map(pos=>'branch:'+pos));assert.ok(!b.natal.formation.actors.some(x=>x.id===a.id));assert.equal(a.transformationConfirmed,null);
   for(const l of a.layers){assert.equal(l.transformationConfirmed,null);assert.equal(l.effective,null);assert.ok(!Object.hasOwn(l,'arrivals'));assert.deepEqual(l.constituentContacts.map(c=>[c.position,c.signals]),obs.pairs.filter(p=>p.left===lm.get(l.layerId).layer&&g.positions.includes(p.right)&&p.branchSignals.length).map(p=>[p.right,p.branchSignals]));totals.groupContacts+=l.constituentContacts.length;}
   totals.groups++;
  }else{
   assert.ok(b.natal.formation.actors.some(x=>x.id===a.id));
   for(const l of a.layers){assert.equal(l.effective,null);assert.ok(l.arrivals.every(x=>ar.get(x.arrivalId)?.layerId===l.layerId));assert.equal(l.arrivals.length,b.review.arrivals.filter(x=>x.layerId===l.layerId).length);if(a.layer==='hidden')assert.deepEqual(l.stemCombinationContacts,[]);
    for(const c of l.rootContacts){assert.ok(c.rootIds.every(k=>a.rootIds.includes(k)));assert.ok(obs.pairs.some(p=>p.left===lm.get(l.layerId).layer&&p.right===c.position&&JSON.stringify(p.branchSignals)===JSON.stringify(c.signals)));assert.equal(c.effective,null);}
    totals.rootContacts+=l.rootContacts.length;totals.arrivalRefs+=l.arrivals.length;
   }
  }
 }
 totals[r.completeHour?'complete':'partial']++;totals.actors+=r.actors.length;totals.witnesses+=r.witnesses.length;
 return b;
}
const births=[{y:1980,m:2,d:9,hh:12,mm:0},{y:2000,m:6,d:15,hh:12,mm:0},{y:1992,m:11,d:12,hh:8,mm:30}];
for(const [i,birth] of births.entries())test('full witness references are fixed across targets '+i,()=>{
 const targets=[at(getWolun(2026,1).startsAt),at({y:2026,m:6,d:15,hh:0,mm:0})];
 const [a,b]=targets.map(target=>inspect({birth,birthBasis:'verified-chart',gender:i===1?'여':'남',target}));
 assert.deepEqual(a.witnessReview.witnesses,b.witnessReview.witnesses);assert.deepEqual(a.witnessReview.candidates,b.witnessReview.candidates);totals.stableWitnessComparisons++;
});
test('calendar-realizable V10 group damage witness exposes constituent slots',()=>{
 // Search only the expected solar month in a synthetic future year.
 let birth;
 for(let d=1;d<=7;d++){const b={y:2059,m:8,d,hh:21,mm:30};const s=getSaju(b);
  if(Object.values(s.pillars).map(p=>p?.text).join(' ')==='기묘 신미 임인 신해'){birth=b;break;}}
 assert.ok(birth,'calendar fixture not found');
 const b=inspect({birth,birthBasis:'verified-chart',gender:'남',target:at({y:2080,m:6,d:15,hh:0,mm:0})}),r=b.witnessReview;
 const w=r.witnesses.find(w=>w.kind==='damage'&&w.mandatoryActorIds.some(k=>r.actors.some(a=>a.id===k&&a.layer==='group')));
 assert.ok(w);const g=r.actors.find(a=>a.layer==='group'&&w.mandatoryActorIds.includes(a.id));assert.ok(g.slots.length===3);assert.ok(g.layers.some(l=>l.constituentContacts.length));
 assert.ok(!b.review.roleContacts.some(a=>a.natalActorId===g.id));
});
test('partial and provisional preserve coverage limits',()=>{
 const target=at({y:2026,m:6,d:15,hh:0,mm:0}),birth=births[0];
 const b=inspect({birth:{y:birth.y,m:birth.m,d:birth.d},birthBasis:'verified-chart',gender:'남',target});assert.equal(b.witnessReview.status,'partial');assert.ok(b.witnessReview.actors.every(a=>a.position!=='hour'&&!a.slots?.some(s=>s.position==='hour')));
 const p=inspect({birth,birthBasis:'provisional-chart',target});assert.equal(p.witnessReview.status,'unavailable');
});
test.after(()=>console.log('D6_WITNESS_TOTALS '+JSON.stringify(totals)));
