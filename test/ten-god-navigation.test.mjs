import test from 'node:test';
import assert from 'node:assert/strict';
import {getTenGodMechanismNavigation as get,TEN_GOD_NAVIGATION_VERSION} from 'saju-kit/knowledge';
import {listMechanismRules} from '../src/features/interpretation/mechanism-knowledge-v1.js';
import {getDetailConcept} from 'saju-kit/service';
const gods=['비견','겁재','식신','상관','정재','편재','정관','편관','정인','편인'];
test('all ten gods and catalog references are covered',()=>{
 const seen=new Set();
 for(const god of gods){
  const result=get(god);
  assert.equal(result.version,TEN_GOD_NAVIGATION_VERSION);
  assert.equal(result.scope,'editorial-navigation');
  assert.equal(result.empiricallyValidated,false);
  assert.ok(result.mechanisms.length);
  for(const row of result.mechanisms){
   seen.add(row.ruleId);
   assert.equal(row.actualEffect,null);
   assert.ok(getDetailConcept(row.conceptId));
   assert.ok(row.matchedScopes.every(s=>s.tenGods.includes(god)));
  }
  assert.equal(new Set(result.mechanisms.map(x=>x.ruleId)).size,result.mechanisms.length);
 }
 assert.deepEqual([...seen].sort(),listMechanismRules().map(x=>x.ruleId).sort());
});
test('specific vs group distinctions and detached results',()=>{
 const has=(god,id)=>get(god).mechanisms.some(x=>x.ruleId===id);
 assert.ok(has('편인','food-owl'));
 assert.ok(!has('정인','food-owl'));
 assert.ok(has('식신','killing-food'));
 assert.ok(!has('상관','killing-food'));
 assert.ok(has('정재','wealth-peer')&&has('편재','wealth-peer'));
 assert.equal(get('unknown'),null);
 const result=get('식신');result.mechanisms[0].matchedScopes[0].tenGods.length=0;
 assert.ok(get('식신').mechanisms[0].matchedScopes[0].tenGods.length);
});

import {getPatternKnowledgeNavigation as pattern,PATTERN_NAVIGATION_VERSION} from 'saju-kit/knowledge';
import {listPatternFamilies} from '../src/features/interpretation/pattern-knowledge-v1.js';
import {patternMotifs} from '../src/features/pattern/candidate-source.js';
test('pattern navigation preserves native motif clauses and catalog references',()=>{
 for(const f of listPatternFamilies()){
  const row=pattern(f.family);
  assert.equal(row.version,PATTERN_NAVIGATION_VERSION);
  assert.ok(getDetailConcept(row.conceptId));
  assert.deepEqual(row.motifs.map(({actualEffect,...m})=>m),patternMotifs(f.family));
  assert.equal(row.selectionAuthority,false);
  assert.ok(row.motifs.every(m=>m.actualEffect===null));
  assert.ok(row.anchorTenGods.every(g=>getDetailConcept(g.conceptId)));
 }
 assert.equal(pattern('unknown'),null);
 assert.equal(pattern('huaqi').motifCoverage,'not-in-motif-catalog');
 assert.deepEqual(pattern('huaqi').anchorTenGods,[]);
 assert.equal(pattern('blade').anchorTenGods.length,0);
 assert.deepEqual(pattern('wealth').anchorTenGods.map(g=>g.tenGod),['정재','편재']);
 const food=pattern('food');
 assert.ok(food.motifs.some(m=>m.clauses.some(c=>c.kind==='absent')));
 food.motifs[0].clauses.length=0;
 assert.ok(pattern('food').motifs[0].clauses.length);
});

test('family-local motif navigation is complete and deliberately non-equivalent',()=>{
 let total=0,linked=0;
 for(const family of listPatternFamilies()){
  const p=pattern(family.family);
  assert.deepEqual(p.motifMechanismLinks.map(x=>x.motifId),p.motifs.map(x=>x.id));
  for(const row of p.motifMechanismLinks){
   total++;assert.equal(row.equivalenceConfirmed,false);
   assert.equal(row.status,row.mechanisms.length?'editorially-related':'not-linked');
   if(row.mechanisms.length)linked++;
   for(const m of row.mechanisms){assert.ok(m.knowledge);assert.ok(getDetailConcept(m.conceptId));}
  }
 }
 assert.equal(total,45);assert.equal(linked,36);
 const find=(family,id)=>pattern(family).motifMechanismLinks.find(x=>x.motifId===id);
 assert.equal(find('food','food-generates-wealth').mechanisms[0].ruleId,'food-wealth');
 assert.equal(find('wealth','food-generates-wealth').mechanisms[0].ruleId,'wealth-food');
 assert.equal(find('food','food-to-killing-resource').status,'not-linked');
 assert.deepEqual(pattern('huaqi').motifMechanismLinks,[]);
});

import {listFunctionalObjectiveNavigation,getFunctionalObjectiveNavigation} from 'saju-kit/knowledge';
test('functional objective navigation is separate from mechanism witnesses',()=>{
 const rows=listFunctionalObjectiveNavigation();
 assert.equal(rows.length,3);
 assert.equal(new Set(rows.map(x=>x.description.objectiveId)).size,3);
 for(const row of rows){
  assert.equal(row.effective,null);assert.equal(row.selectionAuthority,false);
  assert.ok(row.tenGodScopes.flat().every(g=>get(g)));
  for(const m of row.mechanisms)assert.ok(m.knowledge&&getDetailConcept(m.conceptId));
  for(const m of row.relatedMotifs)assert.ok(pattern(m.family).motifs.some(x=>x.id===m.motifId));
 }
 assert.equal(getFunctionalObjectiveNavigation('food-wealth'),null);
 const id='killing-resource-functional-transition';
 const row=getFunctionalObjectiveNavigation(id);
 assert.ok(row.relatedMotifs.some(x=>x.motifId==='food-to-killing-resource'));
 row.tenGodScopes[0].length=0;
 assert.ok(getFunctionalObjectiveNavigation(id).tenGodScopes[0].length);
});

import {getUsefulMethodNavigation} from 'saju-kit/knowledge';
import {compareFiveMethods} from '../src/features/useful-element/five-method-matrix.js';
test('useful method navigation matches native review vocabulary without conflating role labels',()=>{
 const row=getUsefulMethodNavigation();
 const prior={review:{methods:{balance:{status:'conditional',branches:[]},mediation:{status:'conditional',pairs:[]},remedy:{status:'conditional',motifs:[]}}},sourceReview:{climate:{status:'conditional'},candidates:[]}};
 const native=compareFiveMethods(prior,{status:'conditional'});
 assert.deepEqual(row.reviewMethods.map(m=>[m.id,m.nativeMeaning]),native.methods.map(m=>[m.id,m.meaning]));
 for(const m of row.reviewMethods)for(const field of m.evidenceFields)assert.ok(Object.hasOwn(native.elements[0],field));
 assert.equal(row.usefulRoleMethods.length,5);
 assert.equal(row.usefulRoleReasons.length,13);
 assert.ok(row.usefulRoleMethods.some(m=>m.id==='special-formation'));
 assert.ok(!row.usefulRoleMethods.some(m=>m.id==='mediation'));
 assert.equal(row.methodOrder,null);assert.equal(row.selectionAuthority,false);
 row.reviewMethods[0].evidenceFields.length=0;
 assert.ok(getUsefulMethodNavigation().reviewMethods[0].evidenceFields.length);
});

import {getKnowledgeProvenance as provenance} from 'saju-kit/knowledge';
test('provenance does not promote related motif sources to direct textual proof',()=>{
 const p=provenance({kind:'mechanism',id:'food-wealth'});
 assert.equal(p.direct[0].source,null);
 assert.ok(p.related.some(x=>x.family==='food'&&x.motifId==='food-generates-wealth'));
 assert.ok(p.related.every(x=>x.entailmentConfirmed===false));
 const o=provenance({kind:'objective',id:'killing-resource-functional-transition'});
 assert.equal(o.direct[0].source,null);
 assert.ok(o.related.length);assert.equal(o.rightsCleared,false);
 const m=provenance({kind:'motif',family:'food',id:'food-generates-wealth'});
 assert.equal(m.direct[0].source,pattern('food').motifs.find(x=>x.id==='food-generates-wealth').source);
 assert.equal(provenance({kind:'pattern',id:'huaqi'}).direct[0].source,null);
 assert.equal(provenance({kind:'ten-god',id:'식신'}).direct[0].source,null);
 assert.equal(provenance({kind:'motif',family:'blade',id:'food-generates-wealth'}),null);
 assert.equal(provenance({kind:'unknown',id:'food'}),null);
 assert.equal(provenance(null),null);
 p.direct[0].source='changed';
 assert.equal(provenance({kind:'mechanism',id:'food-wealth'}).direct[0].source,null);
});

import {getKnowledgeGraph,getKnowledgeNeighbors} from 'saju-kit/knowledge';
test('knowledge graph preserves identity, references, absence clauses and boundaries',()=>{
 const graph=getKnowledgeGraph();
 assert.equal(graph.nodes.length,145);
 assert.equal(graph.edges.length,406);
 const keys=new Set(graph.nodes.map(n=>n.key));
 assert.equal(keys.size,graph.nodes.length);
 assert.equal(new Set(graph.edges.map(e=>JSON.stringify(e))).size,graph.edges.length);
 assert.ok(graph.edges.every(e=>keys.has(e.from)&&keys.has(e.to)&&e.entailmentConfirmed===false));
 assert.equal(graph.selectionAuthority,false);
 const food=getKnowledgeNeighbors({kind:'motif',family:'food',id:'food-generates-wealth'});
 const wealth=getKnowledgeNeighbors({kind:'motif',family:'wealth',id:'food-generates-wealth'});
 assert.notEqual(food.node.key,wealth.node.key);
 assert.ok(food.neighbors.some(n=>n.id==='food-wealth'));
 assert.ok(!food.neighbors.some(n=>n.id==='wealth-food'));
 const transition=getKnowledgeNeighbors({kind:'motif',family:'food',id:'food-to-killing-resource'});
 assert.ok(transition.edges.some(e=>e.relation==='clause-reference'&&e.context.kind==='absent'));
 assert.ok(transition.neighbors.some(n=>n.kind==='objective'));
 const isolated=getKnowledgeNeighbors({kind:'review-method',id:'balance'});
 assert.deepEqual(isolated.neighbors,[]);
 assert.notEqual(isolated.node.key,getKnowledgeNeighbors({kind:'useful-role-method',id:'balance'}).node.key);
 assert.equal(getKnowledgeNeighbors({kind:'motif',id:'food-generates-wealth'}),null);
 assert.equal(getKnowledgeNeighbors({kind:'unknown',id:'food'}),null);
 graph.nodes[0].data.label='changed';
 assert.notEqual(getKnowledgeGraph().nodes[0].data.label,'changed');
});

import {bindChartKnowledge} from 'saju-kit/knowledge';
import {analyzeInterpretationSynthesisService,INTERPRETATION_SYNTHESIS_SERVICE_VERSION,analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION} from 'saju-kit/service';
test('chart binding preserves actual native IDs and restricted boundaries',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 const packet=analyzeInterpretationSynthesisService({birth,birthBasis:'verified-chart',policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});
 const before=structuredClone(packet),result=bindChartKnowledge(packet);
 assert.deepEqual(packet,before);
 assert.ok(result.bindings.length);
 const keys=new Set(result.nodes.map(n=>n.key));
 assert.ok(result.bindings.every(b=>keys.has(b.nodeKey)&&b.actualEffect===null));
 for(const r of packet.routes){
  const b=[...result.bindings,...result.unmapped].find(b=>b.evidenceKind==='route'&&b.evidenceId===r.id);
  assert.equal(b.id,r.ruleId);assert.equal(b.state,r.state);
 }
 const focused=analyzeFocusedExplanation({birth,birthBasis:'verified-chart',policy:FOCUSED_EXPLANATION_VERSION});
 assert.deepEqual(bindChartKnowledge(focused).bindings,result.bindings);
 const restricted=analyzeInterpretationSynthesisService({birth:{y:2000,m:2,d:9},birthBasis:'provisional-chart',policy:INTERPRETATION_SYNTHESIS_SERVICE_VERSION});
 assert.equal(restricted.status,'restricted');
 assert.deepEqual(bindChartKnowledge(restricted).nodes,[]);
 assert.throws(()=>bindChartKnowledge({version:'unknown'}));
 const altered=structuredClone(packet);
 altered.routes.push({id:'opaque-test',ruleId:'unknown-test-rule',state:'opposed'});
 assert.ok(bindChartKnowledge(altered).unmapped.some(b=>b.evidenceId==='opaque-test'&&b.state==='opposed'));
});

test('winter officer exception is editorial context, not confirmed efficacy',()=>{
 const id='hurting-winter-metal-water-officer-exception';
 const entry=getKnowledgeNeighbors({kind:'mechanism',id});
 assert.ok(entry);assert.equal(entry.selectionAuthority,false);
 assert.deepEqual(entry.neighbors.filter(n=>n.kind==='ten-god').map(n=>n.id).sort(),['상관','정관','정재','편재','정인','편인'].sort());
 assert.ok(getDetailConcept('mechanism:'+id));
 assert.equal(get('상관').mechanisms.find(m=>m.ruleId===id).actualEffect,null);
 assert.ok(!get('식신').mechanisms.some(m=>m.ruleId===id));
});

test('catalog lookup does not coerce nonstring IDs or try to serialize invalid query values',()=>{
 for(const bad of [['식신'],new String('식신'),{toString:()=> '식신'},1n,null]){
  assert.equal(get(bad),null);
  assert.equal(provenance({kind:'ten-god',id:bad}),null);
  assert.equal(getKnowledgeNeighbors({kind:'ten-god',id:bad}),null);
 }
 assert.equal(pattern(['officer']),null);
 assert.equal(pattern(new String('officer')),null);
 assert.equal(provenance({kind:'pattern',id:['officer']}),null);
 assert.equal(provenance({kind:'motif',family:['food'],id:'food-generates-wealth'}),null);
 assert.equal(getKnowledgeNeighbors({kind:'motif',family:['food'],id:'food-generates-wealth'}),null);
});
