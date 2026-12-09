import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzePatternRouteSynthesis,PATTERN_ROUTE_SYNTHESIS_VERSION} from 'saju-kit/service';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),sig=(rule,roles)=>key([rule,Object.entries(roles).sort(([a],[b])=>a.localeCompare(b))]);
test('36 charts: deduplicate assignments, preserve all provenance and exact threat coverage',()=>{
 let sources=0,routes=0,merged=0,grounded=0,threats=0,covered=0;
 for(let i=0;i<36;i++){
 const r=analyzePatternRouteSynthesis({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:PATTERN_ROUTE_SYNTHESIS_VERSION});
 const cap=r.base.hidden.transit.access.capacity;
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const p=r.base.hidden.frames[0].scenarios[j],a=cap.frames[0].scenarios[j];
 for(const c of s.candidates){
 const o=a.candidates.find(x=>x.candidateId===c.candidateId),h=p.candidates.find(x=>x.candidateId===c.candidateId),raw=cap.v2.review.pattern.frames[0].candidates.find(x=>x.candidateId===c.candidateId);
 const map=new Map(c.routes.map(g=>[g.id,g]));
 assert.equal(map.size,c.routes.length);
 const all=c.routes.flatMap(g=>g.sources);
 assert.equal(all.length,o.witnesses.length+h.witnesses.flatMap(w=>w.alternatives).length);
 for(const w of o.witnesses){const z=raw.rules.find(x=>x.ruleId===w.ruleId).witnesses.find(x=>x.id===w.witnessId);assert.ok(map.get(sig(w.ruleId,z.roles)).sources.some(x=>x.type==='original'&&wk(x)===wk(w)));}
 for(const w of h.witnesses)for(const a of w.alternatives)assert.ok(map.get(sig(w.ruleId,a.roles)).sources.some(x=>x.type==='projection'&&wk(x)===wk(w)&&x.alternativeId===a.id));
 for(const g of c.routes){
 assert.equal(g.grounded,g.sources.some(x=>x.grounded));assert.equal(g.actualEffect,null);
 if(g.kind==='rescue'){assert.equal(g.threatRouteIds.length,1);const t=map.get(g.threatRouteIds[0]);assert.equal(t.kind,'damage');assert.ok(Object.entries(t.roles).every(([k,v])=>g.roles[k]===v));}
 if(g.sources.length>1)merged++;if(g.grounded)grounded++;
 }
 for(const t of c.threats){assert.deepEqual(t.rescueRouteIds,c.routes.filter(g=>g.kind==='rescue'&&g.threatRouteIds.includes(t.threatRouteId)).map(g=>g.id));assert.deepEqual(t.groundedRescueRouteIds,t.rescueRouteIds.filter(id=>map.get(id).grounded));assert.equal(t.actualResolution,null);if(t.threatGrounded&&t.groundedRescueRouteIds.length)covered++;threats++;}
 if(!s.completeScope)assert.equal(c.state,'scope-incomplete');
 assert.equal(c.actualFormation,null);sources+=all.length;routes+=c.routes.length;
 }
 }
 }
 assert.ok(sources>routes&&merged>0&&grounded>0&&threats>0);
 console.log('V54_ROUTE_SYNTHESIS '+key({sources,routes,merged,grounded,threats,covered}));
});
test('provisional chart has no synthesis scenarios',()=>{
 const r=analyzePatternRouteSynthesis({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:PATTERN_ROUTE_SYNTHESIS_VERSION});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
