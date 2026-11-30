import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {auditSourceChallenge} from '../scripts/lib/transformation-source-challenge.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const data=read('transformation-source-challenge-v1.json'),prior=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
test('new source cases are disjoint and frozen policy abstention is recorded',()=>{
 const r=auditSourceChallenge(data,prior);
 assert.equal(r.rows.length,7);assert.equal(r.rows.filter(x=>x.labelScope==='exact-occurrence').length,6);
 assert.deepEqual(r.counts,{agreed:0,disagreed:0,abstained:7});
 assert.equal(r.rows.find(x=>x.id==='sf-03').candidates.length,2);
 assert.equal(r.selectionAuthority,false);assert.equal(r.accuracy,null);
});
test('reject exposed charts, duplicate rows, unsupported labels and fabricated occurrence IDs',()=>{
 const mutate=f=>{const x=JSON.parse(JSON.stringify(data));f(x);return x;};
 assert.throws(()=>auditSourceChallenge(mutate(x=>{x.cases[0].pillars=prior[0].pillars;}),prior));
 assert.throws(()=>auditSourceChallenge(mutate(x=>x.cases.push(x.cases[0])),prior));
 assert.throws(()=>auditSourceChallenge(mutate(x=>{x.cases[0].sourceTrueFalse='true-transformation';}),prior));
 assert.throws(()=>auditSourceChallenge(mutate(x=>{x.cases[0].occurrenceIds=['stem.combine:year-month'];}),prior));
});
