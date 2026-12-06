import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {projectHiddenRouteContext as run} from './hidden-route-context-v1.mjs';
import {projectHiddenRouteAlternatives as baseline} from './hidden-route-alternatives-v1.mjs';
const cases=JSON.parse(readFileSync(new URL('../../test/fixtures/pattern-outcome-role-policy-source-v1.json',import.meta.url))).cases;
const chart=ps=>({pillars:Object.fromEntries(['year','month','day','hour'].map((p,i)=>[p,ps[i]?{stem:ps[i][0],branch:ps[i][1],text:ps[i]}:null]))});
const key=JSON.stringify;
function audit(charts){const t={charts:0,mappings:0,matches:0,same:0,transitions:{},anchors:{},rootPairs:0,sharedRootPairs:0,edges:0,changedBasis:0,changedBlockers:0};
 for(const saju of charts){const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}),m=r.efficacyReview.mechanismReview,before=key(r),o=run(saju,r),b=baseline(saju,r);t.charts++;
  assert.equal(o.selectionAuthority,false);assert.equal(o.effective,null);assert.equal(o.rows.length,b.rows.reduce((n,x)=>n+x.alternatives.length,0));
  for(const x of o.rows){t.mappings++;const q=b.rows.find(q=>q.candidateId===x.candidateId&&q.ruleId===x.ruleId&&q.witnessId===x.witnessId),a=q.alternatives.find(a=>key(a.actors)===key(x.actors));assert.ok(a);assert.deepEqual(x.matches.map(v=>v.witnessId),a.ownerWitnessIds);
   const c=m.candidates.find(c=>c.candidateId===x.candidateId),v=r.reviews.find(v=>v.candidateId===x.candidateId),med=x.ruleId==='killing-resource-day-mediation';
   const read=id=>med?c.rolePriority.killingStrategies.mediation.find(p=>p.id===id).conditionalStatus:c.routes.find(p=>p.ruleId===x.ruleId&&p.witnessId===id).status;
   assert.equal(x.original.status,read(x.witnessId));
   for(const match of x.matches){t.matches++;assert.equal(match.context.status,read(match.witnessId));assert.equal(match.statusEqual,read(x.witnessId)===read(match.witnessId));t.same+=Number(match.statusEqual);const k=x.original.status+'>'+match.context.status;t.transitions[k]=(t.transitions[k]??0)+1;t.anchors[match.anchorCoverage]=(t.anchors[match.anchorCoverage]??0)+1;
    if(!med){const rule=v.rules.find(q=>q.id===x.ruleId);const original=rule.witnesses.find(w=>w.id===x.witnessId),target=rule.witnesses.find(w=>w.id===match.witnessId);const signature=(w,mapper)=>(w.anchorBindings??[]).map(b=>key([mapper(b.anchorId),b.targetId==null?null:mapper(b.targetId),b.basis,b.independentSlots??null,b.edge?[b.edge.kind,mapper(b.edge.from),mapper(b.edge.to)]:null])).sort();assert.deepEqual(match.mappedOriginalAnchorOptions,signature(original,id=>x.actors[id]??id));assert.deepEqual(match.alternativeAnchorOptions,signature(target,id=>id));}
   }
   for(const p of x.rootSharing){t.rootPairs++;const u=m.rootContext.occurrences.find(r=>r.id===p.hiddenId),v=m.rootContext.occurrences.find(r=>r.id===p.visibleId);assert.deepEqual(p.commonUncontestedRootIds,u.uncontestedRootIds.filter(id=>v.uncontestedRootIds.includes(id)));t.sharedRootPairs+=Number(p.commonUncontestedRootIds.length>0);assert.equal(p.independentSupplyConfirmed,null);}
   for(const e of x.edges){t.edges++;const a=m.groundedSupply.actions.find(a=>a.edgeId===e.originalActionId),b=m.groundedSupply.actions.find(a=>a.edgeId===e.alternativeActionId);assert.equal(b.from,x.actors[a.from]);assert.equal(b.to,x.actors[a.to]);assert.equal(a.kind,b.kind);assert.deepEqual(e.originalBlockers,a.contextBlockers);assert.deepEqual(e.alternativeBlockers,b.contextBlockers);t.changedBasis+=Number(a.sourceBasis!==b.sourceBasis);t.changedBlockers+=Number(key(a.contextBlockers)!==key(b.contextBlockers));}
   assert.equal(x.substitutionConfirmed,null);assert.equal(x.effective,null);
  }assert.equal(key(r),before);
 }console.log(key(t));return t;}
test('source development cases',()=>assert.equal(audit(cases.flatMap(c=>[chart(c.pillars),chart([...c.pillars.slice(0,3),null])])).charts,24));
test('fixed-three-pillar probes',()=>{const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];const t=audit(dates.flatMap(b=>[getSaju(b),...Array.from({length:12},(_,i)=>getSaju({...b,hh:i*2,mm:0}))]));assert.equal(t.charts,52);assert.ok(t.matches>0);assert.ok(t.sharedRootPairs>0);});
