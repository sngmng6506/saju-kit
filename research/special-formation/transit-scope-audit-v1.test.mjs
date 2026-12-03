import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,getTemporalPillars,getWolun,analyzeTemporalContext,analyzeUsefulElementTransitV4} from '../../src/index.js';
import {observeSourceArrivals} from '../../src/features/transit/source-arrivals.js';
import {observePatternTransit} from '../../src/features/transit/pattern-arrivals.js';
import {observeConditionalArrivals} from '../../src/features/transit/conditional-arrivals.js';
import {observeTransitLayers} from '../../src/features/transit/evidence.js';
import {layerArrivals} from '../../src/features/transit/arrivals.js';
const basis='UTC+09:00';
const before=t=>{const d=new Date(Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm)-60000);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:d.getUTCHours(),mm:d.getUTCMinutes(),timeBasis:basis};};
const at=t=>({...t,timeBasis:basis});
const births=[{y:1980,m:2,d:9,hh:12,mm:0},{y:2000,m:6,d:15,hh:12,mm:0},{y:1992,m:11,d:12,hh:8,mm:30}];
const counts={targets:0,pairs:0,groups:0,newGroups:0,requiredLayerRefs:0,sourceChecks:0,exact:0,otherStem:0,roleLayerChecks:0,rootContacts:0,combinationContacts:0,annualParity:0,preIpchun:0,missingDecade:0,partial:0,provisional:0};
const strip=p=>{const {repeatedBranch,...rest}=p;return {...rest,branchSignals:p.branchSignals.filter(s=>s.type!=='branch.selfPunishment')};};
const groupKey=g=>JSON.stringify([g.type,g.members]);
for(const [i,birth] of births.entries())test('four-layer observation and annual authority scope '+i,()=>{
 const saju=getSaju(birth),gender=i===1?'여':'남',args={saju,birth,birthBasis:'verified-chart',gender,daeunPolicy:'movement-minute-v6',fromYear:2025,toYear:2026,policy:'useful-element-transit-v4'};
 const annual=analyzeUsefulElementTransitV4(args),snapshot=JSON.stringify(annual.authority),roles=JSON.stringify(annual.patternRoles);
 assert.equal(annual.status,'diagnostic');assert.equal(annual.confirmed,false);assert.equal(annual.usefulElement,null);
 const ip=at(getWolun(2026,1).startsAt),month=at(getWolun(2026,5).startsAt),day=at({y:2026,m:6,d:15,hh:0,mm:0});
 const targets=[before(ip),ip,before(month),month,before(day),day];
 for(const target of targets){
  const input={birth,birthBasis:'verified-chart',gender,target,policy:'temporal-context-v1'},saved=JSON.stringify(input);
  const t=analyzeTemporalContext(input),o=t.observations;assert.equal(t.status,'diagnostic');assert.equal(t.selectionAuthority,false);assert.equal(t.effectsConfirmed,false);assert.equal(t.score,null);
  assert.deepEqual(t.calendar,getTemporalPillars(target));assert.equal(o.layers.length,4);assert.equal(o.pairs.length,22);
  assert.equal(new Set(o.pairs.map(p=>p.left+':'+p.right)).size,22);assert.ok(o.pairs.every(p=>!p.effectsConfirmed&&!p.branchSignals.some(s=>s.type==='branch.selfPunishment')));
  const layerById=new Map(o.layers.map(l=>[l.id,l]));const layerInputs=o.layers.map(l=>({id:l.id,pillar:l.pillar}));
  for(const g of o.groups.combined){
   assert.equal(g.effectsConfirmed,false);assert.equal(g.newMembership,!o.groups.natal.some(n=>groupKey(n)===groupKey(g)));
   for(const layer of o.layers){
    const reduced=observeTransitLayers(saju,layerInputs.filter(l=>l.id!==layer.id),{crossLayerRepetitionOnly:true});
    assert.equal(g.requiredTransitLayers.includes(layer.id),!reduced.groups.combined.some(x=>groupKey(x)===groupKey(g)));
   }
   counts.groups++;if(g.newMembership)counts.newGroups++;counts.requiredLayerRefs+=g.requiredTransitLayers.length;
  }
  const sources=observeSourceArrivals(annual.authority.sourceReview,o);
  const conditional=observeConditionalArrivals(annual.authority.conditionalSourceAlternatives,o.layers);
  const pattern=observePatternTransit(annual.patternRoles,o);
  assert.equal(sources.length,annual.authority.sourceReview.candidates.length);
  for(const x of sources){assert.equal(x.conditionResolved,false);assert.equal(x.confirmed,false);assert.equal(x.selectionAuthority,false);
   for(const l of x.layers)for(const q of l.requirements){
    const arr=layerArrivals(layerById.get(l.id));assert.deepEqual(q.exact,arr.filter(a=>a.stem===q.stem));assert.deepEqual(q.sameElementOtherStem,arr.filter(a=>a.element===q.element&&a.stem!==q.stem));assert.equal(q.effectiveSupply,null);assert.equal(q.effectsConfirmed,false);
    assert.ok(q.rootContacts.every(c=>o.pairs.some(p=>p.left===l.id&&p.right===c.position&&p.branchSignals.length)&&!c.effectsConfirmed));
    assert.ok(q.visibleCombinationContacts.every(c=>o.pairs.some(p=>p.left===l.id&&p.right===c.position&&p.stemCombination)&&c.transformationConfirmed===null));
    counts.sourceChecks++;counts.exact+=q.exact.length;counts.otherStem+=q.sameElementOtherStem.length;counts.rootContacts+=q.rootContacts.length;counts.combinationContacts+=q.visibleCombinationContacts.length;
   }
  }
  for(const [j,c] of conditional.entries()){
   assert.deepEqual(c.calendarPredicate,annual.authority.conditionalSourceAlternatives[j].calendarPredicate);
   assert.equal(c.conditionResolved,false);assert.equal(c.confirmed,false);
  }
  assert.equal(pattern.length,annual.patternRoles.length);
  for(const [j,x] of pattern.entries()){
   const role=annual.patternRoles[j];assert.equal(x.occurrenceId,role.occurrenceId);assert.equal(x.confirmed,false);
   for(const l of x.layers){assert.equal(l.effectiveForce,null);assert.equal(l.favorable,null);assert.equal(l.unfavorable,null);
    assert.deepEqual(l.arrivals.map(a=>[a.stem,a.exact,a.sameElementOtherStem]),layerArrivals(layerById.get(l.id)).map(a=>[a.stem,a.stem===role.stem,a.element===role.element&&a.stem!==role.stem]));
    counts.roleLayerChecks++;
   }
  }
  // Annual V4 row is indexed by post-Ipchun year; decade uses civil year.
  // Before Ipchun those indices differ, so never assert whole-row parity.
  if(t.calendar.seun.year===target.y){
   const y=annual.years.find(y=>y.year===target.y);
   assert.deepEqual(y.seun.pillar,t.calendar.seun.pillar);assert.deepEqual(y.daeun,t.daeun.band);
   const subset=o.pairs.filter(p=>['daeun','seun'].includes(p.left)&&!['wolun','ilun'].includes(p.right));
   assert.deepEqual(subset.map(strip),y.transit.pairs.map(strip));counts.annualParity++;
  }else{assert.equal(t.calendar.seun.year,target.y-1);counts.preIpchun++;}
  assert.equal(JSON.stringify(annual.authority),snapshot);assert.equal(JSON.stringify(annual.patternRoles),roles);assert.equal(JSON.stringify(input),saved);
  counts.targets++;counts.pairs+=o.pairs.length;
 }
});
test('missing and provisional scope cannot fabricate temporal layers',()=>{
 const birth=births[0],target=at({y:2026,m:6,d:15,hh:12,mm:0}),args={birth,target,birthBasis:'verified-chart',policy:'temporal-context-v1'};
 const no=analyzeTemporalContext(args);assert.equal(no.daeun.status,'not-requested');assert.equal(no.observations.layers.length,3);assert.equal(no.observations.pairs.length,15);counts.missingDecade++;
 const p=analyzeTemporalContext({...args,birth:{y:birth.y,m:birth.m,d:birth.d},gender:'남'});assert.equal(p.status,'partial');assert.equal(p.daeun.status,'unavailable');assert.equal(p.observations.layers.length,3);assert.equal(p.observations.pairs.length,12);counts.partial++;
 const q=analyzeTemporalContext({...args,birthBasis:'provisional-chart',gender:'남'});assert.equal(q.status,'unavailable');assert.equal(q.observations,null);counts.provisional++;
});
test.after(()=>console.log('D6_SCOPE_TOTALS '+JSON.stringify(counts)));
