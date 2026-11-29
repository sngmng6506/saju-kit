import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import {TEST_DOMAINS,ACTION_DIAGNOSTIC_TEST_FILES} from './lib/domain-manifest.mjs';
import {inspectValidationState,validationPassed} from './lib/validation-provenance.mjs';
import {runValidationJob} from './lib/validation-job.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const cli=process.argv.slice(2),focused=cli.includes('--p1-native'),positional=cli.filter(x=>x!=='--p1-native');
if(positional.length>1||positional.some(x=>x.startsWith('--'))||cli.filter(x=>x==='--p1-native').length>1)throw Error('Usage: validate-pattern-outcome.mjs [--p1-native] [output-directory]');
const out=resolve(positional[0]??resolve(root,focused?'outcome-validation-p1-native':'outcome-validation'));
mkdirSync(out,{recursive:true});
const focusedFiles=[...ACTION_DIAGNOSTIC_TEST_FILES,'test/pattern-outcome-argumentation.test.mjs','test/pattern-outcome-pressure-dependency.test.mjs','test/pattern-outcome-exposure.test.mjs','test/pattern-outcome-claim-evaluation.test.mjs','test/pattern-outcome-proof-obligations.test.mjs','test/pattern-outcome-source-effect-policy.test.mjs','test/pattern-outcome-v10.test.mjs','test/pattern-outcome-efficacy.test.mjs','test/validation-provenance.test.mjs','test/validation-job.test.mjs'];
const nativeFiles=focused?focusedFiles:Object.values(TEST_DOMAINS).flat();
const nativeJob=['native',['--test','--test-reporter=./scripts/lib/failures-reporter.mjs',...nativeFiles]];
const jobs=focused?[nativeJob,...['pattern-outcome-native-p1','pattern-outcome-modeled-consequences','pattern-outcome-modeled-coverage','pattern-outcome-v10','pattern-outcome-exposure','pattern-outcome-proof-obligations','pattern-outcome-relative-force-sensitivity','pattern-outcome-control-synthesis'].map(n=>[n,['scripts/audit-'+n+'.mjs']])]:[
 nativeJob,
 ...['architecture','layout','dead-code','pattern-outcome','pattern-outcome-reference','pattern-outcome-v2','pattern-outcome-v3','pattern-outcome-v4','pattern-outcome-v5','pattern-outcome-v6','pattern-outcome-v7','pattern-outcome-v8','pattern-outcome-v9','pattern-outcome-adjudication','pattern-outcome-prospective','pattern-outcome-integrated','pattern-outcome-efficacy','pattern-outcome-joint','pattern-outcome-mechanism-source','pattern-outcome-role-flow','pattern-outcome-root-context','pattern-outcome-command-replay','pattern-outcome-v10','pattern-outcome-modeled-consequences','pattern-outcome-modeled-coverage','pattern-outcome-native-p1','pattern-outcome-exposure','pattern-outcome-proof-obligations','pattern-outcome-relative-force-sensitivity','pattern-outcome-control-synthesis'].map(n=>[n,['scripts/audit-'+n+'.mjs']]),
 ['useful-element-synthesis',['scripts/audit-useful-element-synthesis.mjs']],
 ['useful-element-priority',['scripts/audit-useful-element-priority.mjs']],
 ['useful-element-method-links',['scripts/audit-useful-element-method-links.mjs']],
 ['benchmark-synthesis',['scripts/benchmark-synthesis.mjs','3']],
 ['benchmark',['scripts/benchmark-outcome.mjs','3']]
];
jobs.push(['pattern-strength-reference-basis',['scripts/audit-pattern-strength-reference-coverage.mjs','--basis-only']]);
// Final-release research diagnostics: include in both profiles; a pass
// establishes execution/contract integrity, never selection authority.
for(const name of ["pattern-element-context-coverage","pattern-strength-source-conditions","pattern-residual-pressure","pattern-joint-residual-pressure","pattern-supply-preservation","pattern-interaction-scope","pattern-extended-supply","pattern-root-seed-sensitivity","pattern-root-independent-operation","pattern-action-purpose"])jobs.push([name,['scripts/audit-'+name+'.mjs']]);
const runGit=args=>spawnSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true,maxBuffer:16*1024*1024});
const reportPaths=['summary.json',...jobs.flatMap(([name])=>[name+'.stdout.txt',name+'.stderr.txt'])].map(name=>resolve(out,name));
const before=inspectValidationState(root,reportPaths,runGit);
console.error('VALIDATION | HEAD: '+(before.head??'unknown')+' | native files: '+nativeFiles.length+' | clean: '+before.clean);
const receipts=[];
for(const [name,args] of jobs){
 const stdout=name+'.stdout.txt',stderr=name+'.stderr.txt';
 console.error('RUN '+name);
 const start=performance.now(),r=runValidationJob(args,{cwd:root,stdoutPath:resolve(out,stdout),stderrPath:resolve(out,stderr)});
 const receipt={name,args,exitCode:r.status,signal:r.signal,error:r.error?.message??null,elapsedMs:performance.now()-start,stdout,stderr,passed:r.status===0&&!r.error};
 receipts.push(receipt);console.error((receipt.passed?'PASS ':'FAIL ')+name);
}
const after=inspectValidationState(root,reportPaths,runGit);
const report={schemaVersion:2,profile:focused?'p1-native':'full',head:before.head,finalHead:after.head,dirty:before.dirty,finalDirty:after.dirty,
 provenance:{before,after,nativeFiles,nativeFileCount:nativeFiles.length},node:process.version,platform:process.platform,receipts,
 passed:validationPassed(before,after,receipts),decisionAuthority:false};
writeFileSync(resolve(out,'summary.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));if(!report.passed)process.exitCode=1;
