import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getSaju,getWolun} from '../../src/index.js';
import {buildTemporalObjectivesPair,analyzeTemporalObjectives} from './temporal-objectives-v1.mjs';
import {buildTemporalWitnessPair,analyzeTemporalWitnesses} from './temporal-witnesses-v1.mjs';
import {analyzeTemporalChanges} from './temporal-changes-v1.mjs';
import {analyzeTemporalWitnessChanges} from './temporal-witness-changes-v1.mjs';
import {summarizeSamples} from '../../scripts/lib/library-metrics.mjs';
const base=process.env.D7_BASELINE;
const load=name=>import(pathToFileURL(resolve(base,'research/special-formation',name+'.mjs')).href);
const legacy=base?{
 objectives:(await load('temporal-objectives-v1')).analyzeTemporalObjectives,
 witnesses:(await load('temporal-witnesses-v1')).analyzeTemporalWitnesses,
 changes:(await load('temporal-changes-v1')).analyzeTemporalChanges,
 witnessChanges:(await load('temporal-witness-changes-v1')).analyzeTemporalWitnessChanges
}:null;
const at=(y,m,d,hh=0,mm=0)=>({y,m,d,hh,mm,timeBasis:'UTC+09:00'});
const prev=t=>{const d=new Date(Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm)-60000);return at(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes());};
const from=at(2026,6,15,23,59),to=at(2026,6,16);
const birth={y:1980,m:2,d:9,hh:12,mm:0},common={birth,birthBasis:'verified-chart',gender:'남',from,to};
const ip={...getWolun(2026,1).startsAt,timeBasis:'UTC+09:00'},month={...getWolun(2026,5).startsAt,timeBasis:'UTC+09:00'};
const lunar=getSaju(birth).lunar;
const fixtures=[
 ['complete-a',common],
 ['complete-b',{...common,birth:{y:2000,m:6,d:15,hh:12,mm:0},gender:'여'}],
 ['complete-c',{...common,birth:{y:1992,m:11,d:12,hh:8,mm:30}}],
 ['partial',{...common,birth:{y:1980,m:2,d:9}}],
 ['provisional',{...common,birthBasis:'provisional-chart'}],
 ['no-decade',{...common,gender:undefined}],
 ['same-endpoint',{...common,from:to}],
 ['ipchun',{...common,from:prev(ip),to:ip}],
 ['solar-month',{...common,from:prev(month),to:month}],
 ['before-first-band',{...common,from:at(1980,3,1),to:at(1980,3,2)}],
 ['band-entry',{...common,from:at(1980,3,1),to}],
 ['lunar',{...common,birth:{y:lunar.year,m:lunar.month,d:lunar.day,leapMonth:lunar.leap,calendar:'lunar',hh:12,mm:0}}],
 ['tokyo',{...common,birth:{y:2000,m:2,d:9,hh:12,mm:0,timezone:'Asia/Tokyo'}}]
];
const json=JSON.stringify;
function eq(a,b){assert.equal(json(a),json(b));assert.deepEqual(a,b);}
const timings=[];
for(const [label,input] of fixtures)test(label+' request-local reuse and exact endpoint parity',()=>{
 const before=json(input);
 for(const [pair,single,old] of [[buildTemporalObjectivesPair,analyzeTemporalObjectives,legacy?.objectives],[buildTemporalWitnessPair,analyzeTemporalWitnesses,legacy?.witnesses]]){
  const {a,b}=pair(input);assert.strictEqual(a.natal,b.natal);
  eq(a,(old??single)({...input,target:input.from}));eq(b,(old??single)({...input,target:input.to}));
  assert.notStrictEqual(pair(input).a.natal,a.natal);
 }
 if(legacy){
  eq(analyzeTemporalChanges(input),legacy.changes(input));
  eq(analyzeTemporalWitnessChanges(input),legacy.witnessChanges(input));
 }
 assert.equal(json(input),before);
 if(!legacy||!label.startsWith('complete-'))return;
 for(const [name,old,now] of [['changes',legacy.changes,analyzeTemporalChanges],['witnessChanges',legacy.witnessChanges,analyzeTemporalWitnessChanges]]){
  old(input);now(input);
  const samples=[[],[]],functions=[old,now];
  for(let i=0;i<5;i++)for(const k of i%2?[1,0]:[0,1]){
   const t=performance.now();functions[k](input);samples[k].push(performance.now()-t);
  }
  const heap=functions.map(fn=>{
   if(!global.gc)return null;
   global.gc();const before=process.memoryUsage().heapUsed;
   const result=fn(input);global.gc();const delta=process.memoryUsage().heapUsed-before;
   assert.ok(result.version);return delta;
  });
  timings.push({label,name,legacyP50Ms:summarizeSamples(samples[0]).p50Ms,reuseP50Ms:summarizeSamples(samples[1]).p50Ms,legacyHeapDelta:heap[0],reuseHeapDelta:heap[1]});
 }
});
test('error order matches independent original calls',{skip:!legacy},()=>{
 const errors=[
  {...common,birthBasis:'invalid',to:{...to,mm:60}},
  {...common,from:{...from,mm:60},to:{...to,timeBasis:'bad'}},
  {...common,to:{...to,mm:60}},
  {...common,from:to,to:from},
  {...common,to:at(1979,1,1)},
  {...common,birth:{...birth,hh:23}}
 ];
 const error=fn=>{try{fn();}catch(e){return {name:e.name,code:e.code,message:e.message};}throw Error('expected failure');};
 for(const input of errors){
  eq(error(()=>analyzeTemporalChanges(input)),error(()=>legacy.changes(input)));
  eq(error(()=>analyzeTemporalWitnessChanges(input)),error(()=>legacy.witnessChanges(input)));
 }
});
test.after(()=>{
 const mean=(x,k)=>x.reduce((n,r)=>n+r[k],0)/x.length;
 const summary=Object.fromEntries(['changes','witnessChanges'].map(name=>{
  const x=timings.filter(r=>r.name===name);return [name,x.length?Object.fromEntries(['legacyP50Ms','reuseP50Ms','legacyHeapDelta','reuseHeapDelta'].map(k=>[k,mean(x,k)])):null];
 }));
 console.log('D7_REUSE_TOTALS '+json({baselineCompared:!!legacy,fixtures:fixtures.length,timings,summary}));
});
