import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {observeRoleContrastBaseline,classifyRoleLabel} from './role-contrast-baseline.mjs';
const data=JSON.parse(readFileSync(new URL('./role-context-contrast-v1.json',import.meta.url),'utf8'));
test('frozen role contrasts replay through existing V10 with no new authority',()=>{
 const rows=[],counts={};
 for(const c of data.cases){
  if(!c.labels.length){rows.push({id:c.id,status:'quarantined'});continue;}
  const o=observeRoleContrastBaseline(c.pillars);
  assert.equal(o.decisionStatus,'abstained',c.id);assert.equal(o.actualOutputExcess,null);assert.equal(o.actualControlDegree,null);assert.equal(o.decisionAuthority,false);
  const labels=c.labels.map(l=>{const {value,...result}=classifyRoleLabel(l,o);return {axis:l.axis,referenceValue:l.value,observedValue:value,...result};});
  assert.deepEqual(labels.map(l=>({axis:l.axis,value:l.referenceValue})),c.labels);
  for(const l of labels){assert.equal(l.actualAgreement,null);const key=l.axis+':'+l.status;counts[key]=(counts[key]??0)+1;}
  rows.push({id:c.id,exposed:c.knownExposure.length>0,...o,labels});
 }
 assert.equal(rows.length,10);assert.equal(rows.filter(r=>r.status==='quarantined').length,2);
 assert.equal(counts['killing-control-degree:unsupported-axis'],5);assert.equal(counts['output-role-excess:abstained'],2);
 assert.equal(counts['food-control-context:unsupported-axis'],1);
 const result={policy:'pattern-outcome-decision-v10',rows:rows.map(r=>r.status==='quarantined'?r:({id:r.id,exposed:r.exposed,dayDirection:r.dayDirection,candidateFamilies:r.candidateFamilies,visibleFood:r.visibleFood,visibleKilling:r.visibleKilling,outputOccurrences:r.outputOccurrences,killingCandidates:r.killing.length,foodRoutes:r.killing.flatMap(k=>k.foodRoutes).length,mediationRoutes:r.killing.reduce((n,k)=>n+k.mediationRoutes,0),relativeEvidence:r.killing.flatMap(k=>k.comparisons).map(x=>({id:x.id,evidence:x.evidence})),labels:r.labels})),counts,independentGold:0,actualAgreement:null};
 const frozen=JSON.parse(readFileSync(new URL('./frozen-h8-role-contrast-baseline.json',import.meta.url),'utf8'));
 assert.deepEqual(JSON.parse(JSON.stringify(result)),frozen.correctedProjection);
 console.log('ROLE_CONTRAST_BASELINE '+JSON.stringify(result));
});
