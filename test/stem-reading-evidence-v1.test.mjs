import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeStemReadingEvidence,STEM_READING_EVIDENCE_VERSION,analyzeStemPerspectives,STEM_PERSPECTIVES_VERSION,createIntegratedExplanation,INTEGRATED_EXPLANATION_VERSION,validateExplanationResponse} from '../src/entrypoints/service.js';
const input={policy:STEM_READING_EVIDENCE_VERSION,birth:{y:1990,m:8,d:15,hh:10,mm:0,calendar:'solar'},birthBasis:'verified-chart',gender:'남',targets:[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]};
test('default direct evidence contains only exposed stems; structural roots retained',()=>{
 const r=analyzeStemReadingEvidence(input);
 assert.equal(r.status,'diagnostic');
 assert.equal(r.primaryEvidence.actors.length,4);
 assert.ok(r.primaryEvidence.actors.every(a=>a.layer==='visible'));
 assert.ok(r.primaryEvidence.views.every(v=>v.relations.every(x=>x.targetId.startsWith('visible:'))));
 assert.ok(r.structuralEvidence.roots.length===4);
 assert.equal(r.conditionalEvidence,null);assert.equal(r.latentEvidence,null);
 const f=r.frames[0];
 assert.deepEqual(f.availableLayers,['daeun','seun']);
 assert.equal(f.primaryEvidence.arrivals.length,2);
 assert.ok(f.primaryEvidence.arrivals.every(a=>a.layer==='visible'));
 assert.ok(f.primaryEvidence.views.every(v=>v.relations.every(x=>x.arrivalId.endsWith(':visible'))));
 assert.ok(f.primaryEvidence.pairs.some(p=>p.left==='daeun'&&p.right==='seun'));
 assert.ok(f.structuralEvidence.branchGroups.every(g=>g.occurrences.every(o=>!['wolun','ilun'].includes(o.id))));
 assert.ok(f.primaryEvidence.pairs.every(p=>!['wolun','ilun'].includes(p.left)&&!['wolun','ilun'].includes(p.right)));
 assert.equal(f.conditionalEvidence,null);assert.equal(f.latentEvidence,null);
});
test('optional tiers preserve primary and structural output and never promote hidden actors',()=>{
 const a=analyzeStemReadingEvidence(input),b=analyzeStemReadingEvidence({...input,includeConditional:true,includeLatent:true});
 assert.deepEqual(b.primaryEvidence,a.primaryEvidence);assert.deepEqual(b.structuralEvidence,a.structuralEvidence);
 assert.deepEqual(b.frames[0].primaryEvidence,a.frames[0].primaryEvidence);
 assert.ok(b.latentEvidence.actors.length>0&&b.latentEvidence.actors.every(x=>x.layer==='hidden'));
 assert.ok(b.frames[0].latentEvidence.arrivals.every(x=>x.layer==='hidden'));
 for(const m of [...b.conditionalEvidence.motifs,...b.frames[0].conditionalEvidence.motifs]){
  assert.equal(m.actualFormation,null);
  assert.ok(m.witnesses.every(w=>w.participantIds.every(id=>id.startsWith('visible:')||id.endsWith(':visible'))));
 }
 assert.ok(b.frames[0].conditionalEvidence.motifs.every(m=>m.witnesses.every(w=>w.requiredTransitLayers.length>0)));
 const legacy=analyzeStemPerspectives({birth:input.birth,birthBasis:input.birthBasis,policy:STEM_PERSPECTIVES_VERSION});
 assert.ok(legacy.actors.some(a=>a.layer==='hidden'));
});
test('missing layers and provisional birth remain explicit',()=>{
 const r=analyzeStemReadingEvidence({...input,gender:null,referencePositions:['day']});
 assert.equal(r.status,'partial');assert.deepEqual(r.frames[0].missingLayers,['daeun']);
 assert.deepEqual(r.primaryEvidence.views.map(v=>v.position),['day']);
 const p=analyzeStemReadingEvidence({...input,birthBasis:'provisional-chart',includeConditional:true,includeLatent:true});
 assert.equal(p.status,'restricted');assert.equal(p.primaryEvidence,null);assert.equal(p.latentEvidence,null);
 assert.throws(()=>analyzeStemReadingEvidence({...input,transitLayers:['daeun','daeun']}));
});
test('explicit temporal scope does not leak unselected layers',()=>{
 const r=analyzeStemReadingEvidence({...input,transitLayers:['seun'],includeConditional:true,includeLatent:true});
 const f=r.frames[0];assert.deepEqual(f.availableLayers,['seun']);
 assert.ok(f.latentEvidence.arrivals.every(a=>a.transitLayer==='seun'));
 assert.ok(f.conditionalEvidence.motifs.every(m=>m.witnesses.every(w=>w.requiredTransitLayers.every(l=>l==='seun'))));
});

test('arriving roots remain structural observations, not direct actors',()=>{
 const r=analyzeStemReadingEvidence(input),f=r.frames[0];
 assert.deepEqual(f.structuralEvidence.arrivalRootContext.map(x=>x.actorId),f.primaryEvidence.arrivals.map(x=>x.id));
 for(const a of f.structuralEvidence.arrivalRootContext){
  assert.equal(a.actualStrength,null);
  for(const root of a.roots){
   assert.ok(!['wolun','ilun'].includes(root.slotId));
   assert.equal(root.actualRootEffect,null);
   assert.ok(root.matches.every(m=>['exact-stem','same-element'].includes(m.match)));
  }
 }
});
test('integrated explicit reading mode sends tiered contract only and validates reference tiers',()=>{
 const {targets,policy,...base}=input;
 const session=createIntegratedExplanation({...base,policy:INTEGRATED_EXPLANATION_VERSION,target:targets[0],transport:'tuples'});
 try{
  const a=session.selectStemReading({referencePositions:['month']});
  assert.equal(a.payload.knowledge,null);
  const c=a.payload.contract;
  assert.equal(c.packet.profile,'tiered-stem-reading');
  assert.equal(c.packet.core,undefined);
  assert.equal(c.packet.readingEvidence.latentEvidence,null);
  assert.ok(a.coverage.groups.some(g=>g.id==='stem-reading-primary'));
  assert.ok(a.evidenceIndex.sections.some(s=>s.id==='reading-primary'));
  const b=session.selectStemReading({referencePositions:['month'],includeLatent:true});
  assert.equal(session.review(a.turn,{}).status,'superseded');
  const d=b.payload.contract;
  const response={claims:b.coverage.groups.filter(g=>g.level==='required').map(g=>{
   const r=d.references.find(r=>r.id===g.evidenceIds[0]);
   return {kind:r.kind,text:'Scope-limited example claim',evidenceIds:[r.id]};
  }),limitationsAcknowledged:true};
  assert.equal(validateExplanationResponse(d,response).valid,true);
  const direct=d.references.find(r=>r.path.includes('primaryEvidence')&&r.kind==='structural');
  const latent=d.references.find(r=>r.path.includes('latentEvidence'));
  assert.ok(latent);
  const bad={...response,claims:[...response.claims,{kind:'structural',text:'Improper direct claim',evidenceIds:[direct.id,latent.id]}]};
  assert.ok(validateExplanationResponse(d,bad).issues.some(x=>x.code==='non-direct-reading-reference'));
  assert.equal(session.review(b.turn,response).status,'ready-for-semantic-review');
  assert.throws(()=>session.selectStemReading({target:targets[0]}));
  const old=session.select(['overview']);assert.ok(old.payload.contract.packet.core);assert.notEqual(old.payload.knowledge,null);
 }finally{session.dispose();}
});
