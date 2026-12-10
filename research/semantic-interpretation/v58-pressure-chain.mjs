import {reviewRootDependencies} from './v58-root-dependency.mjs';
import {buildConditionalFormation,evaluateConditionalFormation} from '../../src/features/pattern/conditional-formation.js';
const inc=(o,k)=>o[k]=(o[k]??0)+1;
export {buildPressureChain,reviewSupplyChain,analyzeSupplyPressureChain} from '../../src/features/pattern/formation-supply-scenarios.js';
import {buildPressureChain,reviewSupplyChain,analyzeSupplyPressureChain} from '../../src/features/pattern/formation-supply-scenarios.js';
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
