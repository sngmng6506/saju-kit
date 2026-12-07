import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createExplanationSession,EXPLANATION_SESSION_VERSION,buildExplanationCoverage,reviewExplanationCoverage,planExplanationRepair,validateExplanationResponse} from '../src/entrypoints/service.js';
const cases=[
{id:'ordinary',birth:{y:2000,m:2,d:9,hh:12,mm:0}},
{id:'second',birth:{y:2001,m:4,d:15,hh:14,mm:0}},
{id:'partial',birth:{y:2000,m:2,d:9}},
{id:'provisional',birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'provisional-chart'},
{id:'temporal',birth:{y:2000,m:2,d:9,hh:12,mm:0},target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'}
];
const rows=[];let checks=0;
for(const {id,...input} of cases){
 const session=createExplanationSession({birthBasis:'verified-chart',...input,policy:EXPLANATION_SESSION_VERSION});
 try{
  for(const topics of [['overview'],['wealth','career'],['useful','methods'],['shinsal','kinship'],input.target?['temporal']:['pattern']]){
   const {turn,contract}=session.select(topics),before=structuredClone(contract),coverage=buildExplanationCoverage(contract);
   const response={claims:coverage.groups.filter(g=>g.level==='required').map(g=>({kind:contract.references.find(r=>r.id===g.evidenceIds[0]).kind,text:'synthetic reference-only claim',evidenceIds:[g.evidenceIds[0]]})),limitationsAcknowledged:true};
   const incomplete={claims:response.claims.slice(0,1),limitationsAcknowledged:true};
   assert.equal(validateExplanationResponse(contract,response).valid,true);
   assert.equal(reviewExplanationCoverage(contract,response).requiredGroupsReferenced,true);
   assert.equal(planExplanationRepair(contract,incomplete).status,'repair-requested');
   assert.equal(planExplanationRepair(contract,incomplete,{attempt:1}).status,'incomplete');
   assert.equal(planExplanationRepair(contract,response,{attempt:1}).status,'ready-for-semantic-review');
   assert.deepEqual(contract,before);checks+=6;
   const fns={structural:()=>validateExplanationResponse(contract,response),checklist:()=>buildExplanationCoverage(contract),coverage:()=>reviewExplanationCoverage(contract,response),repair:()=>planExplanationRepair(contract,incomplete)};
   const keys=Object.keys(fns),samples=Object.fromEntries(keys.map(k=>[k,[]]));
   for(const fn of Object.values(fns))for(let i=0;i<100;i++)fn();
   for(let round=0;round<5;round++)for(let offset=0;offset<keys.length;offset++){const k=keys[(round+offset)%keys.length],start=performance.now();for(let i=0;i<1000;i++)fns[k]();samples[k].push((performance.now()-start)/1000);}
   rows.push({id,topics,refs:contract.references.length,groups:coverage.groups.length,contractBytes:Buffer.byteLength(JSON.stringify(contract)),checklistBytes:Buffer.byteLength(JSON.stringify(coverage)),medianMs:Object.fromEntries(keys.map(k=>[k,[...samples[k]].sort((a,b)=>a-b)[2]]))});session.finish(turn);
  }
 }finally{session.dispose();}
}
mkdirSync('out/v25',{recursive:true});writeFileSync('out/v25/benchmark.json',JSON.stringify({checks,rows},null,2));const avg=k=>rows.reduce((n,r)=>n+r.medianMs[k],0)/rows.length;console.log('V25_FINAL '+JSON.stringify({cases:cases.length,questions:rows.length,checks,meanMedianMs:Object.fromEntries(Object.keys(rows[0].medianMs).map(k=>[k,avg(k)])),contractBytes:rows.reduce((n,r)=>n+r.contractBytes,0),checklistBytes:rows.reduce((n,r)=>n+r.checklistBytes,0)}));
