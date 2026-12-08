import assert from 'node:assert/strict';
import {getSaju} from 'saju-kit';
import {reviewFormationScope} from '../../src/features/interpretation/formation-scope-v1.js';
import {screenFormation} from '../../src/features/interpretation/traditional-judgment-v11-4.js';
import {analyzeUnifiedExplanation,UNIFIED_EXPLANATION_VERSION,selectUnifiedTopicEvidence,UNIFIED_TOPIC_VERSION,unifiedExplanationTopics,restoreUnifiedTemporal} from 'saju-kit/service';
const families=['follow-wealth','follow-officer-killing','follow-output','follow-prosperity','follow-strong'];
const found=new Map(families.map(f=>[f,[]]));
const counts={screened:0,preferred:0,unsupported:0,verified:0,topics:0,frames:0,families:{},uncovered:[]};
const targets=[{y:2026,m:3,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2026,m:9,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
// Search for coverage of the frozen screen, not evidence of its correctness.
for(let y=1970;y<=2020;y++) {
 for(let m=1;m<=12;m++)for(const d of [3,13,23])for(const hh of [0,4,8,12,16,20]){
  const birth={y,m,d,hh,mm:0};let saju;
  try{saju=getSaju(birth);}catch(e){if(e.code==='clock-policy-open'){counts.unsupported++;continue;}throw e;}
  if(!saju.pillars.hour){counts.unsupported++;continue;}
  const f=screenFormation(reviewFormationScope({saju,birthBasis:'verified-chart'})).family;
  counts.screened++;if(!f)continue;counts.preferred++;
  const rows=found.get(f);if(!rows)throw Error('unexpected family '+f);
  if(rows.length<3)rows.push(birth);
 }
 if([...found.values()].every(a=>a.length>=3))break;
}
for(const [family,births] of found){
 counts.families[family]=births.length;if(!births.length)counts.uncovered.push(family);
 for(const birth of births){
  const u=analyzeUnifiedExplanation({birth,birthBasis:'verified-chart',gender:'남',targets,policy:UNIFIED_EXPLANATION_VERSION});
  const p=u.natal.packet;
  assert.equal(p.status,'special');assert.equal(p.special.family,family);assert.equal(p.judgment.formation.family,family);
  assert.equal(p.judgment.formation.ordinaryApplicability,'alternative-only');assert.equal(p.special.interpretation.effectiveConfirmed,false);
  assert.equal(p.selectionAuthority,false);assert.deepEqual(p.routes,[]);assert.deepEqual(p.units,[]);
  assert.equal(u.natal.domainContext.status,'out-of-scope');assert.equal(u.natal.compound.status,'out-of-scope');
  for(const frame of restoreUnifiedTemporal(u).frames){assert.equal(frame.status,'out-of-scope');assert.deepEqual(frame.temporalContext.rows,[]);counts.frames++;}
  for(const topic of unifiedExplanationTopics){
   const s=selectUnifiedTopicEvidence(u,{topic,policy:UNIFIED_TOPIC_VERSION});
   assert.deepEqual(s.evidence.find(e=>e.path.join('.')==='natal.packet.special')?.value,p.special);
   assert.deepEqual(s.topicRouteIds,[]);assert.deepEqual(s.candidateIds,[]);assert.equal(s.selectionAuthority,false);
   counts.topics++;
  }
  counts.verified++;
 }
}
assert.ok(counts.verified>0);
console.log('V36_SPECIAL '+JSON.stringify(counts));
console.log('V36_SPECIAL_FIXTURES '+JSON.stringify(Object.fromEntries(found)));
