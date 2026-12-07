import test from 'node:test';
import assert from 'node:assert/strict';
import {projectHuaqiAlternatives} from './huaqi-alternative-v1.mjs';

test('five target elements preserve disjoint conditional roles and no authority',()=>{
 const elements=['wood','fire','earth','metal','water'];
 const saju={pillars:{year:{stem:'갑'},month:{stem:'기'},day:{stem:'갑'},hour:{stem:'경'}}};
 const actors=[{id:'visible:year',layer:'visible',position:'year'},{id:'visible:month',layer:'visible',position:'month'},{id:'visible:day',layer:'visible',position:'day'},{id:'visible:hour',layer:'visible',position:'hour'},{id:'hidden:month:병',layer:'hidden',position:'month'}];
 for(let i=0;i<5;i++){
  const target=elements[i],scope={status:'diagnostic',actors,formations:[{id:'pair',layer:'stem',dayParticipates:true,target,positions:['month','day']}]};
  const [r]=projectHuaqiAlternatives(scope,saju);
  assert.equal(r.hypotheticalUseful.element,target);
  assert.deepEqual(r.supportingElements,[elements[(i+4)%5]]);
  assert.deepEqual(r.opposingElements,[elements[(i+3)%5]]);
  assert.equal(new Set([target,...r.supportingElements,...r.opposingElements,...r.conditionalElements]).size,5);
  assert.equal(r.selectionAuthority,false);assert.equal(r.actualTransformation,null);
  assert.deepEqual(r.context.map(x=>x.actorId),['visible:year','visible:hour','hidden:month:병']);
 }
});
test('partial, provisional, non-day pairs and branch groups cannot produce huaqi alternative',()=>{
 for(const status of ['partial','provisional'])assert.deepEqual(projectHuaqiAlternatives({status}),[]);
 assert.deepEqual(projectHuaqiAlternatives({status:'diagnostic',formations:[{layer:'stem',dayParticipates:false,target:'wood'},{layer:'branch',dayParticipates:true,target:'wood'}]}),[]);
});
