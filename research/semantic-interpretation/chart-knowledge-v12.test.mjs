import test from 'node:test';
import assert from 'node:assert/strict';
import {projectPatternSubtype} from '../../src/features/interpretation/pattern-subtype-v1.js';
import {analyzeChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../../src/features/interpretation/chart-knowledge-v12.js';
import {analyzeInterpretation,INTERPRETATION_VERSION} from '../../src/features/interpretation/interpretation-v1.js';
const route=(id,g)=>({candidateId:id,family:'wealth',patternAnchors:[{id:'hidden:month:'+id,tenGod:g}]});
test('subtype follows exact selected candidate bindings',()=>{
 const routes=[route('a','정재'),route('b','편재')];
 assert.equal(projectPatternSubtype({family:'wealth',candidateIds:['a']},routes).label,'정재격');
 assert.equal(projectPatternSubtype({family:'wealth',candidateIds:['a','b']},routes).status,'mixed-subtype-candidates');
 assert.equal(projectPatternSubtype({family:'wealth',candidateIds:['c']},routes).status,'incomplete-evidence');
});
test('real calendar knowledge retains V11 judgment and restricted scope',()=>{
 const birth={y:2000,m:2,d:9,hh:12,mm:0};
 for(const req of [{birth,birthBasis:'verified-chart'},{birth:{y:2000,m:2,d:9},birthBasis:'verified-chart'},{birth,birthBasis:'provisional-chart'}]){
  const a=analyzeChartKnowledge({...req,policy:CHART_KNOWLEDGE_VERSION});
  const b=analyzeInterpretation({...req,policy:INTERPRETATION_VERSION,detail:'full'}).result;
  assert.deepEqual(a.judgment,b.packet);
  assert.equal(a.empiricallyValidated,false);
  if(req.birthBasis==='provisional-chart'||req.birth.hh===undefined)assert.equal(a.patternKnowledge.primary,null);
  else for(const e of a.patternKnowledge.ordinaryEvidence)assert.ok(a.judgment.pattern.candidateIds.includes(e.candidateId));
 }
});
