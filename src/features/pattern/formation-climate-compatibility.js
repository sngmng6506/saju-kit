import {partitionBalanceFormation} from './formation-balance-compatibility.js';
const unique=xs=>[...new Set(xs)],keys=['total','satisfied','blocked','unresolved'];
const zeros=()=>Object.fromEntries(keys.map(k=>[k,0n]));
// A climate screen is a separate hypothesis: an exact, already screened
// actor is not counted if ANY of its linked covered contact routes is
// assumed effective. This is not an inference of actual restriction.
export function partitionClimateFormation(formula,positiveIds,damageIds,members,assumptions=new Map()){
 const native=partitionBalanceFormation(formula,positiveIds,damageIds,assumptions),valid=new Set(formula.variables);
 const byActor=new Map();
 for(const m of members)for(const o of m.options){
 const ids=unique(o.contactRouteIds).sort();
 if(ids.some(id=>!valid.has(id)))throw Error('climate contact route outside formula');
 if(byActor.has(o.actorId)&&JSON.stringify(byActor.get(o.actorId))!==JSON.stringify(ids))throw Error('climate actor contact mismatch');
 byActor.set(o.actorId,ids);
 }
 const ready=members.length>0&&members.every(m=>m.options.length>0);
 const actors=[...byActor].filter(([,ids])=>ids.length>0).map(([id])=>id);
 // Selected V4 covers only the four natal stems and declared transit
 // stems. Bound the actor-subset work, never enumerate route assignments.
 if(actors.length>12)throw Error('climate screen actor subset exceeds supported scope');
 const index=new Map(actors.map((id,i)=>[id,i])),n=1<<actors.length;
 const cells=[false,true].flatMap(p=>[false,true].flatMap(d=>[false,true].map(s=>({positiveEffective:p,damageEffective:d,climateScreenRetained:s,counts:zeros()}))));
 const add=(p,d,s,counts)=>{const cell=cells.find(c=>c.positiveEffective===p&&c.damageEffective===d&&c.climateScreenRetained===s);for(const k of keys)cell.counts[k]+=BigInt(counts[k]);};
 if(!ready){for(const row of native.cells)add(row.positiveEffective,row.damageEffective,false,row.counts);}
 else {
 const cache=new Map(),subset=[];
 // Count all worlds with contacted-actor set contained in mask.
 // A single route contacting several actors is still one variable.
 for(let mask=0;mask<n;mask++){
 const forbidden=unique(actors.flatMap((id,i)=>mask&(1<<i)?[]:byActor.get(id))).sort(),key=JSON.stringify(forbidden);
 let result=cache.get(key);
 if(!result){
 if(forbidden.some(id=>assumptions.get(id)===true))result=native.cells.map(()=>zeros());
 else{const a=new Map(assumptions);for(const id of forbidden)a.set(id,false);result=partitionBalanceFormation(formula,positiveIds,damageIds,a).cells.map(row=>Object.fromEntries(keys.map(k=>[k,BigInt(row.counts[k])])));}
 cache.set(key,result);
 }
 subset.push(result.map(row=>({...row})));
 }
 // Subset Moebius inversion: exact, mutually exclusive contact sets.
 for(let i=0;i<actors.length;i++)for(let mask=0;mask<n;mask++)if(mask&(1<<i)){
 const prior=subset[mask^(1<<i)];for(let j=0;j<4;j++)for(const k of keys)subset[mask][j][k]-=prior[j][k];
 }
 for(let mask=0;mask<n;mask++){
 const retained=members.every(m=>m.options.some(o=>!index.has(o.actorId)||!(mask&(1<<index.get(o.actorId)))));
 for(let j=0;j<4;j++)add(native.cells[j].positiveEffective,native.cells[j].damageEffective,retained,subset[mask][j]);
 }
 }
 for(const row of cells){
 const q=row.counts;
 if(keys.some(k=>q[k]<0n)||q.total!==q.satisfied+q.blocked+q.unresolved)throw Error('climate cell count mismatch');
 }
 for(const b of native.cells)for(const k of keys){
 const sum=cells.filter(x=>x.positiveEffective===b.positiveEffective&&x.damageEffective===b.damageEffective).reduce((a,x)=>a+x.counts[k],0n);
 if(sum!==BigInt(b.counts[k]))throw Error('climate partition balance marginal mismatch');
 }
 const sat=BigInt(native.counts.satisfied),screenSat=cells.filter(x=>x.climateScreenRetained).reduce((a,x)=>a+x.counts.satisfied,0n);
 return {counts:native.counts,initialScreenReady:ready,contactActorIds:actors,cells:cells.map(x=>({...x,counts:Object.fromEntries(keys.map(k=>[k,x.counts[k].toString()])),actualFormation:null})),screenAndFormationPossible:screenSat>0n,screenRequiredForModeledFormation:sat===0n?null:screenSat===sat,formationWithoutScreenPossible:screenSat<sat,allThreeScreenCompatible:cells.some(x=>x.positiveEffective&&x.climateScreenRetained&&x.counts.satisfied>0n),allThreeWithoutDesignatedDamage:cells.some(x=>x.positiveEffective&&!x.damageEffective&&x.climateScreenRetained&&x.counts.satisfied>0n),actualAdequacy:null};
}
export function reviewClimateBranch(formula,branch,climate,groundedIds,assumptions=new Map()){
 const grounded=new Set(groundedIds),byActor=new Map(branch.actors.map(a=>[a.actorId,a]));
 const balance=branch.actors.filter(a=>a.balanceMembership===true);
 const positiveIds=unique(balance.flatMap(a=>a.pattern.filter(r=>r.grounded&&grounded.has(r.routeId)).map(r=>r.routeId)));
 const damageIds=unique(balance.flatMap(a=>a.damage.filter(r=>grounded.has(r.routeId)).map(r=>r.routeId)));
 const member=(source,groupIndex,m,memberIndex)=>{
 const options=m.options.map(o=>{
 const a=byActor.get(o.actorId);
 if(!a||a.stem!==m.stem||!a.climate.some(x=>x.sourceId===source.sourceId&&x.groupIndex===groupIndex&&x.stem===m.stem&&x.screenMet===o.screenMet))throw Error('climate member actor reference mismatch');
 return {actorId:a.actorId,stem:a.stem,screenMet:o.screenMet,balanceMembership:a.balanceMembership,contactRouteIds:unique(a.climateContacts.filter(r=>grounded.has(r.routeId)).map(r=>r.routeId)),actualAdequacy:null};
 });
 return {stem:m.stem,memberIndex,observed:m.observed,options,actualAdequacy:null};
 };
 const group=(source,g,groupIndex,memberIndex=null)=>{
 const members=g.members.flatMap((m,i)=>memberIndex===null||i===memberIndex?[member(source,groupIndex,m,i)]:[]);
 const screen=members.map(m=>({options:m.options.filter(o=>o.screenMet)}));
 return {groupIndex,memberIndex,scope:groupIndex===null?'ungrouped-member-only':'listed-group-screen',members,partition:partitionClimateFormation(formula,positiveIds,damageIds,screen,assumptions),actualAdequacy:null};
 };
 const sources=climate.map(source=>({sourceId:source.sourceId,kind:source.kind,when:source.when,conditionResolved:false,groups:source.groups===null?(source.ungrouped?.members??[]).map((_,i)=>group(source,source.ungrouped,null,i)):source.groups.map((g,i)=>group(source,g,i)),actualAdequacy:null}));
 return {assumedDirection:branch.assumedDirection,positiveIds,damageIds,sources,actualUsefulElement:null};
}
