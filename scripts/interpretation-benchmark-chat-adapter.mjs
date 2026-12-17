// Explicit opt-in adapter for endpoints implementing the chat-completions JSON protocol.
// No default endpoint, no hardcoded credentials, no retry or silent payload truncation.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const fail=reason=>({status:'failed',reason});
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const CONTEXT_CODES=new Set(['context_length_exceeded','max_context_length_exceeded','context_length_error']);
const loopback=new Set(['localhost','127.0.0.1','[::1]']);
export function readConfig(env=process.env){
 const endpoint=new URL(env.SAJU_LLM_ENDPOINT??'');
 if(endpoint.username||endpoint.password||endpoint.search||endpoint.hash||!(endpoint.protocol==='https:'||(endpoint.protocol==='http:'&&loopback.has(endpoint.hostname))))throw Error('explicit HTTPS or loopback HTTP endpoint required, no URL credentials/query');
 const maxTokens=Number(env.SAJU_LLM_MAX_TOKENS??2048),timeoutMs=Number(env.SAJU_LLM_TIMEOUT_MS??240000);
 const temperature=env.SAJU_LLM_TEMPERATURE==='omit'?null:Number(env.SAJU_LLM_TEMPERATURE??0);
 const tokenParam=env.SAJU_LLM_TOKEN_PARAM??'max_tokens';
 if(!Number.isInteger(maxTokens)||maxTokens<1||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>280000||(temperature!==null&&(!Number.isFinite(temperature)||temperature<0||temperature>2))||!['max_tokens','max_completion_tokens'].includes(tokenParam))throw Error('invalid adapter settings');
 const config={endpoint:endpoint.href,maxTokens,timeoutMs,temperature,tokenParam,apiKey:env.SAJU_LLM_API_KEY??''};
 return {...config,settingsId:'chat-v1-'+sha([config.endpoint,maxTokens,timeoutMs,temperature,tokenParam]).slice(0,20)};
}
export async function requestChatCompletion(job,config,fetchImpl=fetch){
 if(!job||typeof job.prompt!=='string'||!job.prompt||typeof job.model!=='string'||!job.model||job.settingsId!==config.settingsId||!job.payload||typeof job.payload!=='object')return fail('adapter-settings-mismatch');
 // The same user message shape and full serialized payload are sent for every arm.
 const body={model:job.model,messages:[{role:'user',content:job.prompt+'\n\n'+JSON.stringify(job.payload)}],[config.tokenParam]:config.maxTokens,...(config.temperature===null?{}:{temperature:config.temperature})};
 const headers={'Content-Type':'application/json',...(config.apiKey?{Authorization:'Bearer '+config.apiKey}:{})};
 let r;
 try{
  r=await fetchImpl(config.endpoint,{method:'POST',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(config.timeoutMs)});
 }catch(e){return fail(e?.name==='TimeoutError'||e?.name==='AbortError'?'provider-timeout':'provider-network-error');}
 let data;
 try{data=await r.json();}catch{data=null;}
 if(!r.ok){
  const code=data?.error?.code??data?.error?.type;
  if(CONTEXT_CODES.has(code))return fail('context-limit');
  if(r.status===413)return fail('provider-payload-too-large');
  if(r.status===401||r.status===403)return fail('provider-auth');
  if(r.status===429)return fail('provider-rate-limit');
  return fail('provider-http-error');
 }
 const c=data?.choices?.[0];
 if(c?.finish_reason==='length')return fail('truncated-output');
 if(c?.finish_reason==='content_filter'||c?.message?.refusal)return fail('provider-refused');
 if(c?.finish_reason!=='stop'||typeof c?.message?.content!=='string'||!c.message.content.trim())return fail('invalid-provider-response');
 const result={text:c.message.content};
 const usage=data.usage;
 if(Number.isInteger(usage?.prompt_tokens)&&usage.prompt_tokens>=0)result.inputTokens=usage.prompt_tokens;
 if(Number.isInteger(usage?.completion_tokens)&&usage.completion_tokens>=0)result.outputTokens=usage.completion_tokens;
 return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const config=readConfig();
  if(process.argv[2]==='--settings-id')console.log(config.settingsId);
  else console.log(JSON.stringify(await requestChatCompletion(JSON.parse(readFileSync(0,'utf8')),config)));
 }catch{console.log(JSON.stringify(fail('adapter-settings-mismatch')));process.exitCode=process.argv[2]==='--settings-id'?1:0;}
}
