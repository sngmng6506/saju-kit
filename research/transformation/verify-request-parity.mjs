import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const baseline='428a662d8ec4278684831fbb650ae70d6f977bf6';
const root=fileURLToPath(new URL('../../',import.meta.url));
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
const fixtures=[
 ['己酉','丙子','癸未','戊午'],
 ['甲子','庚午','己丑','甲子'],
 ['壬申','壬子','戊午','乙卯'],
 ['丁亥','癸卯','癸卯','甲寅'],
 ['甲子','丙寅','戊辰','庚申'],
 ['乙酉','庚辰','辛丑','丙申'],
 ['乙丑','甲申','甲辰','己巳'],
 ['己卯','丁卯','壬午','甲辰']
];
const worker=`
import {reviewSharedThreatContext} from './research/transformation/shared-threat-context.mjs';
import {reviewInterpretationBoundary} from './research/transformation/interpretation-boundary.mjs';
import {chartFromReference} from './scripts/strength-reference.mjs';
import assert from 'node:assert/strict';
const rows=[];
for(const pillars of JSON.parse(process.argv[1]))for(const missingHour of [false,true]){
 const saju=chartFromReference(pillars);
 if(missingHour)saju.pillars.hour=null;
 const before=JSON.stringify(saju);
 const shared=reviewSharedThreatContext({saju});
 const boundary=reviewInterpretationBoundary({saju,ordinary:{policy:'parity-only',status:'unresolved',evidenceRefs:[]}});
 assert.equal(JSON.stringify(saju),before);
 assert.equal(shared.status,missingHour?'partial':'diagnostic',JSON.stringify([pillars,missingHour,shared.reason]));
 assert.equal(shared.decisionAuthority,false);
 assert.equal(boundary.selection,null);
 rows.push({pillars,missingHour,shared,boundary});
}
process.stdout.write(JSON.stringify(rows));
`;
const run=cwd=>JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',worker,JSON.stringify(fixtures)],{cwd,encoding:'utf8',maxBuffer:256*1024*1024}));
if(git('status','--porcelain'))throw Error('clean committed checkout required');
const current=git('rev-parse','HEAD');
const temp=mkdtempSync(join(tmpdir(),'saju-h8-parity-')),checkout=join(temp,'baseline');
let added=false;
try{
 git('worktree','add','--detach',checkout,baseline);added=true;
 const before=run(checkout),after=run(root);
 assert.equal(after.length,16);
 assert.equal(before.length,after.length);
 for(let i=0;i<before.length;i++)assert.deepEqual(after[i],before[i],'request parity mismatch: '+JSON.stringify([before[i].pillars,before[i].missingHour]));
 console.log(JSON.stringify({status:'PASS',baseline,current,cases:after.length,comparisons:after.length*2,scope:'exact full shared-threat and interpretation-boundary results'},null,2));
}finally{
 if(added)git('worktree','remove','--force',checkout);
 rmSync(temp,{recursive:true,force:true});
}
