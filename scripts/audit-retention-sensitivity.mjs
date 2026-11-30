import {readFileSync} from 'node:fs';
import {chartFromText} from './lib/transformation-source-audit.mjs';
import {reviewRetentionSensitivity} from './lib/retention-sensitivity.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../test/fixtures/'+n,import.meta.url),'utf8'));
const cases=[...read('transformation-source-v1.json').cases,...read('transformation-source-v2.json').cases];
const rows=[],errors=[];
for(const p of new Map(cases.map(c=>[c.pillars.join(),c.pillars])).values()){
 const r=reviewRetentionSensitivity(chartFromText(p));
 if(!r.enumerationComplete||r.selectionAuthority!==false){errors.push(p.join(' '));continue;}
 rows.push({chart:p.join(' '),allocations:r.scenarioCount,variants:r.variantCount,
  sensitiveRootAllocations:r.groups.filter(g=>g.sensitivity.dayRootContacts.assumptionSensitive.length).length,
  sensitiveMonthAllocations:r.groups.filter(g=>!g.sensitivity.monthPrincipal.invariant).length,
  sensitiveMediationAllocations:r.groups.filter(g=>g.sensitivity.mediationPresence.assumptionSensitive.length).length,
  sensitiveBalanceContactAllocations:r.groups.filter(g=>g.sensitivity.balanceAvailability.some(b=>b.observedContactElements.assumptionSensitive.length)).length});
}
console.log(JSON.stringify({version:'retention-sensitivity-audit-v1',passed:errors.length===0,errors,rows,accuracy:null,selectionAuthority:false},null,2));
if(errors.length)process.exitCode=1;
