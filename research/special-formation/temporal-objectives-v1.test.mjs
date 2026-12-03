import test from 'node:test';
import assert from 'node:assert/strict';
import {getWolun,getSaju,analyzeTemporalContext} from '../../src/index.js';
import {analyzeTemporalObjectives} from './temporal-objectives-v1.mjs';
import {stemInfo} from '../../src/core/elements.js';
import {layerArrivals} from '../../src/features/transit/arrivals.js';
const at=t=>({...t,timeBasis:'UTC+09:00'});
const before=t=>{const d=new Date(Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm)-60000);return at({y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:d.getUTCHours(),mm:d.getUTCMinutes()});};
const births=[{y:1980,m:2,d:9,hh:12,mm:0},{y:2000,m:6,d:15,hh:12,mm:0},{y:1992,m:11,d:12,hh:8,mm:30},{y:2000,m:2,d:9,hh:12,mm:0,timezone:'Asia/Tokyo'}];
const totals={complete:0,partial:0,unavailable:0,arrivals:0,objectives:0,methods:{},roleActors:0,roleRefs:0,groupRefs:0,roleRootContacts:0,dayRootContacts:0,exact:0,other:0,stableNatalComparisons:0};
function inspect(input){
 const prior=JSON.stringify(input),b=analyzeTemporalObjectives(input),{natal:n,temporal:t,review:r}=b;
 assert.equal(JSON.stringify(input),prior);
 assert.deepEqual(t,analyzeTemporalContext({...input,policy:'temporal-context-v1'}));
 assert.equal(r.status,t.status);assert.equal(r.decisionAuthority,false);
 for(const k of ['actualForce','actualOutcome','usefulElement','favorableElements','unfavorableElements','score'])assert.equal(r[k],null);
 assert.equal(n.formation.selectedFamily,null);assert.equal(n.synthesis.usefulElement,null);
 if(!t.observations){assert.deepEqual(r.arrivals,[]);assert.deepEqual(r.objectiveContexts,[]);assert.equal(r.dayContext,null);totals.unavailable++;return b;}
 const o=t.observations,ls=new Map(r.layers.map(x=>[x.id,x])),as=new Map(r.arrivals.map(x=>[x.id,x])),objs=new Map(n.objectiveReview.objectives.map(x=>[x.id,x])),actors=new Map(n.formation.actors.map(x=>[x.id,x]));
 assert.equal(ls.size,o.layers.length);assert.equal(as.size,r.arrivals.length);
 assert.equal(r.objectiveContexts.length,objs.size);assert.equal(new Set(r.objectiveContexts.map(x=>x.objectiveId)).size,objs.size);
 for(const a of r.arrivals){assert.ok(!actors.has(a.id));assert.equal(a.effective,null);const l=o.layers.find(x=>x.id===ls.get(a.layerId).layer);assert.ok(layerArrivals(l).some(x=>x.stem===a.stem&&x.location===a.location&&x.role===a.role));assert.equal(a.tenGod,a.location==='stem'?l.stem.tenGod:l.branch.hiddenStems.find(x=>x.stem===a.stem).tenGod);}
 for(const x of r.objectiveContexts){const obj=objs.get(x.objectiveId);assert.equal(x.method,obj.method);assert.deepEqual(x.prerequisites,obj.prerequisites);assert.equal(x.actualEffect,null);assert.equal(x.necessityConfirmed,null);
  totals.methods[x.method]=(totals.methods[x.method]??0)+1;
  if(x.method==='climate'){assert.equal(x.conditionResolved,false);assert.equal(x.natalCondition,obj.observations.condition);assert.deepEqual(x.natalTiming,obj.sourceRef.alternative?n.synthesis.climateTiming.alternatives.find(z=>z.id===obj.sourceRef.groupId)??null:null);
   for(const l of x.layers)for(const q of l.requirements){const candidates=r.arrivals.filter(a=>a.layerId===l.layerId);assert.deepEqual(q.exactIds,candidates.filter(a=>a.stem===q.stem).map(a=>a.id));assert.deepEqual(q.sameElementOtherStemIds,candidates.filter(a=>a.element===stemInfo(q.stem).element&&a.stem!==q.stem).map(a=>a.id));assert.equal(q.effectiveSupply,null);totals.exact+=q.exactIds.length;totals.other+=q.sameElementOtherStemIds.length;}
  }else if(x.method==='pattern'){assert.equal(x.actualFormation,null);assert.ok(x.natalActorIds.every(id=>actors.has(id)&&r.roleContacts.some(a=>a.natalActorId===id&&a.refs.some(z=>z.objectiveId===obj.id))));assert.ok(x.groupAnchorIds.every(id=>r.groupAnchorRefs.some(g=>g.groupId===id&&g.objectiveId===obj.id)));}
  else{assert.equal(x.kind,'element-membership-only');assert.ok(['wood','fire','earth','metal','water'].includes(x.element));assert.deepEqual(x.arrivalIds,r.arrivals.filter(a=>a.element===x.element).map(a=>a.id));assert.equal(x.routeEffect,null);}
 }
 for(const x of r.roleContacts){assert.ok(actors.has(x.natalActorId));assert.equal(x.effective,null);assert.ok(x.refs.every(z=>objs.get(z.objectiveId)?.sourceRef.candidateId===z.candidateId));totals.roleRefs+=x.refs.length;
  for(const l of x.layers){assert.equal(l.effectiveForce,null);assert.ok(l.arrivals.every(a=>as.get(a.arrivalId)?.layerId===l.layerId));for(const c of l.rootContacts){assert.ok(o.pairs.some(p=>p.left===ls.get(l.layerId).layer&&p.right===c.position&&JSON.stringify(p.branchSignals)===JSON.stringify(c.signals)));assert.ok(c.rootIds.every(k=>x.natalRootIds.includes(k)&&actors.get(k).position===c.position));totals.roleRootContacts++;}}
 }
 assert.equal(r.dayContext.actualStrength,null);
 for(const l of r.dayContext.layers)for(const c of l.rootContacts){assert.ok(c.rootIds.length);assert.ok(c.rootIds.every(k=>r.dayContext.rootIds.includes(k)&&actors.get(k).position===c.position));assert.ok(o.pairs.some(p=>p.left===ls.get(l.layerId).layer&&p.right===c.position&&JSON.stringify(p.branchSignals)===JSON.stringify(c.signals)));assert.equal(c.effective,null);totals.dayRootContacts++;}
 totals[r.completeHour?'complete':'partial']++;totals.arrivals+=r.arrivals.length;totals.objectives+=r.objectiveContexts.length;totals.roleActors+=r.roleContacts.length;totals.groupRefs+=r.groupAnchorRefs.length;
 return b;
}
for(const [i,birth] of births.entries())test('fixed natal and interval-specific arrivals '+i,()=>{
 const ip=at(getWolun(2026,1).startsAt),month=at(getWolun(2026,5).startsAt),day=at({y:2026,m:6,d:15,hh:0,mm:0});
 const targets=[before(ip),ip,before(month),month,before(day),day],results=targets.map(target=>inspect({birth,target,birthBasis:'verified-chart',gender:i===1?'여':'남'}));
 for(const b of results.slice(1)){assert.deepEqual(b.natal,results[0].natal);totals.stableNatalComparisons++;}
 for(let j=0;j<results.length;j+=2){
  const a=results[j].review,b=results[j+1].review,ids=x=>new Map(x.layers.map(l=>[l.layer,l.id])),p=ids(a),q=ids(b);
  assert.equal(p.get('daeun'),q.get('daeun'));if(j===4||targets[j].d!==targets[j+1].d)assert.notEqual(p.get('ilun'),q.get('ilun'));else assert.equal(p.get('ilun'),q.get('ilun'));
  if(j===0)assert.notEqual(p.get('seun'),q.get('seun'));else assert.equal(p.get('seun'),q.get('seun'));
  if(j<4)assert.notEqual(p.get('wolun'),q.get('wolun'));else assert.equal(p.get('wolun'),q.get('wolun'));
 }
});
test('optional decade, missing hour and provisional remain explicit',()=>{
 const birth=births[0],target=at({y:2026,m:6,d:15,hh:12,mm:0}),input={birth,target,birthBasis:'verified-chart'};
 const a=inspect(input);assert.equal(a.review.decadeStatus,'not-requested');assert.equal(a.review.layers.length,3);
 const b=inspect({...input,birth:{y:birth.y,m:birth.m,d:birth.d},gender:'남'});assert.equal(b.review.status,'partial');assert.equal(b.review.decadeStatus,'unavailable');assert.equal(b.review.layers.length,3);assert.ok(!b.review.objectiveContexts.some(x=>x.method==='balance'));
 const c=inspect({...input,birthBasis:'provisional-chart',gender:'남'});assert.equal(c.review.status,'unavailable');
 const d=inspect({...input,target:at({y:1980,m:3,d:1,hh:0,mm:0}),gender:'남'});assert.equal(d.review.decadeStatus,'outside-bands');assert.equal(d.review.layers.length,3);
 assert.throws(()=>analyzeTemporalObjectives({...input,target:at({y:1979,m:1,d:1,hh:0,mm:0})}),{code:'temporal-before-birth'});
});
test.after(()=>console.log('D6_OBJECTIVE_TOTALS '+JSON.stringify(totals)));
