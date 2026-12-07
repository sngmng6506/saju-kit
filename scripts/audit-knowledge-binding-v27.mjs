import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getKnowledgeGraph,bindChartKnowledge} from 'saju-kit/knowledge';
import {analyzeInterpretationSynthesisService as analyze,INTERPRETATION_SYNTHESIS_SERVICE_VERSION as policy} from 'saju-kit/service';
// Deterministic synthetic calendar panel, not a population sample or user records.
const graph=getKnowledgeGraph(), bytes=x=>Buffer.byteLength(JSON.stringify(x),'utf8');
const counts={},unmapped={},routes={},families={},durations=[],sizes=[];
let total=0,mapped=0,restricted=0,checks=0;
const median=a=>{const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)]??null;};
for(const y of [1980,1990,2000,2010,2020])for(let m=1;m<=12;m++)for(const hh of [0,6,12,18]){
 const packet=analyze({birth:{y,m,d:15,hh,mm:0},birthBasis:'verified-chart',policy});
 const b=bindChartKnowledge(packet);
 counts[packet.status]=(counts[packet.status]??0)+1;
 if(packet.status==='restricted'){restricted++;assert.equal(b.bindings.length+b.unmapped.length+b.nodes.length,0);continue;}
 const expected=[...packet.actors.map(a=>['ten-god',a.tenGod,'actor',a.actorId,a.stance??null]),...packet.units.map(u=>['pattern',u.family,'candidate',u.candidateId,null]),...packet.routes.map(r=>['mechanism',r.ruleId,'route',r.id,r.state??null]),...packet.objectives.map(o=>['objective',o.mechanism,'objective',o.id,o.priority??null]),...(packet.status==='special'&&packet.special?[['pattern',packet.special.family,'special-family',packet.special.family,null]]:[])];
 const rows=[...b.bindings,...b.unmapped];
 const tuple=x=>JSON.stringify(x);
 assert.deepEqual(rows.map(x=>tuple([x.kind,x.id,x.evidenceKind,x.evidenceId,x.state])).sort(),expected.map(tuple).sort());
 assert.ok(rows.every(x=>x.actualEffect===null));checks+=2;
 total+=expected.length;mapped+=b.bindings.length;
 for(const row of b.unmapped){const k=tuple([row.kind,row.id]);unmapped[k]=(unmapped[k]??0)+1;}
 for(const row of packet.routes)routes[row.state]=(routes[row.state]??0)+1;
 for(const family of new Set([...packet.units.map(u=>u.family),...(packet.special?[packet.special.family]:[])]))families[family]=(families[family]??0)+1;
 const t=performance.now();for(let i=0;i<10;i++)bindChartKnowledge(packet);durations.push((performance.now()-t)*1000/10);
 sizes.push({packet:bytes(packet),binding:bytes(b),nodes:bytes(b.nodes)});
}
const summary={panelSize:240,counts,restricted,checks,total,mapped,coverage:total?mapped/total:null,unmapped,routes,families,graphNodes:graph.nodes.length,graphEdges:graph.edges.length,graphBytes:bytes(graph),medianPacketBytes:median(sizes.map(s=>s.packet)),medianBindingBytes:median(sizes.map(s=>s.binding)),medianSelectedNodesBytes:median(sizes.map(s=>s.nodes)),medianBindingToGraphRatio:median(sizes.map(s=>s.binding/bytes(graph))),medianBindingMicroseconds:median(durations),limitations:['synthetic-calendar-panel-not-population-sample','exact-id-coverage-not-semantic-validity','UTF8-JSON-bytes-not-model-tokens','binding-is-additional-to-native-packet','timing-includes-graph-reconstruction','no-LLM-evaluation']};
console.log('V27_PANEL '+JSON.stringify(summary));
assert.equal(total,3795,'baseline evidence count drift');
assert.equal(mapped,total,'baseline catalog coverage');
assert.equal(checks,480,'baseline checks');
assert.deepEqual(unmapped,{});
assert.deepEqual(counts,{'ordinary':154,'family-unresolved':86});
assert.equal(Object.keys(families).length,8);

// Reuse the bounded calendar search from the V22 explanation panel.
let special=null;
outer:for(const m of [1,3,5,7,9,11,2,4,6,8,10,12])for(const hh of [2,14,8,20])for(const d of [15,3,24]){
 const birth={y:2000,m,d,hh,mm:0};
 const packet=analyze({birth,birthBasis:'verified-chart',policy});
 if(packet.status==='special'){special=packet;break outer;}
}
assert.ok(special,'V22 special fixture must remain reachable');
{
 const packet=special,b=bindChartKnowledge(packet);
 const expected=[...packet.actors.map(a=>['ten-god',a.tenGod,'actor',a.actorId,a.stance??null]),...packet.units.map(u=>['pattern',u.family,'candidate',u.candidateId,null]),...packet.routes.map(r=>['mechanism',r.ruleId,'route',r.id,r.state??null]),...packet.objectives.map(o=>['objective',o.mechanism,'objective',o.id,o.priority??null]),...(packet.status==='special'&&packet.special?[['pattern',packet.special.family,'special-family',packet.special.family,null]]:[])];
 const rows=[...b.bindings,...b.unmapped];
 const tuple=x=>JSON.stringify(x);
 assert.deepEqual(rows.map(x=>tuple([x.kind,x.id,x.evidenceKind,x.evidenceId,x.state])).sort(),expected.map(tuple).sort());
 assert.ok(rows.every(x=>x.actualEffect===null));

 assert.ok(packet.special?.family);
 assert.ok(b.bindings.some(x=>x.evidenceKind==='special-family'&&x.id===packet.special.family));
 assert.deepEqual(b.unmapped,[],'special catalog coverage');
 assert.ok(b.bindings.every(x=>b.nodes.some(n=>n.key===x.nodeKey)));
 console.log('V27_SPECIAL '+JSON.stringify({family:packet.special.family,total:expected.length,mapped:b.bindings.length,unmapped:b.unmapped.length}));
}
for(const input of [
 {birth:{y:2000,m:2,d:9},birthBasis:'verified-chart'},
 {birth:{y:2000,m:2,d:9,hh:12,mm:0},birthBasis:'provisional-chart'}
]){
 const packet=analyze({...input,policy}),b=bindChartKnowledge(packet);
 assert.equal(packet.status,'restricted');
 assert.equal(b.status,'restricted');
 assert.deepEqual([b.nodes,b.bindings,b.unmapped],[[],[],[]]);
}
console.log('V27_RESTRICTED '+JSON.stringify({cases:2,passed:2}));

