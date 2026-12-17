import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION} from 'saju-kit/service';

const birth={y:2000,m:6,d:15,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'};
const targets=[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'},{y:2031,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
const base={birth,birthBasis:'verified-chart',policy:COMPREHENSIVE_CHART_VERSION,gender:'남',kinshipConvention:'classical-male-chart',referenceDetail:'full',includeLifeEventHypotheses:true,includeInterpretationContext:true,targets};
const resolve=(root,p)=>p.slice(1).split('/').reduce((v,k)=>v?.[k.replaceAll('~1','/').replaceAll('~0','~')],root);
const checkPointers=(root,ps)=>{for(const p of ps){assert.equal(typeof p,'string');assert.ok(p.startsWith('/'));assert.notEqual(resolve(root,p),undefined,p);}};
function checkEvents(r){
 const e=r.modules.lifeEventHypotheses;
 assert.equal(e.reviewVersion,'source-outcome-review-v3-preview');
 assert.equal(e.movementVersion,'movement-purpose-v4-preview');
 assert.equal(e.selectionAuthority,false);
 assert.equal(e.actualOutcome,null);
 assert.equal(e.empiricallyValidated,false);
 assert.equal(r.moduleStatuses.lifeEventHypotheses,e.status);
 const ids=new Set(e.sources.map(s=>s.id));
 for(const f of e.frames){
  assert.equal(f.actualOutcome,null);
  assert.equal(new Set(f.candidates.map(c=>c.id)).size,f.candidates.length);
  for(const c of f.candidates){
   checkPointers(r,c.evidencePointers);
   assert.ok(c.requiredTransitLayers.every(l=>f.availableLayers.includes(l)));
   assert.ok(c.sourceReview.sourceIds.length);
   assert.ok(c.sourceReview.sourceIds.every(id=>ids.has(id)));
   assert.equal(c.actualOutcome,null);
   assert.equal(c.direction,null);
  }
  assert.equal(f.mechanismReview.actualSelection,null);
  for(const m of f.mechanismReview.rows){
   checkPointers(r,[m.pointer,...m.natalRoutePointers,...m.threatPointers,...m.signals.map(s=>s.pointer)]);
   assert.ok(m.requiredTransitLayers.every(l=>f.availableLayers.includes(l)));
   assert.equal(m.actualEffect,null);
  }
  assert.equal(f.movementReview.actualDestination,null);
  for(const h of f.movementReview.hits){
   assert.ok(f.availableLayers.includes(h.layer));
   assert.equal(h.actualMovement,null);
   assert.equal(new Set(h.bases).size,h.bases.length);
   checkPointers(r,h.evidencePointers);
   for(const p of h.purposeCandidates){checkPointers(r,[...p.evidencePointers,...p.mechanismPointers]);assert.equal(p.actualPurpose,null);}
  }
 }
 return e;
}
test('V4 comprehensive engine: real sampled frames, reference closure and additive compatibility',()=>{
 const r=analyzeComprehensiveChart(base);
 const e=checkEvents(r);
 assert.equal(e.frames.length,targets.length);
 assert.ok(e.frames.some(f=>f.candidates.length>0),'non-vacuous native evidence');
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/lifeEventHypotheses'));
 const legacy=analyzeComprehensiveChart({...base,includeLifeEventHypotheses:false,includeInterpretationContext:false,includeBodyUseTransition:true,includeFamilyPerspectives:true});
 assert.equal(legacy.modules.lifeEventHypotheses,undefined);
 assert.equal(legacy.modules.interpretationContext,undefined);
 for(const key of ['unified','cycles','classicalPatterns','bodyUseTransition','familyPerspectives'])assert.deepEqual(r.modules[key],legacy.modules[key],key);
});
test('V4 comprehensive engine: missing hour and provisional scope stay bounded',()=>{
 const {hh,mm,...dayOnly}=birth;
 const partial=analyzeComprehensiveChart({...base,birth:dayOnly,targets:[targets[0]]});
 const e=checkEvents(partial);
 assert.equal(partial.completeHour,false);
 assert.equal(e.status,'partial');
 for(const f of e.frames)for(const h of f.movementReview.hits){assert.notEqual(h.palace,'hour');assert.ok(h.purposeCandidates.every(p=>p.palace!=='hour'));}
 const restricted=analyzeComprehensiveChart({...base,birthBasis:'provisional-chart',targets:[targets[0]]});
 const re=checkEvents(restricted);
 assert.equal(re.status,'restricted');
 assert.deepEqual(re.frames,[]);
});
