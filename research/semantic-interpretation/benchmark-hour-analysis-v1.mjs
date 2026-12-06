import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {cpus} from 'node:os';
import {summarizeSamples} from '../../scripts/lib/library-metrics.mjs';
const fixtures={a:{y:1991,m:7,d:12},b:{y:1996,m:2,d:11}};
const names=['sensitivity','interpretation','witness','rescueCoverage','jointCoverage'];
const subset=['rescueCoverage','jointCoverage'];
const hash=s=>createHash('sha256').update(s).digest('hex');
const bytes=s=>Buffer.byteLength(s);
function duplication(x){
 const seen=new Set();let repeatedBytes=0,repeatedSubtrees=0;
 function visit(v){if(!v||typeof v!=='object')return;const s=JSON.stringify(v),n=bytes(s);if(n<128)return;if(seen.has(s)){repeatedBytes+=n;repeatedSubtrees++;return;}seen.add(s);for(const child of Object.values(v))visit(child);}
 visit(x);return {repeatedBytes,repeatedSubtrees};
}
async function worker(mode,id){
 assert.ok(['separate','bundle','subset'].includes(mode)&&Object.hasOwn(fixtures,id));
 global.gc();const start=performance.now();
 const [{getSaju},{analyzeHourBundleResearch:bundle},a,b,c,d,e]=await Promise.all([
  import('../../src/index.js'),import('./hour-analysis-v1.mjs'),import('./hour-sensitivity-v1.mjs'),import('./hour-interpretation-v1.mjs'),import('./hour-witness-v1.mjs'),import('./hour-rescue-coverage-v1.mjs'),import('./hour-joint-coverage-v1.mjs')]);
 const importMs=performance.now()-start,args={saju:getSaju(fixtures[id]),birthBasis:'verified-chart'};
 const separate=[a.analyzeHourSensitivityResearch,b.analyzeHourInterpretationResearch,c.analyzeHourWitnessResearch,d.analyzeHourRescueCoverageResearch,e.analyzeHourJointCoverageResearch];
 const run=()=>mode==='separate'?{results:Object.fromEntries(names.map((n,i)=>[n,separate[i](args)])),execution:{patternBuilds:65,synthesisBuilds:13}}:bundle({...args,modules:mode==='subset'?subset:names});
 const t=performance.now();let first=run();const firstMs=performance.now()-t,firstHash=hash(JSON.stringify(first.results));first=null;
 const samples=[];let result;let retainedHeapDeltaBytes;
 for(let i=0;i<3;i++){
  result=null;global.gc();const before=process.memoryUsage().heapUsed,t=performance.now();result=run();samples.push(performance.now()-t);
  global.gc();retainedHeapDeltaBytes=process.memoryUsage().heapUsed-before;
  assert.equal(hash(JSON.stringify(result.results)),firstHash);
 }
 const peakRssKiB=process.resourceUsage().maxRSS,t2=performance.now(),json=JSON.stringify(result.results),serializeMs=performance.now()-t2;
 return {mode,fixture:id,importMs,firstMs,warm:summarizeSamples(samples),samplesMs:samples,retainedHeapDeltaBytes,peakRssKiB,jsonBytes:bytes(json),gzipBytes:gzipSync(json).length,serializeMs,components:Object.fromEntries(Object.entries(result.results).map(([k,v])=>[k,{bytes:bytes(JSON.stringify(v)),sha256:hash(JSON.stringify(v))}])),duplicate:duplication(result.results),sha256:firstHash,execution:result.execution};
}
if(process.argv[2]==='--worker')console.log(JSON.stringify(await worker(process.argv[3],process.argv[4])));
else{
 const rows=[],script=fileURLToPath(import.meta.url);
 for(const id of Object.keys(fixtures)){
  // Reverse order for the second fixture; each worker is isolated.
  const modes=id==='a'?['separate','bundle','subset']:['bundle','separate','subset'];
  for(const mode of modes){const row=JSON.parse(execFileSync(process.execPath,['--expose-gc',script,'--worker',mode,id],{encoding:'utf8',timeout:180000,maxBuffer:1024*1024}));rows.push(row);console.log(JSON.stringify(row));}
  const a=rows.find(r=>r.fixture===id&&r.mode==='separate'),b=rows.find(r=>r.fixture===id&&r.mode==='bundle'),c=rows.find(r=>r.fixture===id&&r.mode==='subset');
  assert.equal(a.sha256,b.sha256);assert.equal(a.jsonBytes,b.jsonBytes);
  for(const k of subset)assert.equal(c.components[k].sha256,a.components[k].sha256);
 }
 console.log(JSON.stringify({version:'hour-analysis-benchmark-v1',node:process.version,cpu:cpus()[0]?.model??null,platform:process.platform,parity:'pass',scope:'fresh process per fixture/mode; common imports; three warm calls with pre/post GC; separate owner counts from call structure; peak RSS is process lifetime, not per-call'}));
}
