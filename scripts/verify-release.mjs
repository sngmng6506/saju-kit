import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,relative,isAbsolute,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import {TEST_DOMAINS} from './lib/domain-manifest.mjs';
import {runValidationJob} from './lib/validation-job.mjs';
import {inspectValidationState} from './lib/validation-provenance.mjs';
import {inspectReleaseEvidence} from './lib/release-evidence.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const [output,friendsArg,rentArg,...extra]=process.argv.slice(2);
if(!output||!friendsArg||!rentArg||extra.length||!process.env.npm_execpath)throw Error('Usage: npm run verify:release -- <new external report directory> <friends checkout> <rent checkout>');
const out=resolve(output),rel=relative(root,out);
if(rel===''||(!rel.startsWith('..'+(process.platform==='win32'?'\\':'/'))&&rel!=='..'&&!isAbsolute(rel)))throw Error('Report directory must be outside the engine checkout');
if(existsSync(out))throw Error('Use a new report directory: '+out);
const git=args=>spawnSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true,maxBuffer:16*1024*1024});
const before=inspectValidationState(root,[],git);
if(!before.clean)throw Error('Clean engine checkout required: '+JSON.stringify(before));
const friends=resolve(friendsArg),rent=resolve(rentArg);
for(const dir of [friends,rent]){
 const r=spawnSync('git',['rev-parse','--verify','HEAD'],{cwd:dir,encoding:'utf8',windowsHide:true});
 if(r.status!==0||r.error)throw Error('Consumer checkout unavailable: '+dir);
}
mkdirSync(out,{recursive:true});
const npm=process.env.npm_execpath;
const jobs=[
 ['types',[npm,'exec','--yes','--package=typescript@5.8.3','--','tsc','-p','tsconfig.types.json']],
 ['package',[npm,'pack','--dry-run','--json']],
 ['native-full',['scripts/validate-pattern-outcome.mjs',resolve(out,'native')]],
 ['benchmark',['scripts/benchmark-library.mjs','3']],
 ['friends',[npm,'run','verify:consumers','--','friends',friends,before.head]],
 ['rent',[npm,'run','verify:consumers','--','rent',rent,before.head]]
];
const stages=[];
for(const [name,args] of jobs){
 const start=performance.now(),stdout=name+'.stdout.txt',stderr=name+'.stderr.txt';
 console.error('RUN '+name);
 const r=runValidationJob(args,{cwd:root,stdoutPath:resolve(out,stdout),stderrPath:resolve(out,stderr),timeout:7200000});
 const passed=r.status===0&&!r.error&&!r.signal;
 stages.push({name,exitCode:r.status,signal:r.signal,error:r.error?.message??null,passed,elapsedMs:performance.now()-start,stdout,stderr});
 console.error((passed?'PASS ':'FAIL ')+name);
 // Cheap preflight failures should not trigger expensive native/consumer jobs.
 if(!passed)break;
}
const json=path=>{try{return JSON.parse(readFileSync(resolve(out,path),'utf8').replace(/^\uFEFF/,''));}catch{return null;}};
const receipt=mode=>{try{
 const matches=readFileSync(resolve(out,mode+'.stdout.txt'),'utf8').split(/\r?\n/).flatMap(line=>{try{const r=JSON.parse(line);return r.mode===mode&&r.status==='PASS'?[r]:[];}catch{return [];}});
 return matches.length===1?matches[0]:null;
}catch{return null;}};
const p=JSON.parse(readFileSync(resolve(root,'package.json'),'utf8'));
const files=Object.values(p.exports).flatMap(e=>[e.types,e.import]).map(x=>x.slice(2));
const evidence=inspectReleaseEvidence({head:before.head,stages,full:json('native/summary.json'),benchmark:json('benchmark.stdout.txt'),pack:json('package.stdout.txt'),consumers:{friends:receipt('friends'),rent:receipt('rent')},nativeFiles:Object.values(TEST_DOMAINS).flat(),jobNames:["native","architecture","layout","dead-code","pattern-outcome","pattern-outcome-reference","pattern-outcome-v2","pattern-outcome-v3","pattern-outcome-v4","pattern-outcome-v5","pattern-outcome-v6","pattern-outcome-v7","pattern-outcome-v8","pattern-outcome-v9","pattern-outcome-adjudication","pattern-outcome-prospective","pattern-outcome-integrated","pattern-outcome-efficacy","pattern-outcome-joint","pattern-outcome-mechanism-source","pattern-outcome-role-flow","pattern-outcome-root-context","pattern-outcome-command-replay","pattern-outcome-v10","pattern-outcome-modeled-consequences","pattern-outcome-modeled-coverage","pattern-outcome-native-p1","pattern-outcome-exposure","pattern-outcome-proof-obligations","pattern-outcome-relative-force-sensitivity","pattern-outcome-control-synthesis","useful-element-synthesis","useful-element-priority","useful-element-method-links","benchmark-synthesis","benchmark","pattern-strength-reference-basis","pattern-element-context-coverage","pattern-strength-source-conditions","pattern-residual-pressure","pattern-joint-residual-pressure","pattern-supply-preservation","pattern-interaction-scope","pattern-extended-supply","pattern-root-seed-sensitivity","pattern-root-independent-operation","pattern-action-purpose"],packagePaths:['package.json','README.md','NOTICE.md',...files]});
const after=inspectValidationState(root,[],git);
const passed=evidence.passed&&after.clean&&after.head===before.head;
const result={schemaVersion:1,head:before.head,finalHead:after.head,before,after,stages,evidence,consumers:{friends:receipt('friends'),rent:receipt('rent')},passed,decisionAuthority:false,licenseCleared:false};
writeFileSync(resolve(out,'release-summary.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));if(!passed)process.exitCode=1;
