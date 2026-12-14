import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeFocusedExplanation,FOCUSED_EXPLANATION_VERSION,createExplanationContract,EXPLANATION_CONTRACT_VERSION,validateExplanationResponse} from 'saju-kit/service';
import {bindChartKnowledge} from 'saju-kit/knowledge';
import {supplementExplanation,pairedExplanationInputs} from '../research/semantic-interpretation/v28-knowledge-adapter.mjs';
const make=(birth,birthBasis='verified-chart')=>createExplanationContract({policy:EXPLANATION_CONTRACT_VERSION,packet:analyzeFocusedExplanation({birth,birthBasis,policy:FOCUSED_EXPLANATION_VERSION})});
test('V28 paired inputs preserve native contract and exact occurrence links',()=>{
 const c=make({y:2000,m:2,d:9,hh:12,mm:0}),before=structuredClone(c);
 const pair=pairedExplanationInputs(c,'원국을 설명해 주세요.'),s=pair.B.knowledge,b=bindChartKnowledge(c.packet);
 assert.deepEqual(c,before);assert.deepEqual(pair.A.contract,pair.B.contract);
 assert.deepEqual(s,supplementExplanation(c));assert.ok(s.links.length);
 assert.equal(s.links.length,b.bindings.length);assert.equal(s.unmapped.length,b.unmapped.length);
 const fields={actor:['actors','actorId'],candidate:['units','candidateId'],route:['routes','id'],objective:['objectives','id'],'special-family':['special','family']};
 for(const [i,l] of s.links.entries()){
  const original=b.bindings[i],ref=c.references.find(r=>r.id===l.evidenceId),[field,key]=fields[original.evidenceKind];
  assert.equal(ref.path[1],field);
  const row=field==='special'?c.packet.core[field]:c.packet.core[field][ref.path[2]];
  assert.equal(row[key],original.evidenceId);
  assert.equal(s.nodes.find(n=>n.id===l.knowledgeId).node.key,original.nodeKey);
  assert.equal(l.actualEffect,null);
 }
 assert.equal(s.selectionAuthority,false);
 pair.B.contract.references.length=0;assert.deepEqual(c,before);assert.deepEqual(pair.A.contract,before);
});
test('V28 restricted charts have no catalog evidence',()=>{
 const c=make({y:2000,m:2,d:9},'provisional-chart'),s=supplementExplanation(c);
 assert.equal(c.status,'restricted');assert.deepEqual([s.nodes,s.links,s.unmapped],[[],[],[]]);
});
test('V28 rejects missing and duplicate native occurrences; K cannot replace E citations',()=>{
 const c=make({y:2000,m:2,d:9,hh:12,mm:0}),s=supplementExplanation(c),id=s.links[0].evidenceId;
 const missing=structuredClone(c);missing.references=missing.references.filter(r=>r.id!==id);
 assert.throws(()=>supplementExplanation(missing),/Missing native occurrence/);
 const duplicate=structuredClone(c);duplicate.references.push({...duplicate.references.find(r=>r.id===id),id:'E999999'});
 assert.throws(()=>supplementExplanation(duplicate),/Ambiguous native occurrence/);
 const result=validateExplanationResponse(c,{claims:[{kind:'structural',text:'example',evidenceIds:[s.nodes[0].id]}],limitationsAcknowledged:true});
 assert.equal(result.valid,false);assert.ok(result.issues.some(i=>i.code==='unknown-reference'));
});

test('temporal supplement preserves exact nested paths and native reference authority',async()=>{
 const {supplementTemporalKnowledge}=await import('../research/semantic-interpretation/temporal-knowledge-adapter.mjs');
 const {getKnowledgeGraph}=await import('saju-kit/knowledge');
 const c=make({y:2000,m:2,d:9,hh:12,mm:0});
 // Synthetic contract projection isolates join semantics; not a natal prediction fixture.
 const rule=getKnowledgeGraph().nodes.find(n=>n.kind==='mechanism').id;
 c.packet.temporal={knowledge:{temporalStatus:'diagnostic',scope:'conditional-temporal-knowledge',layers:[{layer:'daeun',arrivals:[{tenGod:'정관'},{tenGod:'정관'}],existingChanges:[{ruleId:rule}],newRoutes:[{ruleId:rule,requiredTransitLayers:['daeun']}]}],jointRoutes:[{ruleId:rule,requiredTransitLayers:['daeun','seun']}]}};
 c.references.push({id:'E999999',kind:'temporal',path:['temporal','knowledge']});
 const before=structuredClone(c),s=supplementTemporalKnowledge(c);
 assert.deepEqual(c,before);assert.deepEqual(s,supplementTemporalKnowledge(c));
 assert.equal(s.links.length,5);assert.equal(s.nodes.length,2);
 assert.deepEqual(s.links.at(-1).layers,['daeun','seun']);
 for(const l of s.links){assert.equal(l.evidenceId,'E999999');assert.equal(l.actualImpact,null);const row=l.path.reduce((v,k)=>v[k],c.packet);const n=s.nodes.find(n=>n.id===l.knowledgeId).node;assert.equal(row.tenGod??row.ruleId,n.id);}
 assert.equal(s.selectionAuthority,false);
 const missing=structuredClone(c);missing.references.pop();assert.throws(()=>supplementTemporalKnowledge(missing),/temporal reference/);
 const duplicate=structuredClone(c);duplicate.references.push({...duplicate.references.at(-1),id:'E999998'});assert.throws(()=>supplementTemporalKnowledge(duplicate),/temporal reference/);
 c.packet.temporal.knowledge.layers[0].arrivals.push({tenGod:'unknown'});assert.equal(supplementTemporalKnowledge(c).unmapped.length,1);
 const restricted=make({y:2000,m:2,d:9},'provisional-chart');assert.deepEqual(supplementTemporalKnowledge(restricted).links,[]);
});
