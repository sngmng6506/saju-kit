import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {cpus} from 'node:os';
import {summarizeSamples} from '../../scripts/lib/library-metrics.mjs';
const script=fileURLToPath(import.meta.url),root=fileURLToPath(new URL('../../',import.meta.url));
const target={y:2026,m:6,d:16,hh:0,mm:0,timeBasis:'UTC+09:00'},from={...target,d:15,hh:23,mm:59};
const fixtures=[
 {id:'complete-a',birth:{y:1980,m:2,d:9,hh:12,mm:0},birthBasis:'verified-chart',gender:'남'},
 {id:'complete-b',birth:{y:2000,m:6,d:15,hh:12,mm:0},birthBasis:'verified-chart',gender:'여'},
 {id:'complete-c',birth:{y:1992,m:11,d:12,hh:8,mm:30},birthBasis:'verified-chart',gender:'남'},
 {id:'partial',birth:{y:1980,m:2,d:9},birthBasis:'verified-chart',gender:'남'},
 {id:'provisional',birth:{y:1980,m:2,d:9,hh:12,mm:0},birthBasis:'provisional-chart',gender:'남'}
];
const modes={
 calendar:['saju-kit/calendar',(api,f)=>api.getSaju(f.birth)],
 temporal:['saju-kit/temporal',(api,f)=>api.analyzeTemporalContext({...f,target,policy:'temporal-context-v1'})],
 combined:['saju-kit/analysis',(api,f)=>api.analyzeSaju({...f,modules:['strength','pattern','usefulElement']}).modules],
 objectives:['./temporal-objectives-v1.mjs',(api,f)=>api.analyzeTemporalObjectives({...f,target})],
 witnesses:['./temporal-witnesses-v1.mjs',(api,f)=>api.analyzeTemporalWitnesses({...f,target})],
 changes:['./temporal-witness-changes-v1.mjs',(api,f)=>api.analyzeTemporalWitnessChanges({...f,from,to:target})]
};
const bytes=s=>Buffer.byteLength(s);
const digest=s=>createHash('sha256').update(s).digest('hex');
const jsonBytes=x=>bytes(JSON.stringify(x));
function duplication(x){
 // Greedy non-overlapping repeat occurrences, exact serialized object/array
 // subtrees >=128 bytes. This is not a compression or memory-saving estimate.
 const seen=new Set();let repeatedBytes=0,repeatedSubtrees=0;
 function visit(o){
  if(!o||typeof o!=='object')return;
  const s=JSON.stringify(o),n=bytes(s);
  if(n<128)return;
  if(seen.has(s)){repeatedBytes+=n;repeatedSubtrees++;return;}
  seen.add(s);for(const v of Object.values(o))visit(v);
 }
 visit(x);
 return {repeatedBytes,repeatedSubtrees};
}
async function worker(mode,fixture){
 const f=fixtures.find(x=>x.id===fixture),[entry,call]=modes[mode];
 global.gc();const start=performance.now(),api=await import(entry),importMs=performance.now()-start;
 const run=()=>call(api,f);
 const firstStart=performance.now();let first=run();const firstMs=performance.now()-firstStart;
 const firstHash=digest(JSON.stringify(first));first=null;
 const samples=[];for(let i=0;i<5;i++){const t=performance.now();run();samples.push(performance.now()-t);}
 global.gc();const before=process.memoryUsage().heapUsed;
 const result=run();global.gc();const retainedHeapDeltaBytes=process.memoryUsage().heapUsed-before;
 const peakRssKiB=process.resourceUsage().maxRSS;
 const t=performance.now(),json=JSON.stringify(result),serializeMs=performance.now()-t;
 assert.equal(digest(json),firstHash,'determinism');
 const components=Object.fromEntries(Object.entries(result).map(([k,v])=>[k,jsonBytes(v)]));
 const duplicate=duplication(result);
 return {mode,fixture,importMs,firstMs,warm:summarizeSamples(samples),retainedHeapDeltaBytes,peakRssKiB,jsonBytes:bytes(json),gzipBytes:gzipSync(json).length,serializeMs,components,duplicate,sha256:firstHash};
}
if(process.argv[2]==='--worker')console.log(JSON.stringify(await worker(process.argv[3],process.argv[4])));
else{
 const rows=[];
 for(const mode of Object.keys(modes))for(const f of fixtures){
  const row=JSON.parse(execFileSync(process.execPath,['--expose-gc',script,'--worker',mode,f.id],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:1024*1024}));
  rows.push(row);
 }
 // This is a dry-run file manifest only, not publishing or installing.
 const [pack]=JSON.parse(execFileSync('npm',['pack','--dry-run','--json','--ignore-scripts'],{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:4*1024*1024}));
 const researchEntries=pack.files.filter(f=>f.path.startsWith('research/'));
 assert.equal(researchEntries.length,0);
 const pkg=JSON.parse(execFileSync(process.execPath,['-p','JSON.stringify(require("./package.json"))'],{cwd:root,encoding:'utf8'}));
 assert.equal(pkg.private,true);
 const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
 const summary=Object.fromEntries(Object.keys(modes).map(mode=>{
  const x=rows.filter(r=>r.mode===mode&&r.fixture.startsWith('complete'));
  return [mode,{n:x.length,importMeanMs:mean(x.map(r=>r.importMs)),firstMeanMs:mean(x.map(r=>r.firstMs)),warmMeanOfP50Ms:mean(x.map(r=>r.warm.p50Ms)),jsonMeanBytes:mean(x.map(r=>r.jsonBytes)),gzipMeanBytes:mean(x.map(r=>r.gzipBytes)),repeatedMeanBytes:mean(x.map(r=>r.duplicate.repeatedBytes)),heapMeanDeltaBytes:mean(x.map(r=>r.retainedHeapDeltaBytes)),peakRssMeanKiB:mean(x.map(r=>r.peakRssKiB)),serializeMeanMs:mean(x.map(r=>r.serializeMs))}];
 }));
 console.log(JSON.stringify({version:'research-bundle-benchmark-v1',head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),node:process.version,cpu:cpus()[0]?.model??null,platform:process.platform,scope:'fresh process per fixture/workload, five warm calls, one retained result after GC, process peak RSS before serialization/duplication',package:{private:pkg.private,exports:Object.keys(pkg.exports),entries:pack.entryCount,compressedBytes:pack.size,unpackedBytes:pack.unpackedSize,researchEntries:researchEntries.length},summary,rows},null,2));
}
