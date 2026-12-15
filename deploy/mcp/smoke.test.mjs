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

test('full family and body-use options, legacy schema compatibility and pointer access',async()=>{
 const input={birth:{y:2000,m:6,d:15,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'여',kinshipConvention:'classical-female-chart',referenceDetail:'full',targets:[{y:2027,m:6,d:15,hh:12,mm:0}]};
 const r=calculate(input),f=r.modules.familyPerspectives;
 assert.ok(f.rolePalaceReferences.length);
 assert.equal(f.rolePalaceReferences.find(x=>x.role==='spouse'&&x.priority==='primary').tenGod,'정관');
 assert.ok(r.modules.bodyUseTransition.natal.views.length);
 assert.ok(f.frames[0].rolePalaceTransits.length);
 assert.equal(f.actualFamily,null);
 const off=calculate({...input,includeFamilyPerspectives:false,includeBodyUseTransition:false});
 assert.equal(off.modules.familyPerspectives,undefined);
 assert.equal(off.modules.bodyUseTransition,undefined);
 const server=createApp();server.listen(0,'127.0.0.1');await once(server,'listening');
 const client=new Client({name:'family-smoke',version:'1.0.0'});
 try{
  await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:'+server.address().port+'/mcp')));
  const list=await client.listTools();
  assert.equal(list.tools[0].inputSchema.properties.includeFamilyPerspectives.type,'boolean');
  const pointer='/modules/familyPerspectives/rolePalaceReferences/4';
  const call=await client.callTool({name:'analyze_comprehensive_chart',arguments:{...input,pointer}});
  assert.equal(call.isError,undefined);
  assert.deepEqual(JSON.parse(call.content[0].text).value,f.rolePalaceReferences[4]);
 }finally{await client.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});

test('balanced context and family conditional review from old client options',()=>{
 const input={birth:{y:1983,m:11,d:26,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남',kinshipConvention:'classical-male-chart',referenceDetail:'full'};
 const r=calculate(input),c=r.modules.interpretationContext;
 assert.equal(c.domainCoverage.length,12);
 assert.equal(c.status,'partial');
 assert.equal(r.modules.familyPerspectives.conditionalReview.version,'family-conditional-review-v1-preview');
 assert.equal(selectResult(r,{pointer:'/modules/interpretationContext/domainCoverage'}).value.length,12);
 assert.equal(c.actualOutcome,null);
 assert.equal(calculate({...input,includeInterpretationContext:false}).modules.interpretationContext,undefined);
});

test('life event hypotheses on actual synthetic charts, reference closure and scope parity',()=>{
 const target={y:2027,m:6,d:15,hh:12,mm:0};
 const base={birthBasis:'verified-chart',gender:'여',kinshipConvention:'classical-female-chart',referenceDetail:'full',targets:[target]};
 const signatures=[];
 for(const birth of [{y:2000,m:6,d:15,hh:8,mm:30},{y:2001,m:1,d:15,hh:10,mm:0},{y:2002,m:9,d:12,hh:14,mm:0}]){
  const input={...base,birth};
  const r=calculate(input),e=r.modules.lifeEventHypotheses;
  assert.equal(e.version,'life-event-hypotheses-v1-preview');
  assert.equal(e.actualOutcome,null);
  assert.equal(e.selectionAuthority,false);
  assert.equal(e.frames.length,1);
  const f=e.frames[0];
  for(const c of f.candidates){assert.equal(c.actualOutcome,null);assert.equal(c.direction,null);assert.ok(c.examples.includes('실제 변화 없음'));for(const p of c.evidencePointers)assert.ok(selectResult(r,{pointer:p}).bytes>0);}
  const multi=calculate({...input,targets:[target,{y:2028,m:6,d:15,hh:12,mm:0}]});
  assert.deepEqual(f.candidates.map(c=>c.id),multi.modules.lifeEventHypotheses.frames[0].candidates.map(c=>c.id));
  signatures.push(f.candidates.map(c=>c.id).sort().join('|'));
 }
 assert.ok(new Set(signatures).size>1,'synthetic charts must not all produce identical candidate signatures');
 const off=calculate({...base,birth:{y:2000,m:6,d:15,hh:8,mm:30},includeLifeEventHypotheses:false});
 assert.equal(off.modules.lifeEventHypotheses,undefined);
});
