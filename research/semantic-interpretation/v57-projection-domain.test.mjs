import test from 'node:test';
import assert from 'node:assert/strict';
import {joinProjectionDomain} from './v57-projection-domain.mjs';
const w=(witnessId)=>({ruleId:'r',witnessId});
const original={witnesses:[w('visible'),w('hidden')]};
const raw={rules:[{ruleId:'r',witnesses:[{id:'visible',roles:{helper:'v',target:'t'}},{id:'hidden',roles:{helper:'v',target:'h'}}]}]};
const hidden=[{nativeActorId:'h'}],projected={witnesses:[{...w('hidden'),hiddenRoles:[{role:'target',actorId:'h'}],alternatives:[]}]};
test('exact projection domain allows visible-only originals, requires hidden originals even without alternatives',()=>{
 const [v,h]=joinProjectionDomain(original,projected,raw,hidden);
 assert.equal(v.projected,null);assert.equal(h.projected.witnessId,'hidden');assert.deepEqual(h.projected.alternatives,[]);
 assert.throws(()=>joinProjectionDomain(original,{witnesses:[]},raw,hidden),/projection domain mismatch/);
 assert.throws(()=>joinProjectionDomain(original,{witnesses:[...projected.witnesses,{...w('visible'),hiddenRoles:[]}]},raw,hidden),/projection domain mismatch/);
 assert.throws(()=>joinProjectionDomain(original,{witnesses:[{...projected.witnesses[0],hiddenRoles:[{role:'helper',actorId:'h'}]}]},raw,hidden),/hidden role mismatch/);
 assert.throws(()=>joinProjectionDomain(original,{witnesses:[...projected.witnesses,w('extra')]},raw,hidden),/extra projection witness/);
});
