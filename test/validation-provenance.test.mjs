import test from 'node:test';
import {RELEASE_STAGES,inspectReleaseEvidence} from '../scripts/lib/release-evidence.mjs';
import {FROZEN_ENGINE,FROZEN_JOBS,inspectFrozenRelease} from '../scripts/lib/frozen-release-receipts.mjs';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {inspectValidationState,validationPassed} from '../scripts/lib/validation-provenance.mjs';
const root=resolve('fixture-root'),output=resolve(root,'outcome-validation','summary.json'),head='a'.repeat(40);
const inspect=({commit=head,dirty='',untracked='',fail=null}={})=>inspectValidationState(root,[output],args=>{
 if(args[0]===fail)return {status:1,stdout:'',stderr:'git failed'};
 return {status:0,stdout:args[0]==='rev-parse'?commit:args[0]==='status'?dirty:untracked};
});
test('validation provenance excludes exact report paths but not other files in output directory',()=>{
 const ok=inspect({untracked:'outcome-validation/summary.json\0'});
 assert.equal(ok.clean,true);assert.deepEqual(ok.untracked,[]);
 const bad=inspect({untracked:'outcome-validation/summary.json\0outcome-validation/unexpected.test.mjs\0src/extra.js\0'});
 assert.equal(bad.clean,false);assert.deepEqual(bad.untracked,['outcome-validation/unexpected.test.mjs','src/extra.js']);
});
test('git failure and invalid HEAD cannot pass provenance checks',()=>{
 for(const fail of ['rev-parse','status','ls-files']){
  const r=inspect({fail});assert.equal(r.clean,false);assert.equal(r.errors.length,1);
 }
 assert.equal(inspect({commit:'not-a-commit'}).clean,false);
});
test('changed HEAD, tracked dirty, untracked content, missing receipts and failed jobs all block a pass',()=>{
 const a=inspect(),jobs=[{passed:true}];
 assert.equal(validationPassed(a,a,jobs),true);
 for(const b of [inspect({commit:'b'.repeat(40)}),inspect({dirty:' M package.json'}),inspect({untracked:'test/new.test.mjs\0'}),inspect({fail:'status'})])assert.equal(validationPassed(a,b,jobs),false);
 assert.equal(validationPassed(a,a,[]),false);
 assert.equal(validationPassed(a,a,[{passed:false}]),false);
});

test('frozen release receipt contract checks all jobs and both consumer pins without granting authority',()=>{
 const state={head:FROZEN_ENGINE,dirty:'',untracked:[],errors:[],clean:true};
 const s={schemaVersion:2,profile:'full',head:FROZEN_ENGINE,finalHead:FROZEN_ENGINE,dirty:'',finalDirty:'',passed:true,decisionAuthority:false,provenance:{before:state,after:state,nativeFileCount:181,nativeFiles:Array.from({length:181},(_,i)=>'test/file-'+i+'.test.mjs')},receipts:FROZEN_JOBS.map(name=>({name,passed:true,exitCode:0,signal:null,error:null}))};
 const consumers={friends:{mode:'friends',candidate:FROZEN_ENGINE,consumerSha:'a'.repeat(40),status:'PASS',scope:'baseline and candidate tests/typecheck/build'},rent:{mode:'rent',candidate:FROZEN_ENGINE,consumerSha:'b'.repeat(40),status:'PASS',scope:'baseline and candidate native tests and vendor integrity'}};
 const pass=inspectFrozenRelease(s,consumers);assert.equal(pass.passed,true);assert.equal(pass.decisionAuthority,false);assert.equal(pass.licenseCleared,false);
 for(const bad of [{...s,profile:'p1-native'},{...s,finalHead:'c'.repeat(40)},{...s,receipts:s.receipts.slice(1)},{...s,receipts:[s.receipts[0],...s.receipts.slice(0,-1)]},{...s,provenance:{...s.provenance,nativeFileCount:180}},{...s,provenance:{...s.provenance,after:{...state,clean:false}}}])assert.equal(inspectFrozenRelease(bad,consumers).passed,false);
 assert.equal(inspectFrozenRelease(s,{...consumers,rent:{...consumers.rent,candidate:'d'.repeat(40)}}).passed,false);
 assert.equal(inspectFrozenRelease(s,{friends:consumers.friends}).passed,false);
});

test('new release gate rejects stale candidate, skipped stages and result mismatches',()=>{
 const head='a'.repeat(40),clean={head,clean:true,dirty:'',untracked:[],errors:[]};
 const stage=name=>({name,passed:true,exitCode:0,signal:null,error:null});
 const digest='a'.repeat(64),metric={sha256:digest,samples:12,importMs:1,p50Ms:2,p95Ms:3,meanMs:2,importHeapDeltaBytes:-1,importRssDeltaBytes:0,peakRssKiB:100,meanJsonBytes:4.5,maxJsonBytes:5};
 const input={head,stages:RELEASE_STAGES.map(stage),nativeFiles:['test/a.test.mjs'],jobNames:['native'],packagePaths:['types/index.d.ts'],
  full:{schemaVersion:2,profile:'full',head,finalHead:head,passed:true,decisionAuthority:false,provenance:{before:clean,after:clean,nativeFileCount:1,nativeFiles:['test/a.test.mjs']},receipts:[stage('native')]},
  benchmark:{schemaVersion:1,head,passed:true,rounds:3,results:['calendar','natal','shinsal','temporal','movement','combined'].map(name=>({name,root:metric,narrow:metric,parity:true})),reuse:{combined:metric,separate:metric,parity:true}},
  pack:[{name:'saju-kit',files:[{path:'types/index.d.ts'}]}],
  consumers:{friends:{mode:'friends',candidate:head,consumerSha:'b'.repeat(40),status:'PASS',scope:'baseline and candidate tests/typecheck/build'},rent:{mode:'rent',candidate:head,consumerSha:'c'.repeat(40),status:'PASS',scope:'baseline and candidate native tests and vendor integrity'}}};
 const r=inspectReleaseEvidence(input);assert.equal(r.passed,true);assert.equal(r.licenseCleared,false);assert.equal(r.decisionAuthority,false);
 // Matching digests alone do not establish that measurements exist.
 for(const badMetric of [{sha256:digest},...[
  {samples:11},{p50Ms:-1},{p95Ms:1},{meanMs:NaN},{importMs:Infinity},
  {importRssDeltaBytes:0.5},{peakRssKiB:0},{meanJsonBytes:6},
  {sha256:'wrong'},{maxJsonBytes:0},{importHeapDeltaBytes:undefined}
 ].map(patch=>({...metric,...patch}))]){
  const benchmark={...input.benchmark,results:input.benchmark.results.map(r=>({...r,root:badMetric,narrow:badMetric})),reuse:{combined:badMetric,separate:badMetric,parity:true}};
  assert.ok(inspectReleaseEvidence({...input,benchmark}).errors.includes('benchmark'));
 }
 assert.ok(inspectReleaseEvidence({...input,benchmark:{...input.benchmark,reuse:{...input.benchmark.reuse,separate:{sha256:digest}}}}).errors.includes('benchmark'));
 for(const bad of [
 {...input,stages:input.stages.slice(0,-1)},
 {...input,full:{...input.full,head:'d'.repeat(40)}},
 {...input,full:{...input.full,provenance:{...input.full.provenance,nativeFiles:['test/wrong.test.mjs']}}},
 {...input,benchmark:{...input.benchmark,reuse:{...input.benchmark.reuse,separate:{sha256:'wrong'}}}},
 {...input,pack:[{name:'saju-kit',files:[]}]},
 {...input,consumers:{friends:input.consumers.friends}}
 ])assert.equal(inspectReleaseEvidence(bad).passed,false);
});
