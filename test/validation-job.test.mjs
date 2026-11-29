import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,statSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {runValidationJob} from '../scripts/lib/validation-job.mjs';

test('validation job stores large stdout and stderr without capture buffers',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'saju-validation-'));
 try{
  const stdoutPath=join(cwd,'stdout'),stderrPath=join(cwd,'stderr');
  const bytes=2*1024*1024;
  const r=runValidationJob(['-e',`const fs=require('node:fs'); for(const fd of [1,2]){const b=Buffer.alloc(${bytes},fd===1?65:66);let offset=0;while(offset<b.length)offset+=fs.writeSync(fd,b,offset,b.length-offset);}`],{cwd,stdoutPath,stderrPath});
  assert.equal(r.status,0);assert.equal(r.signal,null);assert.equal(r.error,null);
  for(const [path,byte] of [[stdoutPath,65],[stderrPath,66]]){
   assert.equal(statSync(path).size,bytes);
   assert.ok(readFileSync(path).equals(Buffer.alloc(bytes,byte)));
  }
  const failed=runValidationJob(['-e',"process.stderr.write('failed');process.exitCode=7"],{cwd,stdoutPath,stderrPath});
  assert.equal(failed.status,7);assert.equal(failed.error,null);
  assert.equal(statSync(stdoutPath).size,0);assert.equal(readFileSync(stderrPath,'utf8'),'failed');
  const missing=runValidationJob([],{cwd,stdoutPath,stderrPath,executable:join(cwd,'missing-executable')});
  assert.equal(missing.status,null);assert.ok(missing.error);
  const fileError=runValidationJob([],{cwd,stdoutPath,stderrPath:join(cwd,'missing-dir','stderr')});
  assert.equal(fileError.status,null);assert.ok(fileError.error);
  const timed=runValidationJob(['-e','setInterval(()=>{},1000)'],{cwd,stdoutPath,stderrPath,timeout:100});
  assert.equal(timed.status,null);assert.ok(timed.error);
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
