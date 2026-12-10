import {elementRelation} from '../../src/core/elements.js';
import {tracePressureDependencies} from '../../src/features/pattern/outcome-pressure-dependency.js';
import {reviewRootDependencies} from './v58-root-dependency.mjs';
import {buildConditionalFormation,evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const unique=xs=>[...new Set(xs)],key=(...xs)=>JSON.stringify(xs),inc=(o,k)=>o[k]=(o[k]??0)+1;
const relation=(a,b,kind)=>{const r=elementRelation(a.element,b.element);return r.type===kind&&r.direction==='left-to-right';};
// This is a supply-side topology screen, not an efficacy or force model.
// Every known visible controller is retained in the wider inventory.
function supplyOptions(p,byId){
 const options=p.rootIds.length?[{donorActorId:null,actorIds:[p.actorId]}]:[];
 for(const id of p.rootedGenerationIds){
 const d=byId.get(id);
 if(!d||!d.rootIds.length||d.combinationContactIds.length||!relation(d,p,'generate'))throw Error('pressure chain donor mismatch');
 options.push({donorActorId:id,actorIds:unique([p.actorId,id])});
 }
 return options;
}
export function buildPressureChain(profiles,mode){
 if(!['rooted','all-visible'].includes(mode))throw Error('invalid pressure inventory');
 const byId=new Map(profiles.map(p=>[p.actorId,p]));
 if(byId.size!==profiles.length)throw Error('duplicate pressure profile');
 const supply=new Map(profiles.map(p=>[p.actorId,supplyOptions(p,byId)]));
 const pressures=profiles.flatMap(a=>profiles.filter(b=>a!==b&&relation(a,b,'control')&&(mode==='all-visible'||supply.get(a.actorId).length)).map(b=>({id:key(a.actorId,b.actorId),controllerActorId:a.actorId,targetActorId:b.actorId,controllerSupplyObserved:supply.get(a.actorId).length>0,actualRestriction:null})));
 const incoming=ids=>unique(pressures.filter(p=>ids.includes(p.targetActorId)).map(p=>p.id));
 const blockers=ids=>ids.flatMap(id=>byId.get(id).combinationContactIds.map(c=>key('combination-contact',id,c)));
 const paths=pressures.flatMap(p=>{
 const c=byId.get(p.controllerActorId),t=byId.get(p.targetActorId);
 return profiles.filter(h=>h!==c&&h!==t).flatMap(h=>{
 const kinds=[...(relation(h,c,'control')?['protection']:[]),...(relation(c,h,'generate')&&relation(h,t,'generate')?['mediation']:[])];
 return kinds.flatMap(kind=>supply.get(h.actorId).map(o=>({id:key(p.id,kind,h.actorId,o.donorActorId),targetPressureId:p.id,kind,helperActorId:h.actorId,donorActorId:o.donorActorId,dependencies:incoming(o.actorIds),otherBlockers:blockers(o.actorIds),actualRelief:null})));
 });
 });
 return {pressures,paths,optionsByActor:supply,incoming,blockers};
}
export function reviewSupplyChain(graph,closure,grounded){
 const ranks=new Map(closure.pressureRanks.map(p=>[p.id,p.rank]));
 const actorReview=id=>{
 const options=graph.optionsByActor.get(id);
 if(!options?.length)throw Error('grounded supply chain basis missing');
 const rows=options.map(o=>{
 const dependencies=graph.incoming(o.actorIds),blockers=graph.blockers(o.actorIds);
 return {...o,dependencies,blockers,pressureFree:!dependencies.length&&!blockers.length,chainReachable:!blockers.length&&dependencies.every(d=>ranks.has(d)),actualSupply:null};
 });
 return {actorId:id,options:rows,pressureFree:rows.some(o=>o.pressureFree),chainReachable:rows.some(o=>o.chainReachable),actualSupply:null};
 };
 return grounded.map(r=>{
 const sources=r.sources.map(s=>{
 const supplies=s.supplies.map(p=>actorReview(p.actorId));
 return {type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId,supplies,pressureFree:supplies.every(x=>x.pressureFree),chainReachable:supplies.every(x=>x.chainReachable)};
 });
 const pressureFree=sources.some(s=>s.pressureFree),chainReachable=sources.some(s=>s.chainReachable);
 return {routeId:r.routeId,kind:r.kind,sources,pressureFree,chainReachable,actualEffect:null};
 });
}
export function analyzeSupplyPressureChain(profiles,grounded,mode){
 const g=buildPressureChain(profiles,mode),closure=tracePressureDependencies(g.pressures.map(p=>p.id),g.paths);
 if(!closure)throw Error('pressure chain closure failed');
 return {mode,pressures:g.pressures,paths:g.paths,closure,routes:reviewSupplyChain(g,closure,grounded),actualRelief:null};
}
function bucket(){return {charts:0,pressureRows:0,reachablePressures:0,paths:0,reachablePaths:0,protectionPaths:0,mediationPaths:0,recursiveReachablePressures:0,unseededCycles:0,chartsWithUnseededCycles:0,candidates:0,routes:0,pressureFree:0,chainOnly:0,unresolved:0,byKind:{},baselineStates:{},pressureFreeStates:{},chainStates:{},chainStateChanges:0,chainDecidedFromUnresolved:0};}
function addGraph(b,g){
 b.charts++;b.pressureRows+=g.pressures.length;b.reachablePressures+=g.closure.pressureRanks.length;b.paths+=g.paths.length;b.reachablePaths+=g.closure.pathRanks.length;
 b.protectionPaths+=g.paths.filter(p=>p.kind==='protection').length;b.mediationPaths+=g.paths.filter(p=>p.kind==='mediation').length;
 b.recursiveReachablePressures+=g.closure.pressureRanks.filter(p=>p.rank>0).length;b.unseededCycles+=g.closure.unseededCycles.length;b.chartsWithUnseededCycles+=Number(g.closure.unseededCycles.length>0);
}
function addCandidate(b,c,routes){
 b.candidates++;
 for(const r of routes){const state=r.pressureFree?'pressureFree':r.chainReachable?'chainOnly':'unresolved';b.routes++;b[state]++;const k=b.byKind[r.kind]??={routes:0,pressureFree:0,chainOnly:0,unresolved:0};k.routes++;k[state]++;}
 const f=buildConditionalFormation(c),evaluate=rs=>evaluateConditionalFormation(f,new Map(rs.map(r=>[r.routeId,true])),true);
 const base=evaluate(routes),clear=evaluate(routes.filter(r=>r.pressureFree)),chain=evaluate(routes.filter(r=>r.chainReachable));
 // Only hypothetical true assumptions are added/retracted. A missing screen
 // is never a false effect. Added assumptions cannot reverse a decision.
 if(clear.modeled!==null&&clear.modeled!==chain.modeled||chain.modeled!==null&&chain.modeled!==base.modeled)throw Error('nonmonotone pressure chain scenario');
 inc(b.baselineStates,base.state);inc(b.pressureFreeStates,clear.state);inc(b.chainStates,chain.state);
 b.chainStateChanges+=Number(clear.state!==chain.state);b.chainDecidedFromUnresolved+=Number(clear.modeled===null&&chain.modeled!==null);
}
export function createPressureChainAudit(){
 const current={rooted:bucket(),allVisible:bucket()},scope={charts:0,completeCharts:0,coveredComplete:0,widerScopeLostRoutes:0,widerScopeLostCandidates:0};
 return {observeChart(rows){
 scope.charts++;
 const row=rows.find(r=>r.current);if(!row)throw Error('current pressure packet missing');
 const {packet}=row;if(!packet.completeHour||packet.missingLayers.length||!packet.legacy?.legacy?.legacy?.evidence)return;
 scope.completeCharts++;
 const profiles=packet.legacy.legacy.profiles;
 const graphs=Object.fromEntries(['rooted','all-visible'].map(mode=>[mode,analyzeSupplyPressureChain(profiles,[],mode)]));
 for(const [k,mode] of [['rooted','rooted'],['allVisible','all-visible']])addGraph(current[k],graphs[mode]);
 // Graph is identical for all candidates at this chart/selected time.
 const g=Object.fromEntries(['rooted','all-visible'].map(mode=>[mode,buildPressureChain(profiles,mode)]));
 for(const c of packet.canonicalCandidates){
 scope.coveredComplete++;
 const grounded=reviewRootDependencies(packet,c);
 const a=reviewSupplyChain(g.rooted,graphs.rooted.closure,grounded),b=reviewSupplyChain(g['all-visible'],graphs['all-visible'].closure,grounded);
 addCandidate(current.rooted,c,a);addCandidate(current.allVisible,c,b);
 let lost=0;
 for(let i=0;i<a.length;i++){
 if(a[i].routeId!==b[i].routeId||b[i].chainReachable&&!a[i].chainReachable||b[i].pressureFree&&!a[i].pressureFree)throw Error('wider pressure inventory monotonicity');
 if(a[i].chainReachable&&!b[i].chainReachable)lost++;
 }
 scope.widerScopeLostRoutes+=lost;scope.widerScopeLostCandidates+=Number(lost>0);
 }
 },summary(){return {...scope,current,scope:'visible-control-topology-supply-side-only-not-actual-neutralization',actualFormation:null};}};
}
