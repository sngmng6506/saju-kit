import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText,observeStemPairs,auditSourceRows} from '../scripts/lib/transformation-source-audit.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const v1=read('transformation-source-v1.json'),v2=read('transformation-source-v2.json');
test('new corpus source labels and exact formation occurrences are separately validated',()=>{
 const r=auditSourceRows(v2);assert.equal(r.passed,true,JSON.stringify(r.errors));
 assert.equal(r.observations.length,15);assert.equal(r.selectionAuthority,false);
 const get=id=>v2.cases.find(c=>c.id===id);
 assert.equal(get('xu-14').sourceLabels.transformation,'transformed');
 assert.equal(get('xu-15').sourceLabels.transformation,'not-transformed');
 assert.equal(get('dt-f01').sourceLabels.transformation,'false-transformation');
 assert.equal(get('dt-f01-branch').sourceLabels.transformation,'not-transformed');
 assert.ok(v2.cases.filter(c=>c.positions.length===3).every(c=>c.sourceLabels.transformation===null));
 assert.equal(get('xu-08-transform').relatedCase,'xu-08');
 assert.ok(v1.cases.some(c=>c.id==='xu-08'));
});
test('stem-pair projection keeps all shared endpoints and does not classify distance or labels',()=>{
 const cases=v1.cases;
 for(const id of ['xu-03','xu-04','dt-01','xu-10']){
  const c=cases.find(c=>c.id===id),chart=chartFromText(c.pillars),before=JSON.stringify(chart),rows=observeStemPairs(chart);
  const row=rows.find(r=>JSON.stringify(r.positions)===JSON.stringify(c.positions));
  assert.ok(row,id);assert.equal(row.combinationAction,null);assert.equal(row.transformation,null);assert.equal(row.originalElementRetention,null);assert.equal(row.selectionAuthority,false);
  assert.equal(JSON.stringify(chart),before);
  if(id==='xu-03'||id==='xu-04')assert.equal(row.intervening.length,2);
  if(id==='dt-01')assert.equal(row.competingPairs.length,1);
  if(id==='xu-10')assert.equal(row.competingPairs.length,2);
 }
});
test('null hour is missing evidence, not a fabricated partner',()=>{
 const chart=chartFromText(['정묘','병오','병자',null]);
 assert.equal(observeStemPairs(chart).length,0);
});
