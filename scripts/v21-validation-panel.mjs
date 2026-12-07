import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeInterpretationSynthesisService as analyze,INTERPRETATION_SYNTHESIS_SERVICE_VERSION as policy} from '../src/entrypoints/service.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../src/features/interpretation/chart-knowledge-v12.js';
import {analyzeAuxiliaryTemporal,AUXILIARY_TEMPORAL_VERSION} from '../src/features/auxiliary/auxiliary-temporal-v1.js';
const totals={cases:0,states:{},families:{},routes:0,objectives:0,preferred:0,bindings:{},threats:0,recoveries:0,tensions:0,competitions:0,scenarios:0,methodReviews:0,auxiliaryLinks:0,temporalGroups:0,summaryBytes:0,fullBytes:0,temporalBytes:0,summaryMs:0,fullMs:0,temporalMs:0};
const inc=(o,k)=>o[k]=(o[k]??0)+1;
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
function call(i,key){const start=performance.now(),a=analyze(i);totals[key+'Ms']+=performance.now()-start;totals[key+'Bytes']+=Buffer.byteLength(JSON.stringify(a));return a;}
function closure(a){
 const routes=new Map(a.routes.map(r=>[r.id,r])),objectives=new Map(a.objectives.map(o=>[o.id,o])),actors=new Set(a.actors.map(x=>x.actorId));
 assert.equal(routes.size,a.routes.length);assert.equal(objectives.size,a.objectives.length);
 for(const u of a.units){
  for(const id of u.routeIds)assert.equal(routes.get(id)?.candidateId,u.candidateId);
  for(const id of u.objectiveIds)assert.equal(objectives.get(id)?.candidateId,u.candidateId);
  for(const id of Object.values(u.groups).flat())assert.ok(u.routeIds.includes(id));
 }
 for(const o of a.objectives){if(o.routeBinding.routeId)assert.equal(routes.get(o.routeBinding.routeId)?.candidateId,o.candidateId);assert.ok(o.contextRouteIds.every(id=>routes.get(id)?.candidateId===o.candidateId));}
 for(const c of a.conditions)assert.ok(routes.has(c.routeId));
 for(const l of a.recoveryLinks){assert.ok(routes.has(l.recoveryId));if(l.threatId)assert.equal(routes.get(l.threatId)?.candidateId,routes.get(l.recoveryId)?.candidateId);}
 for(const c of a.conflictReview){for(const t of c.threats){assert.equal(routes.get(t.threatId)?.candidateId,c.candidateId);assert.ok(t.recoveryIds.every(id=>routes.get(id)?.candidateId===c.candidateId));}for(const x of c.roleTensions){assert.ok(routes.has(x.positiveRouteId)&&routes.has(x.damageRouteId));}for(const x of c.competitions){assert.ok(objectives.has(x.objectiveId));assert.ok(x.alternativeRouteBindings.every(b=>!b.routeId||routes.has(b.routeId)));}}
 if(a.auxiliary){const s=a.auxiliary.shinsal,keys=new Set(s.rules.map(r=>r.key)),sources=new Set(s.sources.map(r=>r.id)),obs=new Set(s.observations.map(o=>o.observationId)),groups=new Set(s.targetGroups.map(g=>g.id));
 for(const r of s.rules)assert.ok([...r.sourceIds,...r.variantIds].every(id=>sources.has(id)));
 for(const o of s.observations)assert.ok(keys.has(o.ruleKey));
 for(const g of s.targetGroups)assert.ok(g.observationIds.every(id=>obs.has(id)));
 for(const l of a.auxiliary.links){assert.ok(groups.has(l.groupId));assert.ok(l.actorIds.every(id=>actors.has(id)));assert.ok(l.contextRouteIds.every(id=>routes.has(id)));assert.ok(l.contextObjectiveIds.every(id=>objectives.has(id)));}
 for(const g of a.temporal?.starGroups??[])assert.ok(g.ruleKeys.every(k=>keys.has(k)));
 }
}
for(const m of [1,3,5,7,9,11])for(const hh of [null,2,14]){
 const birth={y:2000,m,d:15,...(hh===null?{}:{hh,mm:0})},i={birth,birthBasis:'verified-chart',policy,gender:'남',convention:'classical-male-chart'};
 const a=call(i,'summary'),f=call({...i,detail:'full'},'full'),t=call({...i,target},'temporal');
 const k=buildChartKnowledge({...i,policy:CHART_KNOWLEDGE_VERSION}).knowledge;
 for(const x of [a,f,t]){assert.deepEqual(x.judgment,k.judgment);closure(x);}
 assert.deepEqual(a.routes,k.mechanismKnowledge.witnesses.map(w=>({id:JSON.stringify([w.candidateId,w.ruleId,w.witnessId,w.kind,w.threat??null]),candidateId:w.candidateId,ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,state:w.structuralState,group:w.structuralState==='opposed'?'opposed':w.structuralState==='conflicting'?'conflicting':!['supported','unresolved'].includes(w.structuralState)?'unclassified':({support:'support',damage:'pressure',rescue:'recovery',regulation:'regulation',exception:'regulation'}[w.kind]??'unclassified'),label:w.knowledge?.label??w.ruleId,meaning:w.knowledge?.meaning??null,participants:w.participants,conditions:w.conditions,source:w.source,threat:w.threat,effective:null})));
 if(a.status!=='restricted'){
 assert.deepEqual(a.routes,f.full.interpretation.routes);assert.deepEqual(a.conditions,f.full.interpretation.conditions);
 assert.ok(Buffer.byteLength(JSON.stringify(a))<Buffer.byteLength(JSON.stringify(f)));
 const old=analyzeAuxiliaryTemporal({...i,target,policy:AUXILIARY_TEMPORAL_VERSION});
 assert.deepEqual(t.temporal.starGroups,old.starGroups);assert.deepEqual(t.temporal.arrivalRoles,old.arrivalRoles);
 }
 totals.cases++;inc(totals.states,a.status);inc(totals.families,a.judgment.formation.family??a.judgment.pattern?.family??'none');totals.routes+=a.routes.length;totals.objectives+=a.objectives.length;totals.preferred+=a.objectives.filter(o=>o.priority==='preferred-interpretation').length;
 for(const o of a.objectives)inc(totals.bindings,o.routeBinding.status);
 totals.threats+=a.conflictReview.reduce((n,c)=>n+c.threats.length,0);totals.recoveries+=a.recoveryLinks.length;totals.tensions+=a.conflictReview.reduce((n,c)=>n+c.roleTensions.length,0);totals.competitions+=a.conflictReview.reduce((n,c)=>n+c.competitions.length,0);totals.scenarios+=a.methodReview?.scenarios.length??0;totals.methodReviews+=a.methodReview?1:0;totals.auxiliaryLinks+=a.auxiliary?.links.length??0;totals.temporalGroups+=t.temporal?.starGroups.length??0;
}
assert.ok(totals.routes&&totals.threats&&totals.scenarios&&totals.auxiliaryLinks&&totals.temporalGroups);
console.log('V21_PANEL '+JSON.stringify(totals));
// Deterministic bounded calendar search for sparse native objectives and special formations.
const coverage={checked:0,objectives:{},priorities:{},bindings:{},special:{},families:{},objectiveCharts:0};
outer:for(const y of [1990,1995,2000,2005,2010,1985,2020])for(let m=1;m<=12;m++)for(const d of [3,15,24])for(const hh of [2,8,14,20]){
 const i={birth:{y,m,d,hh,mm:0},birthBasis:'verified-chart',policy};
 const a=analyze(i);coverage.checked++;
 if(a.objectives.length){coverage.objectiveCharts++;closure(a);for(const o of a.objectives){inc(coverage.objectives,o.mechanism);inc(coverage.priorities,o.priority);inc(coverage.bindings,o.routeBinding.status);}}
 if(a.status==='special'){closure(a);inc(coverage.special,a.special.family);}
 inc(coverage.families,a.judgment.pattern?.family??'none');
 if(coverage.checked>=360||Object.keys(coverage.objectives).length===3&&Object.keys(coverage.special).length>=2)break outer;
}
console.log('V21_COVERAGE '+JSON.stringify(coverage));
