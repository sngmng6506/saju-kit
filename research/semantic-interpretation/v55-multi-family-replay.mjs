import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePatternPolicy} from '../../src/features/pattern/pipeline.js';
import {outcomeRules} from '../../src/features/pattern/outcome-rules.js';
import {reviewOutcomeGraph} from '../../src/features/pattern/outcome-graph.js';
import {reviewStorageOutcome} from '../../src/features/pattern/outcome-storage.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {CLASSICAL_STRATEGY_SOURCES as sources,classicalStrategyRules,enumerateClassicalStrategyPaths} from '../../src/features/pattern/classical-strategy-rules.js';
const I=['정인','편인'];
const fixture=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-classical-v2.json',import.meta.url),'utf8'));
const positions=['year','month','day','hour'],key=JSON.stringify,unique=xs=>[...new Set(xs)];
const rows=[];
for(const c of fixture.cases){
 const saju={pillars:Object.fromEntries(positions.map((p,i)=>[p,{stem:c.pillars[i][0],branch:c.pillars[i][1],text:c.pillars[i]}]))};
 const r=analyzePatternPolicy({saju,birthBasis:'verified-chart',policy:'pattern-useful-element-v10'},10);
 const occ=new Map(r.routeReview.occurrences.map(a=>[a.id,a]));
 const graphs=r.selection.candidates.filter(n=>Object.hasOwn(sources,n.family)).map(n=>{
 const defs=outcomeRules(n.family),old=reviewStorageOutcome(r,reviewOutcomeGraph(r,n,defs));
 const extra=classicalStrategyRules(n.family,saju.pillars.day.stem,saju.pillars.month.branch);
 // Keep storage projection out of this experiment; no new anchor policy.
 const next=old.anchorBasis==='conditional-month-storage-visible-projection'?old:reviewOutcomeGraph(r,n,[...defs,...extra]);
 if(old.anchorIds.length&&old.anchorBasis!=='conditional-month-storage-visible-projection')assert.deepEqual(next.rules.filter(q=>defs.some(d=>d.id===q.id)),old.rules);
 if(old.anchorIds.length&&old.anchorBasis!=='conditional-month-storage-visible-projection'){
 const sig=(id,roles)=>key([id,Object.entries(roles)]);
 const native=next.rules.filter(q=>extra.some(d=>d.id===q.id)).flatMap(q=>q.witnesses.map(w=>sig(q.id,w.roles))).sort();
 const replay=enumerateClassicalStrategyPaths(extra,[...occ.values()],old.anchorIds).map(w=>sig(w.ruleId,w.roles)).sort();
 assert.deepEqual(replay,native,'shared structural enumerator replay '+c.id+' '+n.id);
 }
 const paths=next.rules.filter(q=>extra.some(d=>d.id===q.id)).flatMap(q=>q.witnesses.map(w=>{
 const helper=occ.get(w.roles.helper);assert.equal(helper.layer,'visible');assert.equal(w.effective,null);assert.equal(q.conditionResolved,false);
 const edgeSig=e=>key([e.from,e.to,e.kind]);
 const sharedDamage=old.rules.filter(d=>d.kind==='damage').flatMap(d=>d.witnesses.flatMap(t=>{
 const shared=w.edges.filter(e=>t.edges.some(x=>edgeSig(x)===edgeSig(e))).map(edgeSig);
 return shared.length?[{ruleId:d.id,witnessId:t.id,sharedEdges:shared}]:[];
 }));
 // Exact same-branch hidden stems, not same-element root substitution.
 const killing=occ.get(w.roles.killing);
 const monthHidden=getHiddenStems(saju.pillars.month.branch).map(h=>h.stem);
 const sameMonthRoot=killing&&I.includes(helper.tenGod)?monthHidden.includes(killing.stem)&&monthHidden.includes(helper.stem):null;
 const seasonContext=q.id==='food-seasonal-resource-review'?{woodDay:true,summerMonth:true,actualHeatExcess:null}:null;
 return {ruleId:q.id,helperStem:helper.stem,roles:w.roles,edges:w.edges.map(edgeSig),sharedDamage,sameMonthRoot,seasonContext,unresolvedConditions:q.unresolvedConditions,actualEffect:null};
 }));
 return {candidateId:n.id,family:n.family,baselineSupport:old.rules.some(q=>q.kind==='support'&&q.witnesses.length),baselineAny:old.rules.some(q=>q.witnesses.length),paths};
 });
 rows.push({id:c.id,eligible:c.eligible,referenceFamily:c.annotation.expectedFamily,motif:c.annotation.motif,sourceRoleProbes:c.annotation.actors.filter(a=>a.role==='support').map(a=>a.stem),graphs});
}
const probes=[
 ['zp-3752-03','killing-resource-transmission-review','신'],
 ['zp-3750-06','food-killing-resource-alternative-review','신'],
 ['hu-food','food-killing-control-review','임'],
 ['zp-3750-08','food-killing-control-review','정'],
 ['zp-3750-09','food-seasonal-resource-review','계'],
 ['zp-3746-03','wealth-resource-support-review',null],
 ['zp-3746-04','wealth-resource-support-review',null]
];
const examples=probes.map(([id,ruleId,stem])=>{
 const row=rows.find(x=>x.id===id),paths=row.graphs.filter(g=>g.family===row.referenceFamily).flatMap(g=>g.paths.filter(p=>p.ruleId===ruleId&&(!stem||p.helperStem===stem)));
 return {id,ruleId,stem,observed:paths.length>0,paths};
});
for(const id of ['zp-3752-03','zp-3750-06','hu-food','zp-3750-09','zp-3746-03','zp-3746-04'])assert.ok(examples.find(x=>x.id===id).observed,id);
// The金水 exception is a contextual source case, not necessarily 食神制煞.
// Never force the exact control structure to exist to match a chapter label.
const eligible=rows.filter(x=>x.eligible&&Object.hasOwn(sources,x.referenceFamily));
const scoped=eligible.map(x=>({...x,graphs:x.graphs.filter(g=>g.family===x.referenceFamily)}));
const ruleCounts={};for(const r of rows)for(const g of r.graphs)for(const p of g.paths)ruleCounts[p.ruleId]=(ruleCounts[p.ruleId]??0)+1;
const summary={charts:rows.length,eligibleReferenceCases:eligible.length,byFamily:Object.fromEntries(Object.keys(sources).map(f=>{
 const rs=scoped.filter(x=>x.referenceFamily===f);
 const old=rs.filter(x=>x.graphs.some(g=>g.baselineSupport)).length;
 const union=rs.filter(x=>x.graphs.some(g=>g.baselineSupport||g.paths.length)).length;
 return [f,{cases:rs.length,baselineSupportCases:old,combinedStructuralSupportCases:union,additionalCases:union-old}];
})),ruleCounts,sharedDamagePaths:rows.flatMap(x=>x.graphs.flatMap(g=>g.paths)).filter(p=>p.sharedDamage.length).length,sourceProbeHits:examples.filter(x=>x.observed).length,sourceProbeTotal:examples.length};
assert.equal(rows.length,81);
console.log('V55_MULTI_FAMILY_REPLAY '+key({sources,summary,examples,remainingReview:scoped.filter(x=>!x.graphs.some(g=>g.baselineSupport||g.paths.length)).map(x=>({id:x.id,motif:x.motif,family:x.referenceFamily})),scope:'retained-corpus-structural-replay-not-independent-gold',actualSelection:null}));
