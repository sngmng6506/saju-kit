import {countFormationCompletions} from './formation-supply-scenarios.js';
const keys=['total','satisfied','blocked','unresolved'],unique=xs=>[...new Set(xs)];
const zero=()=>Object.fromEntries(keys.map(k=>[k,0n]));
const encode=x=>Object.fromEntries(keys.map(k=>[k,x[k].toString()]));
const any=ids=>ids.map(routeId=>[{routeId,effective:true}]);
const none=ids=>[unique(ids).map(routeId=>({routeId,effective:false}))];
// An objective is AND over clauses; each clause is OR over conjunctions
// of exact route literals. Branch only on unresolved objective literals;
// count all remaining formation variables analytically using V58.
export function countJointObjective(formula,objectives,assumptions=new Map(),limit=4096){
 const valid=new Set(formula.variables),clauses=objectives.flatMap(o=>o.clauses);
 if(clauses.some(c=>c.some(t=>t.some(l=>!valid.has(l.routeId)||typeof l.effective!=='boolean'))))throw Error('joint objective literal mismatch');
 const baseline=countFormationCompletions(formula,assumptions,true);
 let visits=0,exhausted=false;
 const recurse=a=>{
 if(++visits>limit){exhausted=true;return null;}
 const pending=[];
 for(const clause of clauses){
 const possible=clause.filter(term=>term.every(l=>a.get(l.routeId)==null||a.get(l.routeId)===l.effective));
 if(!possible.length)return zero();
 if(possible.some(term=>term.every(l=>a.get(l.routeId)===l.effective)))continue;
 pending.push(possible);
 }
 if(!pending.length){const q=countFormationCompletions(formula,a,true);return Object.fromEntries(keys.map(k=>[k,BigInt(q[k])]));}
 const ids=pending.flatMap(c=>c.flatMap(t=>t.filter(l=>a.get(l.routeId)==null).map(l=>l.routeId))),frequency=new Map();
 for(const id of ids)frequency.set(id,(frequency.get(id)??0)+1);
 const id=[...frequency].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0];
 if(id===undefined)throw Error('joint unresolved variable missing');
 const yes=recurse(new Map([...a,[id,true]]));if(yes===null)return null;
 const no=recurse(new Map([...a,[id,false]]));if(no===null)return null;
 return Object.fromEntries(keys.map(k=>[k,yes[k]+no[k]]));
 };
 const result=recurse(new Map(assumptions));
 if(result&& (keys.some(k=>result[k]<0n||result[k]>BigInt(baseline[k]))||result.total!==result.satisfied+result.blocked+result.unresolved))throw Error('joint objective count mismatch');
 return {status:exhausted?'budget-exceeded':'exact',visits,counts:result?encode(result):null};
}
export function buildJointObjectives(views,selection){
 const objectives=[],workRows=[];
 const push=(id,clauses,reference)=>objectives.push({id,clauses,reference});
 const invalid=()=>{throw Error('joint selection unavailable in selected review');};
 if(selection.balance){
 const b=views.balance?.review?.branches.find(x=>x.assumedDirection===selection.balance.direction);if(!b)invalid();
 const p=b.partition;push('balance',[any(p.positiveIds),...(selection.balance.avoidDamage?[none(p.damageIds)]:[])],selection.balance);
 }
 if(selection.climate){
 const s=selection.climate,b=views.climate?.review?.branches.find(x=>x.assumedDirection===s.direction),src=b?.sources.find(x=>x.sourceId===s.sourceId),g=src?.groups.find(x=>x.groupIndex===s.groupIndex&&x.memberIndex===s.memberIndex);if(!g)invalid();
 if(selection.balance&&selection.balance.direction!==s.direction)invalid();
 const clauses=g.members.length?g.members.map(m=>m.options.filter(o=>o.screenMet).map(o=>unique(o.contactRouteIds).map(routeId=>({routeId,effective:false})))):[[]];
 push('climate',clauses,{...s,kind:src.kind,when:src.when,conditionResolved:false});
 }
 if(selection.bodyUse){
 const s=selection.bodyUse,b=views.bodyUse?.review?.contexts.find(x=>x.contextId===s.contextId)?.scenarios.find(x=>x.scenarioId===s.scenarioId);if(!b?.partition)invalid();
 push('body-use',[any(b.partition.positiveIds),...(s.avoidBodyDamage?[none(b.partition.damageIds)]:[])],s);
 }
 if(selection.mangpai){
 for(const id of selection.mangpai.workIds){const w=views.mangpai?.review?.rows.find(x=>x.workId===id);if(!w)invalid();workRows.push(w);}
 push('mangpai',workRows.flatMap(w=>w.edges.map(e=>any(e.routeIds))),{...selection.mangpai,partition:views.mangpai.partition});
 }
 const roleConflicts=[];
 if(workRows.length===2){const [a,b]=workRows;for(const x of a.assignments)if(b.assignments.some(y=>y.actorId===x.actorId&&y.role!==x.role))roleConflicts.push({actorId:x.actorId,workIds:[a.workId,b.workId],actualConflict:null});}
 return {objectives,roleConflicts};
}
export function compareJointObjectives(formula,objectives,assumptions=new Map(),roleConflicts=[],limit=4096){
 if(!objectives.length||objectives.length>4)throw Error('joint objective scope');
 const baseline=countFormationCompletions(formula,assumptions,true),n=1<<objectives.length,subsets=[];
 for(let mask=1;mask<n;mask++){
 const selected=objectives.filter((o,i)=>mask&(1<<i)),result=countJointObjective(formula,selected,assumptions,limit);
 subsets.push({mask,objectiveIds:selected.map(o=>o.id),...result});
 }
 const joint=subsets[n-2],singles=subsets.filter(s=>s.objectiveIds.length===1),exact=subsets.every(s=>s.status==='exact');
 for(const s of subsets)if(s.counts)for(const t of subsets)if(t.counts&&s.mask!==t.mask&&(s.mask&t.mask)===s.mask&&keys.some(k=>BigInt(t.counts[k])>BigInt(s.counts[k])))throw Error('joint subset monotonicity');
 const minimalConflicts=baseline.satisfied==='0'?[]:subsets.filter(s=>s.counts?.satisfied==='0'&&subsets.filter(t=>t.mask!==s.mask&&(t.mask&s.mask)===t.mask).every(t=>t.counts&&t.counts.satisfied!=='0')).map(s=>s.objectiveIds);
 const state=baseline.satisfied==='0'?'no-modeled-formation':!joint.counts?'budget-exceeded':joint.counts.satisfied!=='0'?'jointly-possible':singles.some(s=>s.counts?.satisfied==='0')?'individual-obstruction':singles.every(s=>s.counts&&s.counts.satisfied!=='0')?'joint-only-obstruction':'incomplete-comparison';
 return {baseline,objectives,subsets,joint,state,minimalConflicts,conflictSearchComplete:exact,roleConflicts,jointUnderFixedMangpaiRoles:roleConflicts.length?false:joint.counts?joint.counts.satisfied!=='0':null,actualFormation:null,actualPreference:null};
}
