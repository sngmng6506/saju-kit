import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeUsefulMethodSynthesis,USEFUL_METHOD_SYNTHESIS_VERSION} from 'saju-kit/service';
import {summarizeUsefulActor} from '../../src/features/service/useful-method-synthesis-v1.js';
test('mixed roles and conditional climate are not voted into a positive priority',()=>{
 const base={complete:true,balance:false,climate:[],pattern:[],damage:[],contacts:[]};
 assert.equal(summarizeUsefulActor({...base,climate:[{kind:'conditional-alternative',screenMet:true}]}).state,'purpose-context-review');
 assert.equal(summarizeUsefulActor({...base,pattern:[{grounded:true}],climate:[{kind:'baseline-group',screenMet:true}]}).state,'pattern-and-baseline-climate-evidence');
 assert.equal(summarizeUsefulActor({...base,pattern:[{grounded:true}],damage:[{}]}).state,'mixed-role-review');
 assert.equal(summarizeUsefulActor({...base,complete:false,pattern:[{grounded:true}],damage:[{}]}).state,'scope-incomplete');
});
test('36 charts: preserve five method scopes, exact actor roles, conditional source groups and conflicts',()=>{
 let actors=0,pattern=0,climate=0,mixed=0,mediation=0,remedy=0,dual=0;
 for(let i=0;i<36;i++){
 const r=analyzeUsefulMethodSynthesis({birth:{y:1990+i%10,m:1+i%12,d:15+i%10,hh:i%5===0?null:i%23,mm:i%5===0?null:0},birthBasis:'verified-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun','wolun','ilun'],policy:USEFUL_METHOD_SYNTHESIS_VERSION});
 const cmp=r.comparison,it=cmp.interaction,sy=it.synthesis,base=sy.base;
 const matrix=base.judgment.priorities.strengthUseful.authority.fiveMethodReview;
 for(const [j,s] of r.frames[0].scenarios.entries()){
 const old=base.judgment.frames[0].scenarios[j],capacity=base.hidden.transit.access.capacity.frames[0].scenarios[j];
 assert.deepEqual(s.candidates.map(c=>c.candidateId),cmp.frames[0].scenarios[j].candidates.map(c=>c.candidateId));
 for(const c of s.candidates){
 const routes=sy.frames[0].scenarios[j].candidates.find(x=>x.candidateId===c.candidateId)?.routes??[];
 const fps=it.frames[0].scenarios[j].candidates.find(x=>x.candidateId===c.candidateId)?.footprints??[];
 for(const b of c.branches){
 const source=old.balance.find(x=>x.assumedDirection===b.assumedDirection);
 assert.deepEqual(b.actors.map(a=>a.actorId),capacity.profiles.filter(p=>p.actorId!=='visible:day').map(p=>p.actorId));
 for(const a of b.actors){
 assert.equal(a.balanceMembership,source?source.candidateElements.includes(a.element):null);
 for(const p of a.pattern){const route=routes.find(x=>x.id===p.routeId);assert.equal(route.roles[p.role],a.actorId);assert.equal(route.grounded,p.grounded);pattern++;}
 for(const m of a.climate){const src=old.climate.find(x=>x.sourceId===m.sourceId),g=m.groupIndex===null?src.ungrouped:src.groups[m.groupIndex];assert.ok(g.members.some(x=>x.stem===a.stem&&x.options.some(x=>x.actorId===a.actorId&&x.screenMet===m.screenMet)));assert.equal(m.conditionResolved,false);climate++;}
 for(const d of a.damage){assert.ok(fps.some(f=>f.kind==='damage'&&f.routeId===d.routeId&&f.edges.some(e=>e.id===d.edgeId&&e.fromActorId===a.actorId)));}
 for(const d of a.climateContacts){assert.ok(a.climate.length&&fps.some(f=>f.routeId===d.routeId&&f.edges.some(e=>e.id===d.edgeId)));}
 assert.equal(a.actualPriority,null);if(a.state==='mixed-role-review')mixed++;if(a.state==='pattern-and-baseline-climate-evidence')dual++;actors++;
 }
 for(const e of b.elementContexts){const row=matrix.elements.find(x=>x.element===e.element);assert.deepEqual(e.mediationPaths,row.mediationPaths);assert.deepEqual(e.remedyPaths,row.remedyPaths);mediation+=e.mediationPaths.length;remedy+=e.remedyPaths.length;assert.equal(e.actualPriority,null);}
 }
 assert.equal(c.actualUsefulElement,null);
 }
 }
 }
 assert.ok(actors>0&&pattern>0&&climate>0);
 console.log('V54_USEFUL_METHOD_SYNTHESIS '+JSON.stringify({actors,pattern,climate,mixed,mediation,remedy,dual}));
});
test('provisional chart retains restricted scope',()=>{
 const r=analyzeUsefulMethodSynthesis({birth:{y:1990,m:3,d:15,hh:12,mm:0},birthBasis:'provisional-chart',targets:[{y:2026,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}],transitLayers:['seun'],policy:USEFUL_METHOD_SYNTHESIS_VERSION});
 assert.equal(r.status,'restricted');assert.deepEqual(r.frames[0].scenarios,[]);
});
