import test from 'node:test';
import assert from 'node:assert/strict';
import {getTenGodMechanismNavigation as get,TEN_GOD_NAVIGATION_VERSION} from 'saju-kit/knowledge';
import {listMechanismRules} from '../src/features/interpretation/mechanism-knowledge-v1.js';
import {getDetailConcept} from 'saju-kit/service';
const gods=['비견','겁재','식신','상관','정재','편재','정관','편관','정인','편인'];
test('all ten gods and catalog references are covered',()=>{
 const seen=new Set();
 for(const god of gods){
  const result=get(god);
  assert.equal(result.version,TEN_GOD_NAVIGATION_VERSION);
  assert.equal(result.scope,'editorial-navigation');
  assert.equal(result.empiricallyValidated,false);
  assert.ok(result.mechanisms.length);
  for(const row of result.mechanisms){
   seen.add(row.ruleId);
   assert.equal(row.actualEffect,null);
   assert.ok(getDetailConcept(row.conceptId));
   assert.ok(row.matchedScopes.every(s=>s.tenGods.includes(god)));
  }
  assert.equal(new Set(result.mechanisms.map(x=>x.ruleId)).size,result.mechanisms.length);
 }
 assert.deepEqual([...seen].sort(),listMechanismRules().map(x=>x.ruleId).sort());
});
test('specific vs group distinctions and detached results',()=>{
 const has=(god,id)=>get(god).mechanisms.some(x=>x.ruleId===id);
 assert.ok(has('편인','food-owl'));
 assert.ok(!has('정인','food-owl'));
 assert.ok(has('식신','killing-food'));
 assert.ok(!has('상관','killing-food'));
 assert.ok(has('정재','wealth-peer')&&has('편재','wealth-peer'));
 assert.equal(get('unknown'),null);
 const result=get('식신');result.mechanisms[0].matchedScopes[0].tenGods.length=0;
 assert.ok(get('식신').mechanisms[0].matchedScopes[0].tenGods.length);
});
