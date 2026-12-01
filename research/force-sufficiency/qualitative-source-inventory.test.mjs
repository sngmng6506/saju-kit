import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {validateNatalPillars} from '../../src/core/natal.js';
const c=JSON.parse(readFileSync(new URL('./qualitative-source-inventory-v1.json',import.meta.url),'utf8'));
test('source-first inventory retains full chapter selection, valid charts and scoped labels',()=>{
 assert.equal(c.cases.length,37);assert.equal(new Set(c.cases.map(r=>r.id)).size,37);
 for(const [id,count] of [['DW',20],['RF',17]]){
  const rows=c.cases.filter(r=>r.sourceId===id);assert.equal(rows.length,count);assert.deepEqual(rows.map(r=>r.ordinal),Array.from({length:count},(_,i)=>i+1));
  for(const r of rows){validateNatalPillars(chartFromReference(r.pillars));assert.equal(r.independentEligible,false);assert.ok(r.locator&&r.notes);assert.ok(r.labels.every(l=>['day-master-author-degree','element-excess','adverse-generation','contextual-rescue','wood-floating-harm'].includes(l.axis))); }
 }
 assert.equal(c.cases.filter(r=>r.sourceId==='DW'&&r.labels.length).length,18);
 assert.ok(c.cases.filter(r=>r.sourceId==='DW').every(r=>r.knownExposure.some(e=>e.owner==='strength-ditiansui-v1')));
 assert.equal(c.cases.flatMap(r=>r.labels).filter(l=>l.axis==='element-resistance').length,0);
 assert.equal(c.cases.flatMap(r=>r.labels).filter(l=>l.axis==='adverse-generation'&&l.value==='opposed').length,0);
});
test('exposure and annotation audit is descriptive, no held-out accuracy claims',()=>{
 const counts={total:c.cases.length,exact:c.cases.filter(r=>r.knownExposure.length).length,nearOnly:c.cases.filter(r=>!r.knownExposure.length&&r.nearExposure.length).length,unmatched:c.cases.filter(r=>!r.knownExposure.length&&!r.nearExposure.length).length,labels:{}};
 for(const r of c.cases)for(const l of r.labels)counts.labels[l.axis]=(counts.labels[l.axis]??0)+1;
 assert.equal(counts.total,counts.exact+counts.nearOnly+counts.unmatched);
 assert.equal(c.cases.filter(r=>r.independentEligible).length,0);
 console.log('QUALITATIVE_SOURCE_INVENTORY '+JSON.stringify(counts));
});
