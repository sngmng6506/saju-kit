import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {analyzeSaju,getSaju,analyzeCompatibility} from '../../src/index.js';
import {auditArchitecture} from '../../scripts/audit-architecture.mjs';
import {dependencyClosure,summarizeSamples} from '../../scripts/lib/library-metrics.mjs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewTransformationDiagnostic as review} from './internal-diagnostic-v1.mjs';
import {predictOperationalTransformationV5 as policy} from './operational-policy-v5.mjs';

const birth={y:2000,m:2,d:9,hh:12,mm:0};
const partialBirth={y:2000,m:2,d:9};
const lunarBirth={y:2000,m:1,d:1,hh:12,mm:0,calendar:'lunar'};
const modules=['natal','strength','pattern','usefulElement'];
const cases=[
 {id:'verified-complete',input:{birth,birthBasis:'verified-chart',modules}},
 {id:'verified-partial',input:{birth:partialBirth,birthBasis:'verified-chart',modules:['natal','strength']}},
 {id:'provisional-complete',input:{birth,birthBasis:'provisional-chart',modules}},
 {id:'lunar-transit',input:{birth:lunarBirth,birthBasis:'verified-chart',modules:['natal','transit'],gender:'남',transit:{fromYear:2026,toYear:2026}}}
];
test('internal diagnostic is not reachable from any public package entry',()=>{
 const a=auditArchitecture();
 assert.ok(a.publicEntries.length>0);
 assert.deepEqual(a.missing,[]);assert.deepEqual(a.violations,[]);assert.deepEqual(a.cycles,[]);assert.deepEqual(a.dynamicUnknown,[]);
 for(const entry of a.publicEntries)assert.ok(dependencyClosure(a.graph,entry).every(p=>p.startsWith('src/')));
 const p=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8'));
 assert.ok(Object.values(p.exports).every(e=>!JSON.stringify(e).includes('research/')));
});
test('existing facade outputs retain exact parity before and after internal diagnostic',()=>{
 for(const {id,input} of cases){
  const before=structuredClone(input),ordinary=analyzeSaju(input),snapshot=structuredClone(ordinary);
  const d=review({saju:ordinary.chart,enabled:true});
  assert.equal(d.status,ordinary.metadata.completeHour?'diagnostic':'partial',id+':'+d.reason);
  assert.deepEqual(ordinary,snapshot,id+' output mutation');
  assert.deepEqual(analyzeSaju(input),snapshot,id+' repeat parity');
  assert.deepEqual(input,before,id+' input mutation');
  assert.equal(d.decisionAuthority,false);
  assert.equal(d.productionReady,false);
  assert.equal(Object.hasOwn(ordinary.modules,'transformation'),false);
 }
});
test('public facade cannot opt in to transformation diagnostic through module selection',()=>{
 assert.throws(()=>analyzeSaju({birth,modules:['natal','transformation']}),{code:'analysis-modules'});
 const a=analyzeSaju({birth,modules:['natal']});
 assert.deepEqual(analyzeSaju({birth,modules:['natal'],transformationDiagnostic:true}),a);
});
test('compatibility and calendar remain identical across diagnostic invocation',()=>{
 const left=getSaju(birth),right=getSaju({y:2001,m:3,d:10,hh:12,mm:0});
 const before=analyzeCompatibility({left:left.pillars.day,right:right.pillars.day});
 assert.equal(review({enabled:true,saju:left}).status,'diagnostic');
 assert.equal(review({enabled:true,saju:right}).status,'diagnostic');
 assert.deepEqual(analyzeCompatibility({left:left.pillars.day,right:right.pillars.day}),before);
 assert.deepEqual(left,getSaju(birth));assert.deepEqual(right,getSaju({y:2001,m:3,d:10,hh:12,mm:0}));
});
const profiles=[
 {id:'genuine-hypothesis',pillars:['戊寅','乙卯','丁未','壬寅']},
 {id:'known-external-disagreement',pillars:['庚辰','己丑','甲子','乙亥']},
 {id:'source-conflict',pillars:['辛亥','庚子','丙寅','壬辰']},
 {id:'group-competition',pillars:['壬寅','丁未','丙申','丁酉']},
 {id:'two-by-two-competition',pillars:['壬寅','丁未','壬子','丁未']},
 {id:'no-candidate',pillars:['甲子','丙寅','戊辰','庚申']},
 {id:'unknown-hour',pillars:['戊寅','乙卯','丁未','壬寅'],partial:true}
].map(({id,pillars,partial})=>{const saju=chartFromReference(pillars);if(partial)saju.pillars.hour=null;return {id,saju};});
test('internal projection retains frozen v5 scope, candidate and group predictions',()=>{
 for(const {id,saju} of profiles){
  const p=policy({saju}),d=review({enabled:true,saju});
  assert.equal(d.status,p.status,id+':'+d.reason);
  assert.deepEqual(d.candidates.map(c=>[c.candidateId,c.target,c.literatureHypothesis]),p.reviews.map(c=>[c.candidateId,c.target,c.prediction]),id);
  assert.deepEqual(d.groups.map(g=>[g.candidateIds,g.target,g.literatureHypothesis.formation]),p.candidateGroups.map(g=>[g.candidateIds,g.target,g.formation]),id);
  assert.ok(d.candidates.every(c=>c.actualTransformation===null&&c.actualQuality===null&&c.decisionAuthority===false));
  assert.ok(d.groups.every(g=>g.selectedCandidateId===null&&g.actualTransformation===null));
 }
});
// Measurement only. No latency threshold: CI runs test files concurrently,
// samples are warm, synchronous, and not representative of a deployed service.
test('record warm internal diagnostic latency and payload size by structural profile',()=>{
 const rounds=3,rows=[];
 for(const {id,saju} of profiles){
  const expected=saju.pillars.hour===null?'partial':'diagnostic';
  const invoke=()=>review({enabled:true,saju});
  const first=invoke();assert.equal(first.status,expected,id+':'+first.reason);
  const sizes=[],times=[];
  for(let i=0;i<rounds;i++){
   const t=performance.now(),r=invoke();times.push(performance.now()-t);
   assert.deepEqual(r,first,id+' nondeterministic result');
   sizes.push(Buffer.byteLength(JSON.stringify(r)));
  }
  rows.push({id,status:expected,candidates:first.candidates.length,groups:first.groups.length,...summarizeSamples(times),jsonBytes:Math.max(...sizes),samplesMs:times});
 }
 const disabledSamples=[];
 for(let i=0;i<100;i++){const t=performance.now();const d=review();disabledSamples.push(performance.now()-t);assert.equal(d.status,'disabled');}
 console.log('INTERNAL_DIAGNOSTIC_BENCHMARK '+JSON.stringify({node:process.version,platform:process.platform,rounds,measurement:'warm-sync-concurrent-ci-no-threshold',rows,enabled:summarizeSamples(rows.flatMap(r=>r.samplesMs)),disabled:summarizeSamples(disabledSamples)}));
});
