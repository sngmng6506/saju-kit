import test from 'node:test';
import assert from 'node:assert/strict';
import {getSaju,analyzePatternOutcomeV10} from '../../src/index.js';
import {analyzeHourWitnessResearch as run} from './hour-witness-v1.mjs';
const dates=[{y:1991,m:7,d:12},{y:1993,m:6,d:19},{y:1996,m:2,d:11},{y:2000,m:2,d:9}];
const key=JSON.stringify;
const order=xs=>xs.map(key).sort().map(x=>JSON.parse(x));
function replay(saju){
 const r=analyzePatternOutcomeV10({saju,birthBasis:'verified-chart',policy:'pattern-outcome-decision-v10'}),rows=new Map();
 const occurrence=id=>{
  const g=r.access.groups.find(g=>g.id===id);
  if(g)return [id,g.kind,g.element,order(g.positions.map(p=>[p,saju.pillars[p].branch]))];
  const p=saju.pillars[id.split(':')[1]];assert.ok(p);return [id,p.stem,p.branch];
 };
 const edge=e=>[occurrence(e.from),occurrence(e.to),e.kind];
 const signature=(q,w)=>[q.id,order(Object.entries(w.roles).map(([k,v])=>[k,occurrence(v)])),order(w.edges.map(edge))];
 for(const c of r.reviews){
  const p=r.decisionReview.conditionalInterpretation.candidates.find(p=>p.candidateId===c.candidateId);
  const conditional=[...p.formationRoutes,...p.breakageRoutes,...p.regulationRoutes,...p.exceptionRoutes,...p.rescueRoutes.flatMap(t=>t.alternatives)];
  for(const q of c.rules)for(const w of q.witnesses){
   const t=q.kind==='rescue'?c.rules.find(t=>t.id===q.threatRuleId):null;
   const tw=t?.witnesses.find(tw=>tw.id===w.threatWitnessId);
   if(q.kind==='rescue'){assert.equal(t?.kind,'damage');assert.ok(tw);}
   const kind=q.kind==='support'&&q.impact==='conditional-regulation-not-confirmed-support'?'regulation':q.kind;
   const id=key([c.candidateId,c.family,kind,signature(q,w),t?signature(t,tw):null]);
   assert.ok(!rows.has(id));
   const hypothesis=conditional.find(a=>a.ruleId===q.id&&a.witnessId===w.id)?.hypothesis??null;
   rows.set(id,{candidateAnchors:order(c.anchorIds.map(occurrence)),
    anchorBindings:order((w.anchorBindings??[]).map(b=>[occurrence(b.anchorId),b.targetId==null?null:occurrence(b.targetId),b.basis??null,b.edge?edge(b.edge):null,b.independentSlots??null])),
    edgeScreens:order(w.edges.map(e=>[edge(e),e.screen??null,[...(e.blockers??[])].sort()])),hypothesis});
  }
 }
 return rows;
}
for(const birth of dates)test('exact witness and threat replay '+key(birth),()=>{
 const saju=getSaju(birth),before=key(saju),o=run({saju,birthBasis:'verified-chart'}),p=replay(saju);
 assert.equal(key(saju),before);assert.equal(o.effective,null);assert.equal(o.selectionAuthority,false);
 const complete=Array.from({length:12},(_,i)=>{const s=getSaju({...birth,hh:i*2,mm:0});for(const k of ['year','month','day'])assert.deepEqual(s.pillars[k],saju.pillars[k]);assert.equal(o.completionBranches[i],s.pillars.hour.branch);return replay(s);});
 const expected=new Set([p,...complete].flatMap(m=>[...m.keys()]));
 assert.equal(o.rows.length,expected.size);assert.deepEqual(new Set(o.rows.map(r=>key(r.identity))),expected);
 const counts={};
 for(const row of o.rows){
  const id=key(row.identity),seen=complete.flatMap((m,i)=>m.has(id)?[i]:[]);
  assert.equal(row.partialObserved,p.has(id));assert.deepEqual(row.partialContext,p.get(id)??null);
  if(row.partialContext)assert.equal(row.partialContext.hypothesis,null);
  assert.equal(row.observedCount,seen.length);assert.deepEqual(row.variants.flatMap(v=>v.branchIndices).sort((a,b)=>a-b),seen);
  assert.equal(new Set(row.variants.map(v=>key(v.context))).size,row.variants.length);
  for(const v of row.variants)for(const i of v.branchIndices)assert.deepEqual(v.context,complete[i].get(id));
  assert.equal(row.presence,seen.length===12?'all-completions':seen.length===0?'partial-only':'some-completions');
  assert.equal(row.contextInvariant,seen.length===12?row.variants.length===1:null);
  assert.equal(row.effective,null);assert.equal(row.selectionAuthority,false);
  assert.equal(row.identity[4]!==null,row.identity[2]==='rescue');
  const c=counts[row.identity[2]]??=[0,0,0,0];c[0]++;c[1]+=seen.length===12;c[2]+=row.contextInvariant===true;c[3]+=seen.length===0;
 }
 console.log(key({counts}));
});
test('reject guessed or complete charts',()=>{
 assert.throws(()=>run({saju:getSaju(dates[0]),birthBasis:'provisional-chart'}),/Verified fixed three pillars/);
 assert.throws(()=>run({saju:getSaju({...dates[0],hh:12,mm:0}),birthBasis:'verified-chart'}),/Verified fixed three pillars/);
 assert.throws(()=>run({birthBasis:'verified-chart'}));
});
