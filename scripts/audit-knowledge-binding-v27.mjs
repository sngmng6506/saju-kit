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
