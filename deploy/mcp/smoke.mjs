import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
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
