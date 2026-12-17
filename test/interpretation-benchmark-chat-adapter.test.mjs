import test from 'node:test';
import assert from 'node:assert/strict';
import {readConfig,requestChatCompletion as run} from '../scripts/interpretation-benchmark-chat-adapter.mjs';
const env={SAJU_LLM_ENDPOINT:'https://example.invalid/chat/completions',SAJU_LLM_API_KEY:'fixture-secret',SAJU_LLM_MAX_TOKENS:'1200'};
const config=readConfig(env),job={prompt:'same prompt',payload:{chart:'fixture'},model:'fixture-model',settingsId:config.settingsId};
const res=(status,data)=>({ok:status>=200&&status<300,status,json:async()=>data});
test('explicit safe endpoint, stable settings fingerprint, no secret in ID',()=>{
 assert.equal(config.settingsId,readConfig({...env,SAJU_LLM_API_KEY:'different'}).settingsId);
 assert.notEqual(config.settingsId,readConfig({...env,SAJU_LLM_MAX_TOKENS:'1201'}).settingsId);
 for(const endpoint of ['http://remote.invalid','https://user:pass@example.invalid/chat','https://example.invalid/?key=x','file:///tmp/a'])assert.throws(()=>readConfig({...env,SAJU_LLM_ENDPOINT:endpoint}));
 assert.doesNotThrow(()=>readConfig({...env,SAJU_LLM_ENDPOINT:'http://127.0.0.1:1234/v1/chat/completions'}));
 assert.throws(()=>readConfig({...env,SAJU_LLM_TIMEOUT_MS:'300001'}));
});
test('exact payload, no retries or redirects, reported token counts only',async()=>{
 let calls=0;
 const r=await run(job,config,async(url,opts)=>{calls++;assert.equal(url,env.SAJU_LLM_ENDPOINT);assert.equal(opts.redirect,'error');assert.equal(opts.headers.Authorization,'Bearer fixture-secret');assert.deepEqual(JSON.parse(opts.body),{model:'fixture-model',messages:[{role:'user',content:'same prompt\n\n{"chart":"fixture"}'}],max_tokens:1200,temperature:0});return res(200,{choices:[{finish_reason:'stop',message:{content:'fixture response'}}],usage:{prompt_tokens:44,completion_tokens:8}});});
 assert.equal(calls,1);assert.deepEqual(r,{text:'fixture response',inputTokens:44,outputTokens:8});
 const mismatch=await run({...job,settingsId:'wrong'},config,()=>assert.fail('no network on mismatch'));
 assert.deepEqual(mismatch,{status:'failed',reason:'adapter-settings-mismatch'});
});
test('context errors, truncation and refusal are failed, not silently partial successes',async()=>{
 for(const [status,data,reason] of [[400,{error:{code:'context_length_exceeded',message:'do not log secret'}},'context-limit'],[429,{},'provider-rate-limit'],[413,{},'provider-payload-too-large'],[401,{},'provider-auth'],[200,{choices:[{finish_reason:'length',message:{content:'partial'}}]},'truncated-output'],[200,{choices:[{finish_reason:'content_filter'}]},'provider-refused'],[200,{choices:[]},'invalid-provider-response']]){
  assert.deepEqual(await run(job,config,async()=>res(status,data)),{status:'failed',reason});
 }
 assert.deepEqual(await run(job,config,async()=>{throw new Error('private url/key');}),{status:'failed',reason:'provider-network-error'});
});
test('alternative token parameter and optional temperature omission',async()=>{
 const c=readConfig({...env,SAJU_LLM_TOKEN_PARAM:'max_completion_tokens',SAJU_LLM_TEMPERATURE:'omit'});
 const r=await run({...job,settingsId:c.settingsId},c,async(_,o)=>{const b=JSON.parse(o.body);assert.equal(b.max_completion_tokens,1200);assert.equal(b.temperature,undefined);assert.equal(b.max_tokens,undefined);return res(200,{choices:[{finish_reason:'stop',message:{content:'ok'}}]});});
 assert.deepEqual(r,{text:'ok'});
});
test('stored exploratory pilot replays its self-review without becoming a paired result',async()=>{
 const {readFileSync}=await import('node:fs');
 const {prepare,cases,score}=await import('../scripts/lib/interpretation-benchmark-v1.mjs');
 const a=JSON.parse(readFileSync(new URL('../research/interpretation-benchmark/v19-self-review-pilot.json',import.meta.url),'utf8'));
 const d=prepare({caseRows:[cases().find(x=>x.id===a.caseId)]});
 const r=score(d.manifest,d.references,[a.response],[a.annotation]);
 assert.deepEqual(r.perRun.find(x=>x.runId===a.response.runId).metrics,a.metrics);
 assert.equal(r.matchedCaseIds.length,0);
 assert.ok(Object.values(r.byArm).every(x=>x.pairedMetrics.supportedRate===null));
 assert.equal(a.status,'exploratory-single-arm-self-review-not-independent');
});
