import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeComprehensiveChart,COMPREHENSIVE_CHART_VERSION as policy} from '../src/features/service/comprehensive-chart-v1.js';
const input={policy,birth:{y:2057,m:6,d:3,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},birthBasis:'verified-chart',gender:'남'};
const targets=[{y:2085,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}];
const r=analyzeComprehensiveChart({...input,targets,includeInterpretationConditionEvidence:true,includeInterpretationContext:true});
const m=r.modules.interpretationConditionEvidence,q=r.modules.interpretationConditionReview;
const read=(o,p)=>p.split('/').slice(1).reduce((x,k)=>{assert.ok(x!=null&&Object.hasOwn(x,k),p);return x[k]},o);
test('exact native witness and mandatory edge registries; actual force stays null',()=>{
 assert.equal(m.status,'diagnostic');assert.ok(m.nativeEvidence.routes.length);
 for(const [i,v] of m.variants.entries())for(const [j,k] of v.routeRefs.entries()){
  if(k===null)continue;const a=m.nativeEvidence.routes[k],b=q.variants[i].routes[j];
  assert.equal(a.candidateId,v.candidateId);assert.equal(a.ruleId,b.ruleId);assert.equal(a.witnessId,b.witnessId);assert.equal(a.kind,b.kind);
  assert.equal(a.actualEffect,null);
  for(const e of a.edges){assert.equal(e.effective,null);if(e.diagnostic){assert.equal(e.diagnostic.from,e.from);assert.equal(e.diagnostic.to,e.to);assert.equal(e.diagnostic.kind,e.kind);}}
  for(const j of a.actorIndices)assert.ok(m.nativeEvidence.actors[j].id);
 }
});
test('known blocker linked to same directed edge context, not condition failure',()=>{
 const all=m.variants.flatMap(v=>v.conditions);
 assert.ok(all.some(x=>x.coverage==='native-blocker-linked'));
 assert.ok(all.some(x=>x.links.some(y=>y.reason==='explicit-blocker-related-diagnostic-on-same-edge')));
 assert.ok(all.some(x=>x.coverage==='unassessed'));
 for(const c of all){assert.equal(c.actualSatisfied,null);for(const l of c.links){const x=read(r,l.pointer);if(l.kind==='observed-blocker')assert.equal(x,c.conditionId);if(l.state)assert.equal(x.state,l.state);}}
});
test('existing contacts bind only natal evidence of same witness; new witnesses do not inherit natal force',()=>{
 const a=m.frames[0].variants.flatMap(v=>v.ordinaryRoutes);
 assert.ok(a.some(x=>x.routeType==='existing-contact'&&x.conditions.some(c=>c.natalEvidencePointers.length)));
 for(const x of a)for(const c of x.conditions){assert.equal(c.actualSatisfied,null);for(const p of c.natalEvidencePointers)assert.equal(read(r,p).conditionId,c.conditionId);}
 const x=analyzeComprehensiveChart({...input,birth:{...input.birth,d:13},targets,includeInterpretationConditionEvidence:true});
 const y=x.modules.interpretationConditionEvidence;
 const rows=y.frames[0].variants.flatMap(v=>v.ordinaryRoutes).filter(a=>a.routeType==='new-structural-witness');
 assert.ok(rows.length);assert.ok(rows.some(a=>a.conditions.some(c=>c.conditionId==='day-capacity'&&c.contextPointers.length)));
 assert.ok(rows.every(a=>a.transitEffectiveForce===null&&a.conditions.every(c=>!c.natalEvidencePointers.length)));
 const special=y.variants.find(v=>v.specialPair);assert.ok(special);assert.equal(read(x,special.specialPair).actualTransformation,null);
 assert.equal(y.nativeEvidence.h7.status,'not-evaluated');
});
test('opt-in, dependencies, context and provisional boundary',()=>{
 const b=analyzeComprehensiveChart({...input,targets,includeInterpretationConditionReview:true});assert.equal(b.modules.interpretationConditionEvidence,undefined);assert.deepEqual(b.modules.interpretationConditionReview,q);
 assert.ok(r.modules.interpretationContext.references.some(x=>x.pointer==='/modules/interpretationConditionEvidence'));
 assert.throws(()=>analyzeComprehensiveChart({...input,includeInterpretationConditionEvidence:true,includeInterpretationConditionReview:false}));
 const p=analyzeComprehensiveChart({...input,birthBasis:'provisional-chart',includeInterpretationConditionEvidence:true}).modules.interpretationConditionEvidence;
 assert.equal(p.status,'restricted');assert.equal(p.nativeEvidence,null);
});
