import test from 'node:test';
import assert from 'node:assert/strict';
import {bindElementExcessPremises as bind} from './conditional-premise-contract.mjs';
const id=element=>JSON.stringify(['element',element,'excessive']);
const premise=(element,state='supported')=>({id:id(element),state,sourceId:'scenario',ref:'fixture'});
const scope=premises=>bind({sourceId:'scenario',premises});
test('all five elements use distinct canonical identities',()=>{
 const elements=['wood','fire','earth','metal','water'],b=scope(elements.map(e=>premise(e)));
 assert.equal(b.status,'bound');assert.deepEqual(b.providedIds,elements.map(id));
 for(const e of elements){assert.equal(b.read(e).id,id(e));assert.equal(b.read(e).state,'supported');assert.equal(b.read(e).verified,false);}
});
test('same element reuses the same frozen premise',()=>{const b=scope([premise('wood')]);assert.equal(b.read('wood'),b.read('wood'));assert.ok(Object.isFrozen(b.read('wood')));});
test('missing element is unresolved, not opposed',()=>{const b=scope([]);assert.equal(b.read('fire').state,'unresolved');assert.equal(b.read('fire').id,id('fire'));});
test('duplicate conflicting assertions are rejected',()=>assert.equal(scope([premise('wood'),premise('wood','opposed')]).status,'invalid-evidence'));
test('explicit conflicting state preserved',()=>assert.equal(scope([premise('wood','conflicting')]).read('wood').state,'conflicting'));
test('edge-specific premise cannot enter shared scope',()=>assert.equal(scope([{...premise('wood'),id:'edge-specific'}]).status,'invalid-evidence'));
test('foreign scenario rejected',()=>assert.equal(scope([{...premise('wood'),sourceId:'other'}]).status,'invalid-evidence'));
test('authority promotion rejected',()=>assert.equal(scope([{...premise('wood'),verified:true}]).status,'invalid-evidence'));
test('unknown element rejected',()=>assert.throws(()=>scope([]).read('unknown'),TypeError));
test('input mutation cannot rewrite the shared assumption',()=>{const p=premise('wood'),b=scope([p]);p.state='opposed';assert.equal(b.read('wood').state,'supported');});
