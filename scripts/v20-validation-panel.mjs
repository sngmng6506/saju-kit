import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {analyzeAuxiliaryService,AUXILIARY_SERVICE_VERSION} from '../src/entrypoints/service.js';
import {buildChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../src/features/interpretation/chart-knowledge-v12.js';
const totals={cases:0,complete:0,partial:0,roles:0,unresolvedRoles:0,matchedLinks:0,activeMatchedLinks:0,starGroups:0,temporalGroups:0,summaryBytes:0,fullBytes:0,dayBytes:0,temporalBytes:0,summaryMs:0,fullMs:0,dayMs:0,temporalMs:0};
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
function call(input,key){const start=performance.now(),a=analyzeAuxiliaryService(input);totals[key+'Ms']+=performance.now()-start;totals[key+'Bytes']+=Buffer.byteLength(JSON.stringify(a));return a;}
function closure(a){
 const ids=(rows,key='id')=>new Set(rows.map(x=>x[key]));
 const actors=ids(a.actors),roles=ids(a.roles,'actorId'),rules=ids(a.shinsal.rules,'key'),obs=ids(a.shinsal.observations,'observationId'),groups=ids(a.shinsal.targetGroups),cells=ids(a.lifeStages.references.flatMap(r=>r.relations));
 for(const g of a.shinsal.targetGroups)assert.ok(g.observationIds.every(id=>obs.has(id)));
 for(const o of a.shinsal.observations)assert.ok(rules.has(o.ruleKey));
 for(const l of a.shinsal.links){assert.ok(groups.has(l.groupId));assert.ok(l.actorIds.every(id=>actors.has(id)));assert.ok(l.stageCellIds.every(id=>cells.has(id)));}
 for(const l of a.functionalLinks){assert.ok(groups.has(l.groupId));assert.ok([...l.matchedRoleIds,...l.coLocatedRoleIds].every(id=>roles.has(id)));}
 if(a.temporal){const t=a.temporal,stars=ids(t.starGroups),arrivals=ids(t.arrivals);for(const g of t.starGroups){assert.ok(g.ruleKeys.every(id=>rules.has(id)));assert.ok(g.natalGroupIds.every(id=>groups.has(id)));assert.ok(g.otherTransitGroupIds.every(id=>stars.has(id)));}for(const r of t.arrivalRoles){assert.ok(arrivals.has(r.arrivalId));assert.ok(r.starGroupIds.every(id=>stars.has(id)));}}
}
for(const m of [1,3,5,7,9,11])for(const hh of [null,2,14]){
 const birth={y:2000,m,d:15,...(hh===null?{}:{hh,mm:0})},input={birth,birthBasis:'verified-chart',policy:AUXILIARY_SERVICE_VERSION,convention:'classical-male-chart',gender:'남'};
 const a=call(input,'summary'),f=call({...input,detail:'full'},'full'),d=call({...input,referencePositions:['day']},'day'),t=call({...input,target},'temporal');
 const k=buildChartKnowledge({birth,birthBasis:input.birthBasis,policy:CHART_KNOWLEDGE_VERSION}).knowledge;
 for(const x of [a,f,d,t]){assert.deepEqual(x.judgment,k.judgment);closure(x);}
 assert.ok(Buffer.byteLength(JSON.stringify(a))<Buffer.byteLength(JSON.stringify(f)));
 const active=new Set(a.roles.filter(r=>!['unassigned','partial','alternative-only'].includes(r.stance)).map(r=>r.actorId));
 totals.cases++;totals[hh===null?'partial':'complete']++;totals.roles+=a.roles.length;totals.unresolvedRoles+=a.unresolvedRoleIds.length;
 totals.matchedLinks+=a.functionalLinks.filter(l=>l.matchedRoleIds.length).length;totals.activeMatchedLinks+=a.functionalLinks.filter(l=>l.matchedRoleIds.some(id=>active.has(id))).length;totals.starGroups+=a.shinsal.targetGroups.length;totals.temporalGroups+=t.temporal.starGroups.length;
}
assert.ok(totals.roles>0&&totals.matchedLinks>0&&totals.temporalGroups>0);
console.log('V20_FINAL_PANEL '+JSON.stringify(totals));
