import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {getSaju} from '../../src/core/calendar.js';
import {analyzeConditionalJudgment,selectConditionalJudgmentEvidence,CONDITIONAL_JUDGMENT_VERSION} from 'saju-kit/service';
const count=Number(process.env.V51_COUNT??240),offset=Number(process.env.V51_OFFSET??0);
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]);
const counts={charts:0,complete:0,partial:0,scenarios:0,witnesses:0,screenMet:0,completeWitnesses:0,completeMet:0,objectives:0,orderedObjectives:0,closureWitnesses:0,closureEdges:0,closureRoots:0,packetBytes:0,sourceBytes:0,concerns:{},singleRemoval:{},byKind:{},family:{},timesMs:[],boundaryRejections:[],completeConcerns:{},concernCombinations:{},objectiveReasons:{},objectiveReasonsByKind:{},climateObjectives:0,climateOrdered:0,climateReasons:{},singlePacketBytes:0,pairedRelaxation:{},completeEdgesByKind:{}};
const inc=(o,k,n=1)=>o[k]=(o[k]??0)+n;
const bytes=x=>Buffer.byteLength(key(x));
const seen=new Set();
const objectiveReason=(o,complete)=>!complete?'scope-incomplete':o.options.length===0?'no-candidate':o.options.length===1?'single-candidate':!o.screenMetActorIds.length?'multiple-all-pending':!o.reviewActorIds.length?'multiple-all-met':'multiple-differentiated';
const observeObjective=(o,complete,kind)=>{
 const reason=objectiveReason(o,complete);
 assert.equal(Boolean(o.reviewOrder),reason==='multiple-differentiated');
 if(kind==='climate'){counts.climateObjectives++;if(o.reviewOrder)counts.climateOrdered++;inc(counts.climateReasons,reason);return;}
 counts.objectives++;if(o.reviewOrder)counts.orderedObjectives++;
 inc(counts.objectiveReasons,reason);
 inc(counts.objectiveReasonsByKind[kind]??={},reason);
 assert.equal(o.actualPriority,null);
};
for(let i=offset;i<offset+count;i++){
 const missing=i%8===0;
 const initial={y:1960+(i*17)%61,m:1+(i*7)%12,d:2+(i*11)%25,hh:missing?null:(i*5+3)%23,mm:missing?null:(i*13+7)%60};
 // Retain the year, month and known/missing hour stratum. Move only a
 // synthetic date rejected by the frozen calendar. All other errors fail.
 let birth=initial;
 for(let shift=0;;shift++){
  try{getSaju(birth);break;}catch(e){
   if(!['time-required','clock-policy-open'].includes(e.code)||shift>=2)throw e;
   const next={...birth,d:birth.d+1};
   counts.boundaryRejections.push({index:i,code:e.code,rejected:birth,replacement:next});
   birth=next;
  }
 }
 assert.ok(!seen.has(key(birth)));seen.add(key(birth));
 const targets=[{y:2025+i%4,m:1+(i*5)%12,d:3+(i*7)%25,hh:9,mm:17,timeBasis:'UTC+09:00'}];
 const start=performance.now();
 const r=analyzeConditionalJudgment({birth,birthBasis:'verified-chart',gender:i%2?'여':'남',targets,transitLayers:['daeun','seun','wolun','ilun'],policy:CONDITIONAL_JUDGMENT_VERSION});
 counts.timesMs.push(performance.now()-start);counts.charts++;inc(counts,r.completeHour?'complete':'partial');
 const frame=r.review.frames[0],p=r.priorities.frames[0];
 assert.equal(r.selectionAuthority,false);assert.equal(r.priorities.usefulElement,null);
 for(const s of frame.scenarios){
 counts.scenarios++;
 const packet=selectConditionalJudgmentEvidence(r,{frameIndex:0,activeLayers:s.activeLayers});
 assert.deepEqual(packet.candidates,s.candidates);
 assert.equal(packet.actualOutcome,null);
 const edgeMap=new Map(packet.evidence.edges.map(e=>[e.id,e]));
 const roots=new Set(packet.evidence.rootReviews.flatMap(x=>x.roots.map(r=>r.id)));
 const contacts=new Set(packet.evidence.contacts.map(c=>c.id));
 const raw=new Map(packet.evidence.patternCandidates.map(c=>[c.candidateId,c]));
 for(const c of packet.candidates){
 const ws=raw.get(c.candidateId).rules.flatMap(q=>q.witnesses.map(w=>[q.ruleId,w.id]));
 assert.deepEqual(c.witnesses.map(w=>[w.ruleId,w.witnessId]),ws);
 const family=raw.get(c.candidateId).family;
 for(const w of c.witnesses){
 counts.witnesses++;counts.closureWitnesses++;const met=w.screen==='root-contact-screen-met';if(met)counts.screenMet++;
 if(s.completeScope){counts.completeWitnesses++;if(met)counts.completeMet++;}
 const kind=counts.byKind[w.kind]??={total:0,met:0};kind.total++;if(met)kind.met++;
 const fam=counts.family[family]??={total:0,met:0};fam.total++;if(met)fam.met++;
 for(const concern of new Set(w.concerns)){inc(counts.concerns,concern);if(s.completeScope)inc(counts.completeConcerns,concern);}
 if(s.completeScope&&!met){
 const cs=[...new Set(w.concerns)].sort();
 inc(counts.concernCombinations,key(cs));
 // Exactly two exclusions from a fixed screen, not a causal intervention.
 if(cs.length===2&&!cs.some(c=>['scope-incomplete','co-presence-only','hidden-actor-access-unresolved','combination-outcome-unresolved'].includes(c)))inc(counts.pairedRelaxation,key(cs));
 }
 // Only remove a single named concern in an analytical sensitivity
 // experiment. Do not treat missing scope or co-presence as relaxable.
 if(s.completeScope&&!met&&w.concerns.length===1&&!['co-presence-only','hidden-actor-access-unresolved','combination-outcome-unresolved'].includes(w.concerns[0]))inc(counts.singleRemoval,w.concerns[0]);
 for(const id of w.edgeIds)assert.ok(edgeMap.has(id));
 }
 for(const t of c.threats){assert.ok(c.witnesses.some(w=>wk(w)===wk(t.threat)));for(const ref of t.rescueRefs){const w=c.witnesses.find(w=>wk(w)===wk(ref));assert.equal(w.threatWitnessId,t.threat.witnessId);assert.equal(w.threatRuleId,t.threat.ruleId);}}
 }
 for(const e of edgeMap.values()){for(const id of [...e.sourceRootIds,...e.targetRootIds]){assert.ok(roots.has(id));counts.closureRoots++;}for(const id of e.combinationContactIds)assert.ok(contacts.has(id));counts.closureEdges++;if(s.completeScope){const k=counts.completeEdgesByKind[e.kind]??={total:0,met:0,concerns:{}};k.total++;if(e.screen==='root-contact-screen-met')k.met++;for(const c of e.concerns)inc(k.concerns,c);}}
 const objective=p.scenarios.find(x=>key(x.activeLayers)===key(s.activeLayers));
 assert.deepEqual(packet.objectives.candidates,objective.candidates);
 for(const c of objective.candidates){for(const o of c.supportObjectives)observeObjective(o,s.completeScope,'support');for(const o of c.rescueObjectives)observeObjective(o,s.completeScope,'rescue');}
 for(const c of objective.climate)for(const g of c.groups??[c.ungrouped])for(const m of g.members)observeObjective(m,s.completeScope,'climate');
 // Report all-scenario sum and one full-current-scenario packet separately.
 counts.packetBytes+=bytes(packet);
 if(s===frame.scenarios.at(-1))counts.singlePacketBytes+=bytes(packet);
 }
 counts.sourceBytes+=bytes({review:r.review,priorities:r.priorities,direction:r.direction});
 if(i%20===19)console.log('V51_PROGRESS '+(i+1));
}
assert.equal(counts.charts,count);assert.equal(counts.complete+counts.partial,count);assert.ok(counts.closureWitnesses>0&&counts.closureEdges>0);
assert.equal(Object.values(counts.objectiveReasons).reduce((a,b)=>a+b,0),counts.objectives);
assert.equal(Object.values(counts.climateReasons).reduce((a,b)=>a+b,0),counts.climateObjectives);
const times=counts.timesMs.sort((a,b)=>a-b);delete counts.timesMs;
console.log('V51_CONDITIONAL_AUDIT '+key({...counts,medianMs:times[Math.floor(times.length/2)],p95Ms:times[Math.floor((times.length-1)*.95)],scope:'deterministic-synthetic-chart-panel-not-expert-labels',sizeComparison:'sum-of-all-scenario-packets-vs-full-result-once-per-chart'}));
