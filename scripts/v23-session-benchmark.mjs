import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {writeFileSync,mkdirSync} from 'node:fs';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,prepareInterpretation,PREPARED_INTERPRETATION_VERSION,createExplanationContract,EXPLANATION_CONTRACT_VERSION,createExplanationSession,EXPLANATION_SESSION_VERSION} from '../src/entrypoints/service.js';
const cases=[
 {id:'ordinary-a',birth:{y:2000,m:2,d:9,hh:12,mm:0}},
 {id:'ordinary-b',birth:{y:2001,m:4,d:15,hh:14,mm:0}},
 {id:'temporal',birth:{y:2000,m:2,d:9,hh:12,mm:0},target:{y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'},gender:'남'},
 {id:'partial',birth:{y:2000,m:2,d:9}},
 {id:'provisional',birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'provisional-chart'}
];
const base=[['overview'],['wealth'],['career'],['relationships'],['disposition'],['learning'],['pattern'],['useful'],['shinsal'],['wealth','career']];
const direct=(i,t)=>analyzeFocusedExplanation({...i,policy:FOCUSED_EXPLANATION_VERSION,topics:t});
const prepare=i=>prepareInterpretation({...i,policy:PREPARED_INTERPRETATION_VERSION});
const contract=p=>createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:p});
const session=i=>createExplanationSession({...i,policy:EXPLANATION_SESSION_VERSION});
const timed=fn=>{const t=performance.now();fn();return performance.now()-t;};
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
const rows=[];let checks=0,refChecks=0;
for(const {id,...rest} of cases){
 const i={birthBasis:'verified-chart',...rest},topics=i.target?[...base.slice(0,9),['temporal','shinsal']]:base;
 const p=prepare(i),s=session(i);
 for(const t of topics){
  const expected=direct(i,t),a=p.explain(t),b=s.select(t);
  assert.deepEqual(a,expected);assert.deepEqual(b.contract,contract(expected));checks+=2;
  for(const r of b.contract.references){assert.notEqual(r.path.reduce((x,k)=>x[k],b.contract.packet),undefined);refChecks++;}
  const response={claims:[{kind:'limitation',text:'조건부 해석입니다.',evidenceIds:[b.contract.references.find(r=>r.kind==='limitation').id]}],limitationsAcknowledged:true};
  assert.equal(s.validate(b.turn,response).valid,true);assert.equal(s.finish(b.turn),true);
 }
 p.dispose();s.dispose();
 const methods={
  direct:()=>{for(const t of topics)direct(i,t);},
  prepared:()=>{const h=prepare(i);try{for(const t of topics)h.explain(t);}finally{h.dispose();}},
  directContract:()=>{for(const t of topics)contract(direct(i,t));},
  sessionContract:()=>{const h=session(i);try{for(const t of topics){const a=h.select(t);h.finish(a.turn);}}finally{h.dispose();}}
 };
 // Warm up, then rotate order to reduce systematic order bias.
 for(const fn of Object.values(methods))fn();
 const samples=Object.fromEntries(Object.keys(methods).map(k=>[k,[]])),keys=Object.keys(methods);
 for(let round=0;round<5;round++)for(let offset=0;offset<keys.length;offset++){const k=keys[(round+offset)%keys.length];samples[k].push(timed(methods[k]));}
 const row={id,questions:topics.length,samples,medianMs:Object.fromEntries(keys.map(k=>[k,median(samples[k])]))};rows.push(row);console.log('V23_BENCH '+JSON.stringify(row));
}
mkdirSync('out/v22',{recursive:true});writeFileSync('out/v22/v23-benchmark.json',JSON.stringify({checks,refChecks,rows},null,2));
console.log('V23_FINAL '+JSON.stringify({cases:rows.length,questions:rows.reduce((n,r)=>n+r.questions,0),checks,refChecks,medianSums:Object.fromEntries(Object.keys(rows[0].medianMs).map(k=>[k,rows.reduce((n,r)=>n+r.medianMs[k],0)]))}));
