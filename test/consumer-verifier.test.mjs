import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const verifier=fileURLToPath(new URL('../scripts/verify-consumers.mjs',import.meta.url));
function fixture(t,{corrupt=false,migrate=false}={}){
 const tmp=mkdtempSync(join(tmpdir(),'kit-verifier-test-'));
 t.after(()=>rmSync(tmp,{recursive:true,force:true}));
 const kit=join(tmp,'kit'),rent=join(tmp,'rent');
 const put=(root,path,data)=>{const p=join(root,path);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,data);};
 const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const init=cwd=>{mkdirSync(cwd);git(cwd,'init');git(cwd,'config','user.name','Fixture');git(cwd,'config','user.email','fixture@example.invalid');git(cwd,'config','core.autocrlf','false');git(cwd,'config','commit.gpgsign','false');};
 const commit=cwd=>{git(cwd,'add','.');git(cwd,'commit','-m','fixture');return git(cwd,'rev-parse','HEAD');};
 init(kit);put(kit,'src/core.js','export const value = 1;\n');
 mkdirSync(join(kit,'scripts'));copyFileSync(verifier,join(kit,'scripts/verify-consumers.mjs'));
 const pin=commit(kit);
 const blob=git(kit,'rev-parse',pin+':src/core.js');
 let candidate=pin;
 if(migrate){put(kit,'src/core.js','export const value = 2;\n');candidate=commit(kit);}
 init(rent);
 const vendor='site/saju/lib/kit-'+pin.slice(0,7);
 put(rent,'scripts/saju-kit-pin.json',JSON.stringify({commit:pin,source:'src',vendor,files:{'core.js':blob}}));
 put(rent,vendor+'/core.js',corrupt?'wrong bytes\n':'export const value = 1;\n');
 put(rent,'site/saju/kit-adapter.js','export const pin = "'+pin+'";\nexport const path = "'+vendor+'";\n');
 put(rent,'scripts/sync-saju-kit.mjs',`import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const p=JSON.parse(readFileSync('scripts/saju-kit-pin.json','utf8'));
const a=readFileSync('site/saju/kit-adapter.js','utf8');
assert.ok(a.includes(p.commit)&&a.includes(p.vendor));
`);
 put(rent,'tests/smoke.test.mjs',"import test from 'node:test'; test('fixture',()=>{});\n");
 const consumerSha=commit(rent);
 const result=spawnSync(process.execPath,[join(kit,'scripts/verify-consumers.mjs'),'rent',rent,candidate],{encoding:'utf8',timeout:30000});
 assert.equal(git(rent,'rev-parse','HEAD'),consumerSha);
 assert.equal(git(rent,'status','--porcelain'),'');
 assert.equal(git(rent,'worktree','list','--porcelain').split('\n').filter(x=>x.startsWith('worktree ')).length,1);
 const receipts=result.stdout.split(/\r?\n/).flatMap(line=>{try{const x=JSON.parse(line);return x.status==='PASS'?[x]:[];}catch{return [];}});
 return {result,receipts,candidate,consumerSha};
}
test('identical pin checks candidate bytes and emits compatible receipt',t=>{
 const {result,receipts,candidate,consumerSha}=fixture(t);
 assert.equal(result.status,0,result.stderr);
 assert.deepEqual(receipts,[{mode:'rent',consumerSha,candidate,status:'PASS',scope:'baseline and candidate native tests and vendor integrity',verificationMode:'already-pinned'}]);
});
test('identical pin with mismatched bytes fails without PASS receipt',t=>{
 const {result,receipts}=fixture(t,{corrupt:true});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/Pinned source differs from candidate/);
 assert.deepEqual(receipts,[]);
});
test('migration updates full SHA as well as vendor token',t=>{
 const {result,receipts,candidate}=fixture(t,{migrate:true});
 assert.equal(result.status,0,result.stderr);
 assert.equal(receipts.length,1);
 assert.equal(receipts[0].candidate,candidate);
});
