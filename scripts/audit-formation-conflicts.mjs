import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewFormationConflicts} from './lib/formation-conflict-review.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const data=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases,...read('transformation-source-challenge-v1.json').cases];
const rows=[];
for(const p of new Map(data.map(c=>[c.pillars.join(),c.pillars])).values()){
 const r=reviewFormationConflicts(chartFromText(p));
 for(const c of r.candidates)rows.push({chart:p.join(' '),candidateId:c.candidateId,baseline:c.formationState,conditional:c.baselineConditionalFormation,opposition:c.oppositionPrototype.status,clusters:c.pressureClusters,seat:c.daySeat,roots:c.targetRootCoverage,policyDisagreement:c.policyDisagreement});
}
const alternate=reviewFormationConflicts(chartFromText(['갑오','정묘','임신','을사']));
console.log(JSON.stringify({version:'formation-conflict-audit-v1',rows,alternateReading:{scope:'same literary case, not additional validation case',candidates:alternate.candidates},accuracy:null,selectionAuthority:false},null,2));
