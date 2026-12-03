import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/index.js';
import {analyzeResearchSummary,buildResearchSummaryBundle} from './research-summary-v1.mjs';
import {analyzeTemporalWitnesses} from './temporal-witnesses-v1.mjs';
const json=JSON.stringify;
const at=(y,m,d)=>({y,m,d,hh:0,mm:0,timeBasis:'UTC+09:00'});
const target=at(2026,6,16),birth={y:1980,m:2,d:9,hh:12,mm:0};
const fixtures=[
 ['complete-a',{birth,birthBasis:'verified-chart',gender:'남',target}],
 ['complete-b',{birth:{y:2000,m:6,d:15,hh:12,mm:0},birthBasis:'verified-chart',gender:'여',target}],
 ['complete-c',{birth:{y:1992,m:11,d:12,hh:8,mm:30},birthBasis:'verified-chart',gender:'남',target}],
 ['partial',{birth:{y:1980,m:2,d:9},birthBasis:'verified-chart',gender:'남',target}],
 ['provisional',{birth,birthBasis:'provisional-chart',gender:'남',target}],
 ['natal-only',{birth,birthBasis:'verified-chart'}],
 ['natal-provisional',{birth,birthBasis:'provisional-chart'}],
 ['no-decade',{birth,birthBasis:'verified-chart',target}]
];
const structural=[
 ['secondary','임진 을사 계사 신유',[1952,2012,2072],5,17],
 ['regulation','무술 을묘 병오 을미',[1958,2018,2078],3,13],
 ['winter','무신 갑자 경오 정축',[1908,1968,2028,2088],12,1]
];
for(const [label,pillars,years,month,hour] of structural){
 let found;
 for(const y of years){for(let k=0;k<40;k++){
  const d=new Date(Date.UTC(y,month-1,1+k)),b={y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),hh:hour,mm:30};
  if(Object.values(getSaju(b).pillars).map(p=>p?.text).join(' ')===pillars){found=b;break;}
 }if(found)break;}
 assert.ok(found,label);fixtures.push([label,{birth:found,birthBasis:'verified-chart',gender:'남',target:at(Math.min(2100,found.y+20),6,16)}]);
}
const rows=[];
for(const [label,input] of fixtures)test(label+' summary scope and reference parity',()=>{
 const before=json(input),start=performance.now(),{summary:q,detail:d}=buildResearchSummaryBundle(input),elapsed=performance.now()-start;
 const {synthesis:s,formation:f,objectiveReview:o}=d.natal;
 assert.equal(json(input),before);assert.deepEqual(analyzeResearchSummary(input),q);
 assert.equal(q.projection,'lossy-summary');assert.equal(q.decisionAuthority,false);
 for(const k of ['confirmedDirection','selectedPattern','selectedFamily','usefulElement','favorableElements','unfavorableElements','actualOutcome','score'])assert.equal(q[k],null);
 assert.equal(q.status,s.status);assert.equal(q.completeHour,s.completeHour);assert.equal(q.birthBasis,input.birthBasis);
 assert.deepEqual(q.blockers,s.selectionReview.blockers);assert.deepEqual(q.reasons,s.reasons);
 assert.equal(Object.hasOwn(q,'birth'),false);
 if(q.status==='unavailable'){
  for(const k of ['strength','formation','pattern','methods','scenarios'])assert.equal(q[k],null);
 }else{
  assert.equal(q.strength.directionHypothesis,s.balance.direction);assert.equal(q.strength.patternDirectionHypothesis,s.balance.patternDirection);
  const objs=new Map(o.objectives.map(x=>[x.id,x]));
  assert.equal(q.strength.branches.length,s.balance.branches.length);
  for(const b of q.strength.branches)for(const c of b.candidates){const x=objs.get(c.objectiveId);assert.equal(x.method,'balance');assert.equal(x.sourceRef.element,c.element);assert.equal(x.sourceRef.assumedDirection,b.assumedDirection);assert.equal(x.observations.presence,c.presence);}
  assert.deepEqual(q.formation.roles.map(x=>[x.role,x.observed]),f.roleInventory.map(x=>[x.role,x.observed]));
  assert.deepEqual(q.pattern.candidates.map(x=>[x.candidateId,x.family,x.status,x.anchorIds]),s.candidates.map(x=>[x.candidateId,x.family,x.status,x.anchors.map(a=>a.id)]));
  assert.equal(q.scenarios.length,o.scenarios.length);
  for(const z of q.scenarios){const a=o.scenarios.find(x=>x.id===z.id);assert.ok(a);assert.equal(a.candidateId,z.candidateId);assert.equal(a.assumedDirection,z.assumedDirection);assert.equal(a.ordinaryConditionId,z.ordinaryConditionId);assert.equal(a.contactIds.length,z.possibleContactCount);}
  for(const g of q.methods.climate.groups){const x=objs.get(g.objectiveId);assert.equal(g.groupId,x.sourceRef.groupId);assert.equal(g.alternative,x.sourceRef.alternative);assert.deepEqual(g.requiredStems,x.observations.requiredStems);}
  for(const method of ['mediation','remedy']){
   const m=q.methods[method],a=o.objectives.filter(x=>x.method===method);assert.equal(m.observedObjectiveCount,a.length);
   for(const e of m.byElement){const x=a.filter(z=>(method==='mediation'?z.sourceRef.via:z.observations.remedyElement)===e.element);assert.equal(e.observedObjectiveCount,x.length);assert.equal(e.observed,x.length?true:q.completeHour?false:null);assert.equal(e.observedRouteOrRemedyRefCount,x.reduce((n,z)=>n+(method==='mediation'?z.observations.routeCount:z.observations.remedyNodeIds.length),0));assert.equal(e.effective,null);}
  }
 }
 if(input.target){
  assert.equal(json(d),json(analyzeTemporalWitnesses(input)));
  const v=q.temporal;assert.equal(v.status,d.temporal.status);assert.equal(v.decadeStatus,d.temporal.daeun.status);assert.equal(v.actualOutcome,null);
  if(!d.temporal.observations){assert.equal(v.layers,null);assert.equal(v.groups,null);assert.equal(v.witnesses,null);}
  else{
   assert.deepEqual(v.layers.map(l=>l.layerId),d.review.layers.map(l=>l.id));
   for(const l of v.layers){assert.equal(l.observedArrivalCount,d.review.arrivals.filter(a=>a.layerId===l.layerId).length);assert.equal(Object.values(l.tenGodCounts).reduce((n,v)=>n+v,0),l.observedArrivalCount);}
   assert.deepEqual(v.witnesses.map(w=>w.id),d.witnessReview.witnesses.map(w=>w.id));
   for(const w of v.witnesses){const x=d.witnessReview.witnesses.find(a=>a.id===w.id);assert.equal(w.candidateId,x.candidateId);assert.deepEqual(w.alternativeIds,x.alternatives.map(a=>a.id));assert.equal(w.threatId,x.threatId);assert.equal(w.effective,null);if(w.threatId)assert.ok(v.witnesses.some(z=>z.id===w.threatId));}
   if(label==='winter')assert.ok(v.witnesses.some(w=>w.exceptionAuxiliary!==null));
   if(['secondary','regulation'].includes(label))assert.ok(v.witnesses.some(w=>w.alternativeIds.length>0));
  }
 }else assert.equal(q.temporal,null);
 const detailBefore=json(d);q.reasons.push('test-only');assert.equal(json(d),detailBefore);q.reasons.pop();
 rows.push({label,detailBytes:Buffer.byteLength(json(d)),summaryBytes:Buffer.byteLength(json(q)),detailGzip:gzipSync(json(d)).length,summaryGzip:gzipSync(json(q)).length,oneCallMs:elapsed});
});
test('explicit inputs and no fabricated temporal defaults',()=>{
 assert.throws(()=>analyzeResearchSummary({birth,birthBasis:'verified-chart',gender:'남'}),/gender requires/);
 assert.throws(()=>analyzeResearchSummary({birth,birthBasis:'invalid'}));
 assert.throws(()=>analyzeResearchSummary({birth,birthBasis:'verified-chart',target:{...target,mm:60}}));
});
test.after(()=>{const base=rows.filter(x=>x.label.startsWith('complete-')),mean=k=>base.reduce((n,r)=>n+r[k],0)/base.length;
 console.log('D7_SUMMARY_TOTALS '+json({rows,summary:Object.fromEntries(['detailBytes','summaryBytes','detailGzip','summaryGzip'].map(k=>[k,mean(k)]))}));});
