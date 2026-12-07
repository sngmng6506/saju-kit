// Research-only adapter for trusted native candidate evidence.
import assert from 'node:assert/strict';
import {analyzeRetention} from './v29-retention.mjs';
const key=r=>JSON.stringify([r.ruleId,r.witnessId]);
const endpoints=es=>es.flatMap(e=>[e.from,e.to]);
const term=w=>({required:[...Object.values(w.roles),...endpoints(w.edges)],options:(w.anchorBindings??[]).map(b=>[b.anchorId,b.targetId,...(b.edge?endpoints([b.edge]):[])].filter(Boolean))});
const survives=(r,removed)=>r.required.every(x=>!removed.includes(x))&&(!r.options.length||r.options.some(o=>o.every(x=>!removed.includes(x))));
const sorted=xs=>[...xs].sort();
export function auditNativeRetention(q,a,b,m){
 assert.equal(q.candidateId,a.candidateId);assert.equal(q.candidateId,b.candidateId);assert.equal(q.candidateId,m.candidateId);
 const entries=new Map(),groups=new Map(),status=new Map(m.routes.map(r=>[key(r),r.status]));
 for(const rule of q.rules)for(const w of rule.witnesses){
  const id=key({ruleId:rule.id,witnessId:w.id});assert.ok(!entries.has(id));assert.ok(status.has(id));
  const row={id,state:status.get(id),...term(w)};entries.set(id,row);
  if(rule.kind==='support'&&rule.impact!=='conditional-regulation-not-confirmed-support'){
   const target=w.roles.target??null,gid='support:'+JSON.stringify([rule.id,target]);
   if(!groups.has(gid))groups.set(gid,{id:gid,target,threat:null,routes:[]});
   groups.get(gid).routes.push(row);
  }
 }
 for(const t of b.threatCoverage){
  const threat=entries.get(key(t.threat));assert.ok(threat);
  const routes=t.alternatives.map(r=>{const x=entries.get(key(r));assert.ok(x);return x;});
  const id='threat:'+key(t.threat);assert.ok(!groups.has(id));groups.set(id,{id,target:null,threat,routes});
 }
 const results=[...groups.values()].map(g=>({...g,observed:analyzeRetention(g.routes.map(r=>({...r,state:'supported'}))).supported,filtered:analyzeRetention(g.routes)}));
 let singleChecks=0,pairChecks=0,budgetGroups=0;
 const lost=(g,removed)=>{
  if(g.target&&removed.includes(g.target)||g.threat&&!survives(g.threat,removed)||!g.routes.length)return false;
  const direct=!g.routes.some(r=>survives(r,removed));
  if(g.observed.status==='complete')assert.equal(g.observed.minimalLossSets.some(t=>t.every(x=>removed.includes(x))),direct);
  return direct;
 };
 const single=new Map();
 for(const c of a.candidates){
  const ids=results.filter(g=>lost(g,[c.occurrenceId])).map(g=>g.id);
  assert.deepEqual(sorted(ids),sorted(c.observedRouteDependencyKeys));single.set(c.occurrenceId,ids);singleChecks++;
 }
 const pairs=new Map(a.pairDependencies.map(p=>[JSON.stringify(sorted(p.occurrenceIds)),p.jointOnlyDependencyKeys]));
 for(let i=0;i<a.candidates.length;i++)for(let j=i+1;j<a.candidates.length;j++){
  const x=a.candidates[i],y=a.candidates[j];if(x.anchorAlias||y.anchorAlias)continue;
  const ids=results.filter(g=>lost(g,[x.occurrenceId,y.occurrenceId])&&!single.get(x.occurrenceId).includes(g.id)&&!single.get(y.occurrenceId).includes(g.id)).map(g=>g.id);
  assert.deepEqual(sorted(ids),sorted(pairs.get(JSON.stringify(sorted([x.occurrenceId,y.occurrenceId])))??[]));pairChecks++;
 }
 let conditionalOnly=0,commonChanged=0,higherOrder=0;
 for(const g of results){
  const {supported,conditional}=g.filtered;
  if([g.observed,supported,conditional].some(x=>x.status==='budget-exceeded'))budgetGroups++;
  if(supported.status==='no-observed-route'&&conditional.status==='complete')conditionalOnly++;
  if(supported.status==='complete'&&conditional.status==='complete'){
   assert.ok(conditional.commonActors.every(x=>supported.commonActors.includes(x)));
   if(conditional.commonActors.length<supported.commonActors.length)commonChanged++;
  }
  if(g.observed.status==='complete'&&g.observed.minimalLossSets.some(t=>t.length>2&&t.every(id=>a.candidates.some(c=>c.occurrenceId===id&&!c.anchorAlias))&&(!g.target||!t.includes(g.target))&&(!g.threat||survives(g.threat,t))))higherOrder++;
 }
 return {groups:results.length,singleChecks,pairChecks,budgetGroups,conditionalOnly,commonChanged,higherOrder};
}
