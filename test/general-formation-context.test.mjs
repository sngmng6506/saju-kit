import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateFormationContext} from '../scripts/lib/general-formation-context.mjs';
const run=(names,completeHour=true)=>evaluateFormationContext({candidateId:'pair',completeHour,witnesses:Object.fromEntries(names.map(id=>[id,[{owner:'synthetic',id,field:'observed'}]]))});
test('all supply alternatives share the same action and root gates',()=>{
 for(const supply of ['month-support','matching-complete-group','external-rooted-target']){
  assert.equal(run(['action-for','target-root',supply]).conditionalFormation,'formed');
  assert.equal(run(['target-root',supply]).conditionalFormation,null);
  assert.equal(run(['action-for',supply]).conditionalFormation,null);
 }
});
test('damage alone and competition do not negate formation or decide true false',()=>{
 const r=run(['action-for','target-root','month-support','anchored-local-target-pressure','competing-partner']);
 assert.equal(r.conditionalFormation,'formed');assert.equal(r.completenessCaveatState,'supported');assert.equal(r.trueFalse,null);
});
test('retention plus screened pressure produces conflict, not automatic denial',()=>{
 const r=run(['action-for','target-root','month-support','original-substantial-root','anchored-local-target-pressure']);
 assert.equal(r.formationState,'conflicting');assert.equal(r.conditionalFormation,null);
 assert.equal(run(['action-against']).formationState,'opposed');assert.equal(run(['action-against']).conditionalFormation,null);
});
test('partial scope never makes a conditional classification; unsupported facts do not become negatives',()=>{
 assert.equal(run(['action-for','target-root','month-support'],false).conditionalFormation,null);
 assert.equal(run([]).formationState,'unresolved');
 assert.equal(run(['limited-target-context'],false).formationState,'unresolved');
 assert.equal(run(['action-for','target-root','month-support','action-against']).formationState,'conflicting');
 assert.equal(run(['action-for','target-root','month-support']).selectionAuthority,false);
});
