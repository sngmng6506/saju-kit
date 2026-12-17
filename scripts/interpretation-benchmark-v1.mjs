// Offline by default. External generation requires an explicitly provided local adapter.
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {prepare,reviewRows,score,VERSION,PROMPT} from './lib/interpretation-benchmark-v1.mjs';
const [command,dir,arg,...rest]=process.argv.slice(2);
const safeReasons=new Set(['adapter-settings-mismatch','context-limit','provider-payload-too-large','provider-auth','provider-rate-limit','provider-http-error','provider-timeout','provider-network-error','truncated-output','provider-refused','invalid-provider-response']);
const usage='Usage: node scripts/interpretation-benchmark-v1.mjs prepare <new-dir> [seed] | run <dir> <adapter.mjs> <outputs.jsonl> <model> <settingsId> | review <dir> <outputs.jsonl> <review.jsonl> | score <dir> <outputs.jsonl> <annotations.jsonl> <report.json>';
const readJSON=f=>JSON.parse(readFileSync(f,'utf8'));
const readLines=f=>readFileSync(f,'utf8').split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x));
const writeJSON=(f,x)=>writeFileSync(f,JSON.stringify(x,null,2)+'\n',{flag:'wx'});
const writeLines=(f,x)=>writeFileSync(f,x.map(y=>JSON.stringify(y)).join('\n')+'\n',{flag:'wx'});
if(!dir)throw Error(usage);
if(command==='prepare'){
 if(existsSync(dir))throw Error('prepare requires a new directory');
 const {manifest,jobs,references,sources}=prepare({seed:arg??'v18'});
 mkdirSync(dir,{recursive:true});mkdirSync(join(dir,'sources'));
 writeJSON(join(dir,'manifest.json'),manifest);writeJSON(join(dir,'references.json'),references);
 writeLines(join(dir,'jobs.jsonl'),jobs);
 for(const [id,source] of Object.entries(sources))writeJSON(join(dir,'sources',id+'.json'),source);
 console.log(JSON.stringify({version:VERSION,caseCount:manifest.caseIds.length,jobCount:jobs.length,generatedOutputs:0}));
}else{
 const manifest=readJSON(join(dir,'manifest.json')),references=readJSON(join(dir,'references.json'));
 if(manifest.version!==VERSION)throw Error('benchmark version mismatch');
 if(command==='run'){
  const [outputFile,model,settingsId]=rest;
  if(!arg||!outputFile||!model||!settingsId||existsSync(outputFile))throw Error(usage);
  // One fresh process per job, no prior outputs in input. Never copy environment or
  // provider error messages into results (adapter may use local credentials).
  const jobs=readLines(join(dir,'jobs.jsonl')),expected=new Map(manifest.runs.map(r=>[r.runId,r]));
  if(jobs.length!==expected.size||new Set(jobs.map(j=>j.runId)).size!==expected.size||jobs.some(j=>!expected.has(j.runId)||j.prompt!==PROMPT||createHash('sha256').update(JSON.stringify(j.payload)).digest('hex')!==expected.get(j.runId).payloadHash))throw Error('job manifest does not match prepared payloads');
  writeFileSync(outputFile,'',{flag:'wx'});
  for(const job of jobs){
   const r=spawnSync(process.execPath,[resolve(arg)],{input:JSON.stringify({prompt:job.prompt,payload:job.payload,model,settingsId}),encoding:'utf8',timeout:300000,maxBuffer:4*1024*1024});
   let o;
   try{
    if(r.error||r.status!==0)throw Error('adapter execution failed');
    const x=JSON.parse(r.stdout);
    if(x.status==='failed'&&safeReasons.has(x.reason))o={runId:job.runId,status:'failed',model,settingsId,reason:x.reason};
    else{
     if(typeof x.text!=='string'||!x.text.trim())throw Error('adapter returned empty text');
     o={runId:job.runId,status:'ok',model,settingsId,text:x.text};
     if(Number.isInteger(x.inputTokens)&&x.inputTokens>=0)o.inputTokens=x.inputTokens;
     if(Number.isInteger(x.outputTokens)&&x.outputTokens>=0)o.outputTokens=x.outputTokens;
    }
   }catch{ o={runId:job.runId,status:'failed',model,settingsId,reason:'adapter failed, timed out, or returned invalid output'}; }
   writeFileSync(outputFile,JSON.stringify(o)+'\n',{flag:'a'});
  }
 }else if(command==='review'){
  const [destination]=rest;if(!arg||!destination)throw Error(usage);
  writeLines(destination,reviewRows(manifest,references,readLines(arg)));
 }else if(command==='score'){
  const [annotations,destination]=rest;if(!arg||!annotations||!destination)throw Error(usage);
  const report=score(manifest,references,readLines(arg),readLines(annotations));
  writeJSON(destination,report);console.log(JSON.stringify({matchedCases:report.matchedCaseIds.length,unmatchedCases:report.unmatchedCaseIds.length,byArm:report.byArm}));
 }else throw Error(usage);
}
