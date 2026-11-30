import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stemCombination} from '../src/core/relations.js';
import {validateNatalPillars} from '../src/core/natal.js';
const data=JSON.parse(readFileSync(new URL('./fixtures/transformation-source-v1.json',import.meta.url),'utf8'));
const positions=['year','month','day','hour'];
test('source corpus is explicit, valid and does not grant decision authority',()=>{
 assert.equal(data.authority,false);
 assert.equal(new Set(data.cases.map(c=>c.id)).size,data.cases.length);
 for(const c of data.cases){
  assert.ok(data.sources[c.source]?.url,c.id);
  assert.equal(c.partition,'development-exposed');assert.equal(c.independentAdjudication,false);
  assert.equal(c.pillars.length,4);
  const pillars=Object.fromEntries(positions.map((p,i)=>[p,{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]));
  validateNatalPillars({pillars});
  const [a,b]=c.positions;
  assert.ok(stemCombination(pillars[a].stem,pillars[b].stem),c.id);
  assert.ok([null,'active','blocked','weakened','contested'].includes(c.sourceLabels.combination));
  assert.ok([null,'true-transformation','not-transformed'].includes(c.sourceLabels.transformation));
  if(c.scope==='ordinary-combination')assert.equal(c.sourceLabels.transformation,null);
  if(c.sourceLabels.transformation!==null)assert.ok(c.positions.includes('day'),c.id);
 }
});
test('source-labelled counterexamples prohibit universal distance and competition shortcuts',()=>{
 const get=id=>data.cases.find(c=>c.id===id);
 assert.deepEqual(get('xu-03').positions,get('xu-04').positions);
 assert.notEqual(get('xu-03').sourceLabels.combination,get('xu-04').sourceLabels.combination);
 assert.equal(get('dt-01').pillars[1][0],get('dt-01').pillars[2][0]);
 assert.equal(get('dt-01').sourceLabels.transformation,'true-transformation');
 assert.equal(get('xu-10').sourceLabels.transformation,'not-transformed');
});
