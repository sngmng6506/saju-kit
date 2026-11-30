import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chartFromText} from '../scripts/lib/transformation-source-audit.mjs';
import {reviewFormationConflicts} from '../scripts/lib/formation-conflict-review.mjs';
import {inspectOppositionEnvelope} from '../scripts/lib/opposition-envelope.mjs';
import {auditOppositionChallenge} from '../scripts/lib/opposition-source-challenge.mjs';
const read=n=>JSON.parse(readFileSync(new URL('./fixtures/'+n,import.meta.url),'utf8'));
const prior=['transformation-source-v1.json','transformation-source-v2.json','transformation-source-challenge-v1.json'].flatMap(n=>read(n).cases),data=read('transformation-opposition-challenge-v1.json');
test('necessary envelope never excludes a frozen prototype match across exposed and new source cases',()=>{
 auditOppositionChallenge(data,prior);
 for(const p of new Map([...prior,...data.cases].map(c=>[c.pillars.join(),c.pillars])).values()){
  const r=reviewFormationConflicts(chartFromText(p)),e=inspectOppositionEnvelope(p[2][0],p.map(x=>x[1]));
  for(const c of r.candidates)if(c.oppositionPrototype.status==='matched')assert.equal(e.possible,true,p.join(' '));
 }
});

test('new source challenge is disjoint, with scoped labels and no necessary-envelope matches',()=>{
 const r=auditOppositionChallenge(data,prior);
 assert.equal(r.rows.length,14);
 assert.equal(r.rows.filter(x=>x.sourceFormation==='formed').length,9);
 assert.equal(r.rows.filter(x=>x.sourceFormation==='not-formed').length,4);
 assert.equal(r.rows.filter(x=>x.sourceFormation===null).length,1);
 assert.ok(r.rows.every(x=>x.frozenPrototype==='necessarily-unmatched'));
 assert.equal(r.rows.filter(x=>x.outcome==='negative-outside-scope').length,4);
 const mutate=f=>{const x=JSON.parse(JSON.stringify(data));f(x);return x;};
 assert.throws(()=>auditOppositionChallenge(mutate(x=>x.cases[0].pillars=prior[0].pillars),prior));
 assert.throws(()=>auditOppositionChallenge(mutate(x=>x.cases[0].pillars[0]='갑축'),prior));
 assert.throws(()=>auditOppositionChallenge(mutate(x=>x.cases[0].occurrenceIds=['stem.combine:day-day']),prior));
 assert.throws(()=>auditOppositionChallenge(mutate(x=>x.cases[0].sourceQuality='not-formed'),prior));
});
