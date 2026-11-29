import {spawnSync} from 'node:child_process';
import {openSync,closeSync} from 'node:fs';

// Keep large child logs on disk, not in spawnSync's captured buffers.
// Exit codes, signals, timeouts and file errors remain failing receipts.
export function runValidationJob(args,{cwd,stdoutPath,stderrPath,timeout=600000,executable=process.execPath}){
 const fds=[];
 let result;
 try{
  for(const path of [stdoutPath,stderrPath])fds.push(openSync(path,'w'));
  const r=spawnSync(executable,args,{cwd,windowsHide:true,timeout,stdio:['ignore',...fds]});
  result={status:r.status,signal:r.signal,error:r.error??null};
 }catch(error){result={status:null,signal:null,error};}
 finally{
  for(const fd of fds){
   try{closeSync(fd);}catch(error){if(!result.error)result.error=error;}
  }
 }
 return result;
}
