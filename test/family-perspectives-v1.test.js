import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from '../src/features/service/comprehensive-chart-v1.js';
const birth={y:2000,m:6,d:15,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const target={y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'};
const base={birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'여',kinshipConvention:'classical-female-chart'};
test('family evidence uses native occurrences and explicit source policy',()=>{
 const result=analyzeComprehensiveChart({...base,targets:[target]});
 const f=result.modules.familyPerspectives;
 assert.equal(f.status,'diagnostic');
 assert.equal(f.actualFamily,null);
 assert.equal(f.palaces.length,4);
 assert.ok(f.sources.length>0);
 const actors=new Set(f.actors.map(a=>a.id)),edges=new Set(f.edges.map(a=>a.id)),views=new Set(f.bodyViews.map(a=>a.actorId));
 for(const source of f.sources){
  assert.ok(source.parentRelation);
  for(const row of source.primary)for(const id of row.actorIds){assert.ok(actors.has(id));assert.ok(views.has(id));}
  for(const p of [...source.familyPairs,...source.spouseAndNatalFamily,...source.spouseFamilies.flatMap(x=>x.relations)]){
   for(const q of p.relations){assert.ok(actors.has(q.leftActorId));assert.ok(actors.has(q.rightActorId));assert.equal(q.effective,null);for(const id of q.relativeEdgeIds)assert.ok(edges.has(id));if(q.sharedPhysicalSlot)assert.deepEqual(q.relativeEdgeIds,[]);}
  }
  for(const family of source.spouseFamilies){assert.equal(family.actualFamily,null);assert.ok(views.has(family.spouseActorId));for(const role of family.roles){assert.equal(role.scope,'editorial-recursive-symbolic-extension');assert.equal(role.actualPerson,null);}}
 }
 for(const v of f.bodyViews){assert.equal(v.actualStrength,null);assert.equal(v.selectedUse,null);assert.ok(actors.has(v.actorId));assert.equal(v.roles.some(x=>x.actorId===v.actorId),false);}
 assert.equal(f.frames.length,1);
 const t=f.frames[0],arrivals=new Set(t.arrivals.map(a=>a.id)),all=new Set([...actors,...arrivals]);
 assert.equal(t.layers.length,4);
 for(const v of t.views){assert.ok(views.has(v.actorId));for(const row of v.arrivalRoles)assert.ok(arrivals.has(row.actorId));for(const p of v.recoveryCandidates)for(const q of p.paths){assert.ok(all.has(q.helperActorId)&&all.has(q.threatActorId));assert.ok(q.requiredTransitLayers.length);assert.equal(q.actualRecovery,null);}}
 assert.equal(t.actualImpact,null);
});
test('missing hour and provisional birth do not create family facts',()=>{
 const {hh,mm,...dayOnly}=birth;
 const partial=analyzeComprehensiveChart({...base,birth:dayOnly}).modules.familyPerspectives;
 assert.equal(partial.status,'partial');assert.equal(partial.palaces.find(p=>p.position==='hour').available,false);
 assert.ok(partial.actors.every(a=>a.position!=='hour'));
 const restricted=analyzeComprehensiveChart({...base,birthBasis:'provisional-chart'}).modules.familyPerspectives;
 assert.equal(restricted.status,'restricted');assert.deepEqual(restricted.bodyViews,[]);assert.deepEqual(restricted.frames,[]);
});
test('body-use transition is an explicit additive option',()=>{
 const {kinshipConvention,...legacy}=base;
 const ordinary=analyzeComprehensiveChart(legacy);
 assert.equal(ordinary.modules.familyPerspectives,undefined);
 assert.equal(ordinary.modules.bodyUseTransition,undefined);
 const result=analyzeComprehensiveChart({...legacy,includeBodyUseTransition:true});
 assert.ok(result.modules.bodyUseTransition.natal.views.length);
 assert.equal(result.modules.bodyUseTransition.actualOutcome,null);
});
