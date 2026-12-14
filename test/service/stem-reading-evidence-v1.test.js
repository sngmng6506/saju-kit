import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeStemReadingEvidence,STEM_READING_EVIDENCE_VERSION,analyzeStemPerspectives,STEM_PERSPECTIVES_VERSION} from '../../src/entrypoints/service.js';
const input={policy:STEM_READING_EVIDENCE_VERSION,birth:{y:1990,m:8,d:15,hh:10,mm:0,calendar:'solar'},birthBasis:'verified-chart',gender:'남',targets:[{y:2027,m:6,d:15,hh:12,mm:0}]};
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
