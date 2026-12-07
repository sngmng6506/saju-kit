import test from 'node:test';
import assert from 'node:assert/strict';
import {compactInterpretation} from './interpretation-packet-v1.mjs';
import {analyzeTemporalJudgment,TEMPORAL_JUDGMENT_VERSION} from './traditional-judgment-v11-6.mjs';
import {analyzeDomainJudgment,DOMAIN_JUDGMENT_VERSION} from './traditional-judgment-v11-5.mjs';
import {getSaju} from '../../src/core/calendar.js';
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const input={birth,birthBasis:'verified-chart',gender:'남',target:{y:2027,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},policy:TEMPORAL_JUDGMENT_VERSION};
const size=x=>Buffer.byteLength(JSON.stringify(x),'utf8');
function check(r){
 const before=JSON.stringify(r),p=compactInterpretation(r),n=r.natal??r,e=p.evidence;
 assert.deepEqual(p.judgment,n.packet);
 assert.deepEqual(p.ordinaryAlternative,n.ordinaryAlternative);
 for(const [id,d] of Object.entries(n.domains)){
  const c=p.domains[id];
  assert.deepEqual({...c,actors:c.actors.map(a=>({...e.actors[a.ref],theme:a.theme})),mechanismRefs:undefined,objectiveRefs:undefined,mechanisms:c.mechanismRefs.map(i=>e.mechanisms[i]),functionalObjectives:c.objectiveRefs.map(i=>e.objectives[i])},{...d,mechanismRefs:undefined,objectiveRefs:undefined});
 }
 if(r.temporal){
  const {layers,newRouteRefs,...rest}=p.temporal;
  assert.deepEqual({...rest,mechanismChanges:layers.map(l=>({layer:l.layer,changes:l.changeRefs.map(i=>e.changes[i]),actualFormationChange:l.actualFormationChange})),newRoutes:newRouteRefs.map(i=>e.newRoutes[i])},r.temporal);
 }else assert.equal(p.temporal,null);
 assert.deepEqual(p.limitations,[...new Set([...n.limitations,...r.limitations])]);
 assert.equal(JSON.stringify(r),before);
 assert.deepEqual(compactInterpretation(r),p);
 return {original:size(r),compact:size(p)};
}
test('compact packet preserves all scoped domain and temporal evidence, reports UTF-8 sizes',()=>{
 const metrics=[];
 for(const b of [birth,{y:1990,m:5,d:15,hh:10,mm:30},{y:1985,m:11,d:21,hh:14,mm:0},{y:2001,m:3,d:20,hh:9,mm:0}]){
  metrics.push({scope:'natal',...check(analyzeDomainJudgment({saju:getSaju(b),birth:b,birthBasis:'verified-chart',policy:DOMAIN_JUDGMENT_VERSION}))});
  metrics.push({scope:'temporal',...check(analyzeTemporalJudgment({...input,birth:b}))});
 }
 console.log('PACKET_METRICS '+JSON.stringify(metrics));
});
test('partial and provisional scope is preserved without fabricating references',()=>{
 for(const req of [{...input,birth:{y:2000,m:2,d:9}},{...input,birthBasis:'provisional-chart'}]){
  const r=analyzeTemporalJudgment(req);check(r);
  assert.deepEqual(compactInterpretation(r).domains,{});
 }
});
