import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {request} from 'node:http';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {createApp} from './server.mjs';
import {calculate,selectResult} from './engine.mjs';
const input={birth:{y:2000,m:1,d:1,hh:23,mm:0},birthBasis:'verified-chart',gender:'남',age:28,targets:[{y:2027,m:6,d:15,hh:12,mm:0}],cycleTarget:{y:2027,m:6,d:15,hh:12,mm:0}};
test('actual comprehensive engine, raw HTTP and MCP pointer parity',async()=>{
 const result=calculate(input);
 assert.equal(result.completeHour,true);
 assert.equal(result.modules.unified.chart.pillars.hour.text,'계해');
 assert.equal(result.modules.unified.temporal.frames.length,1);
 assert.equal(result.modules.cycles.completeHour,true);
 const pointer='/modules/unified/chart/pillars';
 assert.deepEqual(selectResult(result,{pointer}).value,result.modules.unified.chart.pillars);
 const server=createApp();server.listen(0,'127.0.0.1');await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port;
 const client=new Client({name:'local-smoke',version:'1.0.0'});
 try{
  const raw=await fetch(url+'/api/comprehensive',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});
  assert.equal(raw.status,200);assert.deepEqual(await raw.json(),result);
  await client.connect(new StreamableHTTPClientTransport(new URL(url+'/mcp')));
  const list=await client.listTools();assert.equal(list.tools[0].name,'analyze_comprehensive_chart');
  const call=await client.callTool({name:'analyze_comprehensive_chart',arguments:{...input,pointer}});
  assert.equal(call.isError,undefined);
  const value=JSON.parse(call.content[0].text);
  assert.deepEqual(value.value,result.modules.unified.chart.pillars);
  const bad=await fetch(url+'/api/comprehensive',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...input,birth:{...input.birth,mm:30}})});
  assert.equal(bad.status,400);assert.equal((await bad.json()).error.code,'day-boundary');
 }finally{await client.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});

test('MCP and HTTP retain bounded, private request validation',async()=>{
 const {targets,cycleTarget,...base}=input;
 const args={...base,preciseTemporalTargets:targets};
 const expected=calculate(args),pointer='/modules/preciseTemporal/frames/0/daeun/transition';
 const server=createApp();server.listen(0,'127.0.0.1');await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port;
 const client=new Client({name:'local-validation-smoke',version:'1.0.0'});
 const post=(body,headers={})=>fetch(url+'/api/comprehensive',{method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(body)});
 try{
  await client.connect(new StreamableHTTPClientTransport(new URL(url+'/mcp')));
  const actual=await client.callTool({name:'analyze_comprehensive_chart',arguments:{...args,pointer}});
  assert.equal(actual.isError,undefined);
  assert.deepEqual(JSON.parse(actual.content[0].text).value,selectResult(expected,{pointer}).value);
  const malformed=await client.callTool({name:'analyze_comprehensive_chart',arguments:{...args,pointer:'/~2'}});
  assert.equal(malformed.isError,true);
  assert.equal(JSON.parse(malformed.content[0].text).code,'request-error');
  const tooMany=await post({...base,targets:[...targets,...targets,...targets,...targets,...targets]});
  assert.equal(tooMany.status,400);
  const mixed=await post({...args,targets});
  assert.equal(mixed.status,400);
  assert.equal((await mixed.json()).error.code,'comprehensive-chart-input');
  const privateInput=await post({...args,birth:{...args.birth,privateName:'synthetic-private-sentinel'}});
  assert.equal(privateInput.status,400);
  assert.equal(privateInput.headers.get('cache-control'),'no-store');
  assert.ok(!(await privateInput.text()).includes('synthetic-private-sentinel'));
  for(const origin of ['https://example.invalid','']){
   const browser=await post(args,{origin});
   assert.equal(browser.status,403);
  }
  const oversized=await post({value:'x'.repeat(16384)});
  assert.equal(oversized.status,400);
 }finally{await client.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});

test('declared oversized incomplete bodies are rejected before admission',async()=>{
 const server=createApp();server.listen(0,'127.0.0.1');await once(server,'listening');
 const requests=[];
 try{
  // Send only one byte of each oversized body, never the promised remainder.
  // Previously four such requests would consume all active slots until timeout.
  const status=await Promise.all(Array.from({length:4},()=>new Promise((resolve,reject)=>{
   const req=request({host:'127.0.0.1',port:server.address().port,path:'/api/comprehensive',
    method:'POST',headers:{'content-type':'application/json','content-length':16385}},
    res=>{res.resume();resolve(res.statusCode);});
   requests.push(req);req.on('error',reject);
   req.setTimeout(3000,()=>{req.destroy();reject(Error('oversized request not rejected before body timeout'));});
   req.write('{');
  })));
  assert.deepEqual(status,[400,400,400,400]);
  const raw=await fetch('http://127.0.0.1:'+server.address().port+'/api/comprehensive',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});
  assert.equal(raw.status,200);
  assert.equal((await raw.json()).completeHour,true);
 }finally{for(const req of requests)req.destroy();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});
