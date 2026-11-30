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
