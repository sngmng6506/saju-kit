import test from 'node:test';
import assert from 'node:assert/strict';
import {enumerateHourCandidates,HOUR_CANDIDATES_VERSION} from '../../src/features/hour-exploration/hour-candidates-v1.js';
import {analyzeHypotheticalChart,HYPOTHETICAL_CHART_VERSION} from '../../src/features/service/hypothetical-chart-v1.js';
const birth={y:2000,m:2,d:9};
test('candidate handoff reconstructs chart and marks each independently extracted module',()=>{
 const c=enumerateHourCandidates({birth,policy:HOUR_CANDIDATES_VERSION}).candidates[3];
 const a=analyzeHypotheticalChart({birth,policy:HYPOTHETICAL_CHART_VERSION,candidateId:c.id,include:['structure','profile','knowledge','education','explanation','detailEducation'],conceptIds:['pattern'],detailConceptIds:['stem:갑']});
 assert.deepEqual(a.pillars,c.pillars);
 assert.equal(a.birthBasis,'hypothetical-chart');
 assert.equal(a.birthTimeVerified,false);
 for(const v of Object.values(a.modules)){assert.equal(v.provenance.kind,'hypothetical-hour-candidate');assert.equal(v.provenance.birthTimeVerified,false);}
 assert.equal(a.modules.knowledge.result.provenance.birthTimeVerified,false);
 assert.equal(a.modules.explanation.temporal,null);
 assert.equal('birth' in a,false);
});
test('reject forged or unsupported candidate and temporal input',()=>{
 const input={birth,policy:HYPOTHETICAL_CHART_VERSION,candidateId:'forged'};
 assert.throws(()=>analyzeHypotheticalChart(input));
 assert.throws(()=>analyzeHypotheticalChart({...input,target:{y:2027,m:1,d:1}}));
 const c=enumerateHourCandidates({birth,policy:HOUR_CANDIDATES_VERSION}).candidates[0];
 assert.throws(()=>analyzeHypotheticalChart({...input,birth:{y:1955,m:7,d:1},candidateId:c.id}));
});
