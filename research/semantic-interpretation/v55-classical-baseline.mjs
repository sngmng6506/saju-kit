import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternPolicy} from '../../src/features/pattern/pipeline.js';
import {outcomeRules} from '../../src/features/pattern/outcome-rules.js';
import {reviewOutcomeGraph} from '../../src/features/pattern/outcome-graph.js';
import {reviewStorageOutcome} from '../../src/features/pattern/outcome-storage.js';
import {evaluateClassicalCase,summarizeClassical} from '../../scripts/lib/classical-pattern-evaluation.mjs';
const data=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8'));
const positions=['year','month','day','hour'];
const pillar=text=>({stem:text[0],branch:text[1],text});
const unique=xs=>[...new Set(xs)];
const rows=[],legacyRows=[];
for(const c of data.cases){
 // Four-pillar evidence is sufficient for natal structure; no fictitious
 // Gregorian birth instant, solar-term offset or transit is constructed.
 const saju={pillars:Object.fromEntries(positions.map((p,i)=>[p,pillar(c.pillars[i])]))};
 const args={saju,birthBasis:'verified-chart'};
 const old=analyzePatternPolicy({...args,policy:'pattern-useful-element-v8'},8);
 const r=analyzePatternPolicy({...args,policy:'pattern-useful-element-v10'},10);
 const baseline=evaluateClassicalCase(c,old),row=evaluateClassicalCase(c,r);
 assert.deepEqual(row,baseline,'V9/V10 must preserve native selection and preference: '+c.id);
 assert.equal(r.selectionAuthority,false);assert.equal(r.selectedPattern,null);
 const candidates=r.selection.candidates.filter(n=>n.family===c.annotation.expectedFamily);
 const occurrences=new Map(r.routeReview.occurrences.map(a=>[a.id,a]));
 const graphs=candidates.map(n=>reviewStorageOutcome(r,reviewOutcomeGraph(r,n,outcomeRules(n.family))));
 const covered=graphs.filter(g=>g.anchorIds.length&&g.rules.length);
 const evidence=covered.flatMap(g=>g.rules.flatMap(rule=>rule.witnesses.map(w=>({candidateId:g.candidateId,ruleId:rule.id,kind:rule.kind,roles:w.roles,edges:w.edges,unresolvedConditions:rule.unresolvedConditions}))));
 const supportRoles=evidence.filter(w=>w.kind!=='damage').flatMap(w=>[w.roles.helper,w.kind==='support'?w.roles.controller:null].filter(Boolean));
 const graphActors=unique(supportRoles.map(id=>occurrences.get(id)?.stem).filter(Boolean));
 const roleProbes=c.annotation.actors.filter(a=>a.role==='support').map(a=>({stem:a.stem,legacyObserved:row.actors.some(x=>x.stem===a.stem&&x.observed),graphObserved:graphActors.includes(a.stem)}));
 const labels=c.annotation.sourceSelectedFamily;
 const preferenceAssessment=labels===null?'unlabelled':row.preferenceFamily===null?'abstained':row.preferenceFamily===labels?'consistent':'different';
 const gap=!c.eligible?'excluded-reference':!row.retrieved?'candidate-missing':!covered.length?'graph-not-covered':!evidence.length?'no-covered-route':!evidence.some(w=>w.kind==='support'||w.kind==='rescue')?'damage-only-graph':roleProbes.some(p=>!p.legacyObserved&&!p.graphObserved)?'source-role-probe-missing':'covered-structural-context';
 rows.push({...row,motif:c.annotation.motif,sourceUrl:c.source.url,preferenceAssessment,graphCovered:covered.length>0,graphCandidateIds:covered.map(g=>g.candidateId),ruleIds:unique(evidence.map(w=>w.ruleId)),supportRuleIds:unique(evidence.filter(w=>w.kind==='support').map(w=>w.ruleId)),damageRuleIds:unique(evidence.filter(w=>w.kind==='damage').map(w=>w.ruleId)),rescueRuleIds:unique(evidence.filter(w=>w.kind==='rescue').map(w=>w.ruleId)),unresolvedConditions:unique(evidence.flatMap(w=>w.unresolvedConditions)),roleProbes,gap});
 legacyRows.push(baseline);
}
const eligible=rows.filter(r=>r.eligible&&r.expectedFamily!==null),labelled=eligible.filter(r=>r.sourceSelectedFamily!==null);
const countBy=(xs,k)=>xs.reduce((a,x)=>(a[x[k]]=(a[x[k]]??0)+1,a),{});
const probes=eligible.flatMap(r=>r.roleProbes);
assert.equal(rows.length,81);assert.equal(eligible.length,67);assert.equal(labelled.length,13);assert.equal(probes.length,23);
assert.equal(summarizeClassical(rows).coverage,0);
const result={scope:'retained-text-reference-not-independent-gold-or-life-outcome',policy:'pattern-useful-element-v10',summary:summarizeClassical(rows),baselineV8:summarizeClassical(legacyRows),newReference:summarizeClassical(rows.filter(r=>r.split==='new-reference')),developmentKnown:summarizeClassical(rows.filter(r=>r.split==='development-known')),gaps:countBy(eligible,'gap'),preference:countBy(labelled,'preferenceAssessment'),graphCovered:eligible.filter(r=>r.graphCovered).length,roleProbes:{total:probes.length,legacy:probes.filter(p=>p.legacyObserved).length,graph:probes.filter(p=>p.graphObserved).length,union:probes.filter(p=>p.legacyObserved||p.graphObserved).length},reviewQueue:eligible.filter(r=>r.gap!=='covered-structural-context'||r.preferenceAssessment==='different'||r.preferenceAssessment==='abstained').map(r=>({id:r.id,motif:r.motif,sourceUrl:r.sourceUrl,expectedFamily:r.expectedFamily,preferenceFamily:r.preferenceFamily,preferenceAssessment:r.preferenceAssessment,preferenceReason:r.preferenceReason,gap:r.gap,roleProbes:r.roleProbes,ruleIds:r.ruleIds,unresolvedConditions:r.unresolvedConditions}))};
console.log('V55_CLASSICAL_BASELINE '+JSON.stringify(result));
