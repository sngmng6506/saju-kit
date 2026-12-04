import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';

// Source partial clause: 論相神緊要, 乙用酉煞, 年丁月癸, 時戊.
// These are structural completions, not authenticated source birth charts.
const run=hour=>{
 const ps=['정묘','계유','을축',hour];
 const saju={pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))};
 const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const q=r.reviews.find(c=>c.family==='killing');
 const c=r.compoundReview.find(c=>c.candidateId===q.candidateId);
 assert.equal(r.selectionAuthority,false);assert.equal(r.rescued,null);assert.equal(r.formed,null);
 assert.deepEqual(c.violations,[]);
 return {r,q,c,rule:id=>q.rules.find(x=>x.id===id)};
};
test('same wealth actor offers control and combination but retains unaddressed killing feed',()=>{
 const {c,rule}=run('무인');
 const a=rule('killing-wealth-removes-resource').witnesses[0],b=rule('killing-combine-resource').witnesses[0];
 assert.equal(a.threatWitnessId,b.threatWitnessId);assert.deepEqual(a.roles,b.roles);
 assert.equal(a.roles.helper,'visible:hour');assert.equal(a.roles.obstacle,'visible:month');
 assert.equal(a.edges[0].kind,'control');assert.equal(b.edges[0].kind,'combine');
 assert.equal(c.rescueAlternatives.length,2);
 assert.ok(c.rescueAlternatives.every(x=>x.sharedParticipantAlternatives.length===1&&x.independentSupplyConfirmed===null));
 const threat=c.threatCoverage.find(x=>x.threat.ruleId==='killing-wealth');
 assert.equal(threat.roles.obstacle,a.roles.helper);assert.equal(threat.roles.target,a.roles.target);
 assert.equal(threat.coverage,'no-covered-route');assert.equal(threat.resolved,null);
 assert.equal(c.allObservedThreatsHaveRoute,false);
});
test('noncombining wealth contrast retains control candidate only',()=>{
 const {c,rule}=run('기묘');
 assert.equal(rule('killing-combine-resource').observed,false);
 assert.equal(rule('killing-wealth-removes-resource').witnesses.length,1);
 assert.equal(c.threatCoverage.find(x=>x.threat.ruleId==='killing-resource-blocks-food').alternatives.length,1);
 assert.equal(c.threatCoverage.find(x=>x.threat.ruleId==='killing-wealth').resolved,null);
});
test('unknown hour withholds absence and rescue verdict',()=>{
 const {r,c,rule}=run(null);
 assert.equal(rule('killing-combine-resource').observed,null);
 assert.equal(rule('killing-wealth-removes-resource').observed,null);
 assert.equal(c.threatCoverage.find(x=>x.threat.ruleId==='killing-resource-blocks-food').coverage,'route-unknown');
 assert.equal(r.decisionReview.conditionalInterpretation.status,'partial');
});
