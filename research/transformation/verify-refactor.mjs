// Explicit two-revision audit, not part of ordinary node --test discovery.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const baseline='d79a0c7b56a94b9171e472762f82fb1ac1fff869';
const root=fileURLToPath(new URL('../../',import.meta.url));
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
const fixtures=[
 ['己酉','丙子','癸未','戊午'],
 ['甲子','庚午','己丑','甲子'],
 ['壬申','壬子','戊午','乙卯'],
 ['丁亥','癸卯','癸卯','甲寅'],
 ['甲子','丙寅','戊辰','庚申'],
 ['乙酉','庚辰','辛丑','丙申']
];
const worker=`
import {reviewInterpretationBoundary} from './research/transformation/interpretation-boundary.mjs';
import {chartFromReference} from './scripts/strength-reference.mjs';
const fixtures=JSON.parse(process.argv[1]);
const rows=[];
for(const pillars of fixtures)for(const missingHour of [false,true]){
 const saju=chartFromReference(pillars);
 if(missingHour)saju.pillars.hour=null;
 const result=reviewInterpretationBoundary({saju,ordinary:{policy:'parity-only',status:'unresolved',evidenceRefs:[]}});
 rows.push({pillars,missingHour,result});
}
process.stdout.write(JSON.stringify(rows));
`;
const run=cwd=>JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',worker,JSON.stringify(fixtures)],{cwd,encoding:'utf8',maxBuffer:128*1024*1024}));
const allowed={
 'transformation-mechanism-screens-v1':['context','force','relative'],
 'transformation-threat-context-v1':['context','force','relative'],
 'transformation-rescue-context-v1':['context','threatReview']
};
function stripAdditions(x){
 if(Array.isArray(x))return x.map(stripAdditions);
 if(!x||typeof x!=='object')return x;
 const skip=allowed[x.version]??[];
 return Object.fromEntries(Object.entries(x).filter(([k])=>!skip.includes(k)).map(([k,v])=>[k,stripAdditions(v)]));
}
const temp=mkdtempSync(join(tmpdir(),'saju-h7-parity-')),checkout=join(temp,'baseline');
let added=false;
try{
 git('worktree','add','--detach',checkout,baseline);added=true;
 const before=run(checkout),after=run(root);
 assert.equal(after.length,before.length);
 for(let i=0;i<before.length;i++){
  assert.deepEqual(stripAdditions(after[i]),before[i], 'parity mismatch: '+JSON.stringify({pillars:before[i].pillars,missingHour:before[i].missingHour}));
  const rescue=after[i].result.special.residual.base,threat=rescue.base,screen=threat.base;
  assert.deepEqual(rescue.context,screen.context);
  assert.deepEqual(threat.context,screen.context);
  assert.deepEqual(rescue.threatReview,threat.reviews);
  assert.deepEqual(threat.force,screen.force);
  assert.deepEqual(threat.relative,screen.relative);
 }
 console.log(JSON.stringify({status:'PASS',baseline,current:git('rev-parse','HEAD'),cases:after.length,scope:'full legacy result except explicitly additive observation fields'},null,2));
}finally{
 if(added)git('worktree','remove','--force',checkout);
 rmSync(temp,{recursive:true,force:true});
}
