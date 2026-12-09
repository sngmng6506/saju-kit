import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternPolicy} from '../../src/features/pattern/pipeline.js';
import {outcomeRules} from '../../src/features/pattern/outcome-rules.js';
import {reviewOutcomeGraph} from '../../src/features/pattern/outcome-graph.js';
import {reviewStorageOutcome} from '../../src/features/pattern/outcome-storage.js';
const source='https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yin-shou';
// Experimental only. No source case identity, stem literal, or fixture
// label is used by these general structural rules.
const experimental=[
 {id:'resource-output-release-review',kind:'support',roles:{resource:'anchor',day:'day',helper:['식신','상관']},edges:[['resource','day','generate'],['day','helper','generate']],unresolved:['day-strong','resource-excess','output-effective','output-not-blocked']},
 {id:'resource-excess-wealth-review',kind:'support',roles:{helper:['정재','편재'],target:'anchor'},edges:[['helper','target','control']],unresolved:['day-strong','resource-excess','wealth-visible-root-context','resource-preserved']}
];
const fixture=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8'));
const positions=['year','month','day','hour'],key=JSON.stringify;
const rows=[];
for(const c of fixture.cases){
 const saju={pillars:Object.fromEntries(positions.map((p,i)=>[p,{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
 const r=analyzePatternPolicy({saju,birthBasis:'verified-chart',policy:'pattern-useful-element-v10'},10);
 const occ=new Map(r.routeReview.occurrences.map(a=>[a.id,a]));
 const candidates=r.selection.candidates.filter(n=>n.family==='resource');
 const graphs=candidates.map(n=>{
 const defs=outcomeRules(n.family);
 const original=reviewStorageOutcome(r,reviewOutcomeGraph(r,n,defs));
 // Storage projection uses a separate anchor contract. Do not extend that
 // contract implicitly in this experiment.
 const extended=original.anchorBasis==='conditional-month-storage-visible-projection'?original:reviewOutcomeGraph(r,n,[...defs,...experimental]);
 if(original.anchorIds.length&&original.anchorBasis!=='conditional-month-storage-visible-projection'){
 assert.deepEqual(extended.rules.filter(x=>defs.some(d=>d.id===x.id)),original.rules);
 }
 const paths=extended.rules.filter(q=>experimental.some(d=>d.id===q.id)).flatMap(q=>q.witnesses.map(w=>{
 assert.equal(w.effective,null);assert.equal(q.conditionResolved,false);
 const helper=occ.get(w.roles.helper);
 assert.equal(helper.layer,'visible');assert.ok(!helper.dayReference);
 const damageAssignment=q.id==='resource-excess-wealth-review'?original.rules.find(t=>t.id==='resource-wealth')?.witnesses.filter(t=>t.roles.obstacle===w.roles.helper&&t.roles.target===w.roles.target).map(t=>t.id)??[]:[];
 return {ruleId:q.id,helperStem:helper.stem,roles:w.roles,edges:w.edges,unresolvedConditions:q.unresolvedConditions,oppositeDamageWitnessIds:damageAssignment,actualEffect:null};
 }));
 return {candidateId:n.id,baselineSupport:original.rules.some(q=>q.kind==='support'&&q.witnesses.length),paths};
 });
 rows.push({id:c.id,eligible:c.eligible,referenceFamily:c.annotation.expectedFamily,sourceRoleProbes:c.annotation.actors.filter(a=>a.role==='support').map(a=>a.stem),graphs});
}
const output=rows.find(x=>x.id==='zp-3748-04'),wealth=rows.find(x=>x.id==='zp-3748-08');
assert.ok(output.graphs.some(g=>g.paths.some(p=>p.ruleId==='resource-output-release-review'&&p.helperStem==='무')));
assert.ok(wealth.graphs.some(g=>g.paths.some(p=>p.ruleId==='resource-excess-wealth-review'&&p.helperStem==='병'&&p.oppositeDamageWitnessIds.length)));
const eligible=rows.filter(x=>x.eligible&&x.referenceFamily==='resource');
const paths=rows.flatMap(x=>x.graphs.flatMap(g=>g.paths));
const counts={charts:rows.length,resourceReferenceCases:eligible.length,chartsWithResourceCandidate:rows.filter(x=>x.graphs.length).length,outputPaths:paths.filter(p=>p.ruleId==='resource-output-release-review').length,wealthPaths:paths.filter(p=>p.ruleId==='resource-excess-wealth-review').length,wealthPathsWithOppositeDamage:paths.filter(p=>p.oppositeDamageWitnessIds.length).length,resourceCasesWithNewSupport:eligible.filter(x=>x.graphs.some(g=>!g.baselineSupport&&g.paths.length)).length,sourceProbesRecovered:eligible.flatMap(x=>x.sourceRoleProbes.map(stem=>x.graphs.some(g=>g.paths.some(p=>p.helperStem===stem)))).filter(Boolean).length};
console.log('V55_RESOURCE_SOURCE_REPLAY '+key({source,counts,examples:[output,wealth],scope:'experimental-structural-reference-not-efficacy',actualSelection:null}));
