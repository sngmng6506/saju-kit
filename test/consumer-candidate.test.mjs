import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {installPreparedMovement} from '../scripts/lib/consumer-candidate.mjs';
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const put=(root,path,value)=>{const target=join(root,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value));};
function fixture(t){
 const temp=mkdtempSync(join(tmpdir(),'consumer-candidate-'));t.after(()=>rmSync(temp,{recursive:true,force:true}));
 const work=join(temp,'work'),prepared=join(temp,'prepared'),baseline='a'.repeat(40),candidate='b'.repeat(40);
 const old={repository:'owner/kit',source:'src',commit:baseline,vendor:'site/saju/lib/kit-aaaaaaa',files:{}};
 const sources={'core/calendar.js':Buffer.from('export const a=1;'),'features/movement-v6/index.js':Buffer.from('export const b=2;')};
 const pin={...old,commit:candidate,vendor:'site/saju/lib/kit-bbbbbbb',selection:'static-closure-v1',files:Object.fromEntries(Object.entries(sources).map(([k,b])=>[k,hash(b)]))};
 const report={baseline,candidate,equal:true,errors:0,cases:630,baselineRows:44000,changes:{saju:0,daeun:0,timeline:0,overview:0},disposition:'parity-pass-review-required',files:pin.files};
 put(work,'scripts/saju-kit-pin.json',old);put(work,old.vendor+'/index.js','old');put(work,'site/saju/kit-adapter.js','old adapter');
 put(prepared,'scripts/saju-kit-pin.json',pin);put(prepared,'saju-update-report.json',report);put(prepared,'site/saju/kit-adapter.js','new adapter');
 for(const [p,b] of Object.entries(sources))put(prepared,pin.vendor+'/'+p,b);
 const args={work,prepared,candidate,sourceBytes:(sha,p)=>{assert.equal(sha,candidate);return sources[p.slice(4)];}};
 return {work,prepared,pin,old,report,args,sources};
}
test('installs only consumer-prepared closure and full pin identity after exact receipt',t=>{
 const f=fixture(t),r=installPreparedMovement(f.args);
 assert.equal(r.cases,630);assert.equal(r.files,2);
 assert.deepEqual(JSON.parse(readFileSync(join(f.work,'scripts/saju-kit-pin.json'),'utf8')),f.pin);
 assert.equal(readFileSync(join(f.work,'site/saju/kit-adapter.js'),'utf8'),'new adapter');
 assert.equal(existsSync(join(f.work,f.old.vendor)),false);
 for(const [p,b] of Object.entries(f.sources))assert.deepEqual(readFileSync(join(f.work,f.pin.vendor,p)),b);
});
test('rejects mismatched receipt, changed result, extra files and bytes before changing worktree',async t=>{
 for(const [name,mutate] of [
  ['wrong baseline',f=>put(f.prepared,'saju-update-report.json',{...f.report,baseline:'c'.repeat(40)})],
  ['changed result',f=>put(f.prepared,'saju-update-report.json',{...f.report,changes:{...f.report.changes,timeline:1}})],
  ['incomplete coverage',f=>put(f.prepared,'saju-update-report.json',{...f.report,cases:6})],
  ['extra file',f=>put(f.prepared,'extra.js','bad')],
  ['wrong bytes',f=>put(f.prepared,f.pin.vendor+'/core/calendar.js','changed')],
  ['foreign source',f=>{f.args.sourceBytes=()=>Buffer.from('foreign');}]
 ])await t.test(name,t=>{
  const f=fixture(t);mutate(f);assert.throws(()=>installPreparedMovement(f.args),/Prepared movement candidate/);
  assert.equal(existsSync(join(f.work,f.old.vendor)),true);
  assert.equal(existsSync(join(f.work,f.pin.vendor)),false);
  assert.equal(readFileSync(join(f.work,'site/saju/kit-adapter.js'),'utf8'),'old adapter');
 });
});
