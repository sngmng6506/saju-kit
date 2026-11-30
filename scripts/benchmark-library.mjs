import {execFileSync} from 'node:child_process';
import {readFileSync,statSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {cpus} from 'node:os';
import {auditArchitecture} from './audit-architecture.mjs';
import {dependencyClosure,summarizeSamples} from './lib/library-metrics.mjs';
const script=fileURLToPath(import.meta.url),root=resolve(dirname(script),'..');
const pairs=[['calendar','calendar'],['natal','natal'],['shinsal','shinsal'],['temporal','temporal'],['movement','movement-v6'],['combined','analysis']];
const birthCases=[{y:1980,m:2,d:9,hh:12,mm:0},{y:1997,m:6,d:28,hh:8,mm:30},{y:2000,m:8,d:9,hh:12,mm:0},{y:2020,m:11,d:9,hh:12,mm:0}];
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
const rounds=s=>{const n=Number(s);if(!Number.isInteger(n)||n<1||n>30)throw Error('Rounds must be 1..30');return n;};
function call(api,calendar,name,birth,entry){
 const base={birth,birthBasis:'verified-chart',gender:'남'};
 if(name==='calendar')return api.getSaju(birth);
 if(name==='temporal')return api.analyzeTemporalContext({...base,target,policy:'temporal-context-v1'});
 if(name==='combined'||name==='separate'){
  const modules=['strength','pattern','usefulElement'];
  if(name==='combined')return api.analyzeSaju({...base,modules}).modules;
  return Object.assign({},...modules.map(m=>api.analyzeSaju({...base,modules:[m]}).modules));
 }
 const saju=calendar.getSaju(birth);
 if(name==='natal')return [api.analyzeNatalStructure({saju}),api.analyzeNatalContext({saju}),api.analyzeNatalRelations({saju})];
 if(name==='shinsal')return api.analyzeShinsal({saju,birthBasis:base.birthBasis,policy:'shinsal-observations-v1'});
 const m=entry==='.'?api.movementV6:api;
 const daeun=m.getDaeun({saju,birth,gender:'남'});
 return m.getYearTimeline({saju,daeun,endAge:80});
}
async function worker(entry,name,n){
 const before=process.memoryUsage(),start=performance.now();
 const api=await import(entry==='.'?'saju-kit':'saju-kit/'+entry);
 // Measure requested entry import separately from setup calendar import.
 const importMs=performance.now()-start,after=process.memoryUsage();
 const calendar=await import('saju-kit/calendar');
 const run=b=>call(api,calendar,name,b,entry);
 for(const b of birthCases)run(b);
 const samples=[];for(let i=0;i<n;i++)for(const b of birthCases){const t=performance.now();run(b);samples.push(performance.now()-t);}
 const hash=createHash('sha256'),sizes=[];
 for(const b of birthCases){const json=JSON.stringify(run(b));hash.update(json+'\n');sizes.push(Buffer.byteLength(json));}
 return {entry,name,importMs,importHeapDeltaBytes:after.heapUsed-before.heapUsed,importRssDeltaBytes:after.rss-before.rss,...summarizeSamples(samples),peakRssKiB:process.resourceUsage().maxRSS,meanJsonBytes:sizes.reduce((a,b)=>a+b,0)/sizes.length,maxJsonBytes:Math.max(...sizes),sha256:hash.digest('hex')};
}
const args=process.argv.slice(2);
if(args[0]==='--worker'){console.log(JSON.stringify(await worker(args[1],args[2],rounds(args[3]))));}
else{
 if(args.length>1)throw Error('Usage: npm run benchmark:library -- [rounds]');
 const n=rounds(args[0]??'3'),p=JSON.parse(readFileSync(resolve(root,'package.json'),'utf8')),graph=auditArchitecture(root).graph;
 const closures=Object.entries(p.exports).map(([entry,e])=>{const files=dependencyClosure(graph,e.import.slice(2));return {entry,files:files.length,sourceBytes:files.reduce((sum,f)=>sum+statSync(resolve(root,f)).size,0)};});
 const run=(entry,name)=>JSON.parse(execFileSync(process.execPath,[script,'--worker',entry,name,String(n)],{cwd:root,encoding:'utf8',timeout:600000,maxBuffer:1024*1024}));
 const results=[];
 for(const [name,entry] of pairs){const a=run('.',name),b=run(entry,name);results.push({name,root:a,narrow:b,parity:a.sha256===b.sha256});console.error('Measured '+name);}
 const combined=results.find(r=>r.name==='combined').narrow,separate=run('analysis','separate');
 const reuse={combined,separate,parity:combined.sha256===separate.sha256,p50Ratio:separate.p50Ms>0?combined.p50Ms/separate.p50Ms:null};
 const passed=results.every(r=>r.parity)&&reuse.parity;
 console.log(JSON.stringify({schemaVersion:1,head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),node:process.version,platform:process.platform,cpu:cpus()[0]?.model??null,rounds:n,closures,results,reuse,passed},null,2));
 if(!passed)process.exitCode=1;
}
