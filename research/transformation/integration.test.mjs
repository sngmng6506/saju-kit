import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewInterpretationBoundary,compareInterpretationHypotheses} from './interpretation-boundary.mjs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';

const ordinary={policy:'synthetic-ordinary-hypothesis',status:'unresolved',evidenceRefs:[]};
const fixtures=[
 ['己酉','丙子','癸未','戊午'],
 ['甲子','庚午','己丑','甲子'],
 ['壬申','壬子','戊午','乙卯'],
 ['丁亥','癸卯','癸卯','甲寅']
];
for(const pillars of fixtures)for(const missingHour of [false,true]){
 test('end-to-end '+pillars.join(' ')+' missingHour='+missingHour,()=>{
  const saju=chartFromReference(pillars);
  if(missingHour)saju.pillars.hour=null;
  const before=JSON.stringify(saju);
  const r=reviewInterpretationBoundary({saju,ordinary});
  const special=r.special,residual=special.residual,graph=residual.graph;
  assert.equal(JSON.stringify(saju),before);
  assert.equal(r.selection,null);
  assert.equal(r.ordinaryPatternOverride,false);
  assert.equal(r.decisionAuthority,false);
  assert.equal(special.decisionAuthority,false);
  assert.equal(residual.coverageComplete,false);
  assert.equal(graph.decisionAuthority,false);
  const ids=new Set(graph.propositions.map(p=>p.id));
  assert.equal(ids.size,graph.propositions.length);
  assert.ok(graph.propositions.filter(p=>p.kind!=='candidate').every(p=>p.status==='unresolved'));
  assert.deepEqual(special.reviews.map(x=>x.candidateId),graph.competition.candidates.filter(c=>c.includesDay).map(c=>c.id));
  assert.ok(special.reviews.every(x=>ids.has(x.formationArgument)&&ids.has(x.maintenanceArgument)&&x.patternFormation==='unresolved'&&x.patternMaintenance==='unresolved'));
  assert.ok(residual.residuals.every(x=>ids.has(x.propositionId)&&x.residualStatus==='unresolved'));
  const rescues=residual.base.reviews.flatMap(x=>x.rescues);
  const rescueIds=new Set(rescues.map(x=>x.id));
  assert.equal(rescueIds.size,rescues.length);
  for(const x of residual.residuals)for(const id of x.rescueIds){
   const rescue=rescues.find(q=>q.id===id);
   assert.equal(rescue.threatId,x.threatId);
   assert.equal(rescue.candidateId,x.candidateId);
  }
  for(const shared of residual.sharedResources){
   assert.equal(shared.allocation,null);
   assert.ok(shared.rescueIds.every(id=>rescues.find(q=>q.id===id)?.resources.includes(shared.slot)));
  }
  if(missingHour)assert.equal(graph.competition.coverage.visibleStemPairsComplete,false);
  assert.deepEqual(reviewInterpretationBoundary({saju,ordinary}),r);
 });
}
test('competing conditional interpretations cannot select or override',()=>{
 const special={version:'transformation-special-pattern-v1',decisionAuthority:false,dayCandidateObservation:'observed',reviews:[{candidateId:'day:hour',target:'fire',patternFormation:'supported',patternMaintenance:'unresolved',decisionAuthority:false}]};
 const r=compareInterpretationHypotheses({special,ordinary:{policy:'synthetic',status:'supported',evidenceRefs:['reference']}});
 assert.equal(r.alternatives[0].relation,'competing-positive-hypotheses');
 assert.equal(r.selection,null);assert.equal(r.ordinaryPatternOverride,false);
});
test('non-unresolved ordinary hypothesis requires explicit evidence',()=>{
 const special={version:'transformation-special-pattern-v1',decisionAuthority:false,reviews:[]};
 assert.throws(()=>compareInterpretationHypotheses({special,ordinary:{policy:'synthetic',status:'supported',evidenceRefs:[]}}),/ordinary evidence required/);
});
