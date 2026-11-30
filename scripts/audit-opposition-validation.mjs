import {readFileSync} from 'node:fs';
import {auditOppositionEnvelope} from './lib/opposition-envelope.mjs';
import {auditOppositionChallenge} from './lib/opposition-source-challenge.mjs';
import {reviewFormationConflicts} from './lib/formation-conflict-review.mjs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const prior=['transformation-source-v1.json','transformation-source-v2.json','transformation-source-challenge-v1.json'].flatMap(n=>read(n).cases),data=read('transformation-opposition-challenge-v1.json');
const challenge=auditOppositionChallenge(data,prior);
for(const row of challenge.rows){
 const c=data.cases.find(x=>x.id===row.id),r=reviewFormationConflicts(chartFromText(c.pillars));
 row.exact=c.occurrenceIds.map(id=>{const q=r.candidates.find(x=>x.candidateId===id&&x.target===c.target);if(!q)throw Error('missing '+id);return {id,status:q.oppositionPrototype.status,baseline:q.baselineConditionalFormation};});
 if(row.exact.some(x=>x.status==='matched')&&!row.envelope.possible)throw Error('envelope violation '+row.id);
 // Chart-level positive label does not identify an exact partner.
 row.positiveCounterexample=c.sourceFormation==='formed'&&row.exact.every(x=>x.status==='matched');
 row.anyCandidateOpposition=row.exact.some(x=>x.status==='matched');
}
console.log(JSON.stringify({version:'opposition-validation-v1',envelope:auditOppositionEnvelope(),challenge},null,2));
