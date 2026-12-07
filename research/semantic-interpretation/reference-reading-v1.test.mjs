import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from '../../src/features/reference/reference-network-v1.js';
import {projectReferenceReading} from '../../src/features/reference/reference-reading-v1.js';
test('traditional source scopes and relative labels remain separate',()=>{
 const n=analyzeReferenceNetwork({saju:getSaju({y:2000,m:2,d:9,hh:12,mm:0}),policy:REFERENCE_NETWORK_VERSION}),a=projectReferenceReading(n);
 const ids=new Set(a.sources.map(s=>s.id));
 for(const v of a.views){
  assert.equal(v.traditionalScope,'whole-pillar-not-stem-only');
  assert.ok(v.sourceIds.every(id=>ids.has(id)));
  assert.equal(v.analysisScope,v.position==='day'?'canonical-relative-observations':'proposed-relative-observations');
  for(const g of Object.values(v.observations.groups))for(const x of g){
   assert.equal(x.canonicalTenGod,n.references[2].relations.find(r=>r.targetId===x.actorId).tenGod);
   assert.equal(x.relativeTenGod,n.references.find(r=>r.position===v.position).relations.find(r=>r.targetId===x.actorId).tenGod);
  }
 }
 assert.equal(a.selectionAuthority,false);
});
test('missing hour preserves vocabulary but no invented observation',()=>{
 const n=analyzeReferenceNetwork({saju:getSaju({y:2000,m:2,d:9}),policy:REFERENCE_NETWORK_VERSION}),a=projectReferenceReading(n);
 assert.equal(a.views[3].available,false);assert.equal(a.views[3].observations,null);
});
