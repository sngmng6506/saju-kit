import {elementRelation} from '../../core/elements.js';
import {tracePressureDependencies} from './outcome-pressure-dependency.js';
import {buildConditionalFormation,evaluateConditionalFormation} from './conditional-formation.js';
import {minimalFormationConditions} from './minimal-formation-conditions.js';
const unique=xs=>[...new Set(xs)],wk=w=>JSON.stringify([w.ruleId,w.witnessId]),key=(...xs)=>JSON.stringify(xs),pow2=n=>1n<<BigInt(n);
const relation=(a,b,kind)=>{const r=elementRelation(a.element,b.element);return r.type===kind&&r.direction==='left-to-right';};

function countFromCertificate(formula,assumptions,complete,certificate){
 const unknown=formula.variables.filter(id=>assumptions.get(id)==null).length,total=pow2(unknown);
 if(!complete)return {unknown,total:total.toString(),satisfied:'0',blocked:'0',unresolved:total.toString()};
 const open=certificate.clauses.filter(c=>c.state==='open');
 const n=open.reduce((a,c)=>a+c.satisfyChoices.length,0);
 if(n>unknown)throw Error('open literal count exceeds free variables');
 const nonblocked=certificate.clauses.some(c=>c.state==='blocked')?0n:open.reduce((p,c)=>p*(pow2(c.satisfyChoices.length)-1n),pow2(unknown-n));
 const missing=certificate.clauses.some(c=>c.state==='unmodeled');
 return {unknown,total:total.toString(),satisfied:(missing?0n:nonblocked).toString(),blocked:(total-nonblocked).toString(),unresolved:(missing?nonblocked:0n).toString()};
}
export function countFormationCompletions(formula,assumptions,complete=true){
 const cert=minimalFormationConditions(formula,assumptions,complete);
 return countFromCertificate(formula,assumptions,complete,cert);
}
const homogeneous=x=>x.satisfied===x.total?'satisfied':x.blocked===x.total?'blocked':x.unresolved===x.total?'unresolved':null;
export function diagnoseFormationAmbiguity(formula,assumptions,complete=true,{queryRoutes=true}={}){
 const evaluation=evaluateConditionalFormation(formula,assumptions,complete),cert=minimalFormationConditions(formula,assumptions,complete);
 const counts=countFromCertificate(formula,assumptions,complete,cert);
 const category=!complete?'scope-incomplete':counts.blocked===counts.total?'modeled-blocked':counts.satisfied===counts.total?'modeled-satisfied':evaluation.noEnumeratedSupport?(counts.blocked==='0'?'missing-support-no-modeled-block':'missing-support-with-possible-block'):'two-sided-model-ambiguity';
 const routes=[];
 if(queryRoutes&&complete&&homogeneous(counts)===null){
 for(const id of evaluation.unresolvedIds){
 if(assumptions.get(id)!=null)throw Error('unresolved route already assigned');
 const branch=v=>countFormationCompletions(formula,new Map([...assumptions,[id,v]]),complete);
 const yes=branch(true),no=branch(false);
 for(const k of ['total','satisfied','blocked','unresolved'])if(BigInt(yes[k])+BigInt(no[k])!==BigInt(counts[k]))throw Error('completion partition mismatch');
 // Each variable occurs once with fixed polarity. Its blocked-count difference
 // counts exactly the paired assignments whose Boolean block state changes.
 const delta=BigInt(yes.blocked)-BigInt(no.blocked),pivotalPairs=delta<0n?-delta:delta;
 const decisive=v=>['satisfied','blocked'].includes(homogeneous(v));
 routes.push({routeId:id,ifEffective:yes,ifIneffective:no,pivotalPairs:pivotalPairs.toString(),onePolarityDecisive:decisive(yes)||decisive(no),bothPolaritiesDecisive:decisive(yes)&&decisive(no),actualEffect:null});
 }
 }
 return {category,counts,routes,actualFormation:null};
}

// A cut removes a physical root from the observed supply inventory only.
// Each grounded source is an alternative; within it every source endpoint
// needs some covered root or rooted generation, and projected bridges are mandatory.
export function singleRootCuts(sources){
 if(!sources.length)return [];
 const sourceCuts=sources.map(s=>{
 if(!s.requiredSupplies.length||s.requiredSupplies.some(a=>!a.length))throw Error('grounded source supply missing');
 return new Set([...s.mandatoryBridgeRoots,...s.requiredSupplies.flatMap(a=>unique(a).length===1?[a[0]]:[])]);
 });
 return [...sourceCuts[0]].filter(id=>sourceCuts.every(s=>s.has(id))).sort();
}
export function reviewRootDependencies(packet,candidate){
 const v3=packet.legacy,v2=v3.legacy;
 const original=v2.candidates.find(x=>x.candidateId===candidate.candidateId),projected=v3.projectedCandidates.find(x=>x.candidateId===candidate.candidateId);
 if(!original||!projected)throw Error('root dependency candidate missing');
 const profiles=new Map(v2.profiles.map(p=>[p.actorId,p]));
 const physical=new Map(v3.hidden.flatMap(h=>h.bridges.map(b=>[b.rootId,h.id])));
 const root=id=>{const h=physical.get(id);if(!h)throw Error('root dependency physical reference missing');return h;};
 const originalBy=new Map(original.witnesses.map(w=>[wk(w),w])),projectionBy=new Map(projected.witnesses.map(w=>[wk(w),w]));
 const basis=id=>{
 const p=profiles.get(id);if(!p)throw Error('root dependency profile missing');
 // All eligible rooted generation donors are retained, even when a direct
 // root currently wins the basis label. No recursive or peer supply.
 const direct=p.rootIds.map(root),donors=p.rootedGenerationIds.map(actorId=>{
 const d=profiles.get(actorId);if(!d||!d.rootIds.length||d.combinationContactIds.length)throw Error('root dependency donor mismatch');
 return {actorId,physicalRootIds:unique(d.rootIds.map(root))};
 });
 return {actorId:id,directRootIds:unique(direct),donors,coveredPhysicalRootIds:unique([...direct,...donors.flatMap(d=>d.physicalRootIds)])};
 };
 const rows=candidate.routes.filter(r=>r.grounded).map(r=>{
 const sources=r.sources.filter(s=>s.grounded).map(s=>{
 const w=s.type==='original'?originalBy.get(wk(s)):projectionBy.get(wk(s))?.alternatives.find(a=>a.id===s.alternativeId);
 if(!w||!w.edges.length||w.edges.some(e=>e.kind==='combine'))throw Error('unexpected grounded root dependency source');
 const supplies=unique(w.edges.map(e=>e.fromActorId)).map(basis);
 const mandatoryBridgeRoots=unique((s.type==='projection'?w.bridges:[]).map(b=>{
 if(!b.unclashedSubstantial||b.combinationContactIds.length)throw Error('grounded bridge screen mismatch');
 return root(b.rootId);
 }));
 const requiredSupplies=supplies.map(p=>p.coveredPhysicalRootIds);
 return {type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId,supplies,requiredSupplies,mandatoryBridgeRoots,singleRootCuts:singleRootCuts([{requiredSupplies,mandatoryBridgeRoots}])};
 });
 if(!sources.length)throw Error('grounded route source missing');
 const cuts=singleRootCuts(sources);
 return {routeId:r.id,kind:r.kind,sources,singleRootCuts:cuts,actualEffect:null};
 });
 return rows;
}
export function reviewRootExclusionScenario(formula,groundedRoutes,rootId,complete=true){
 const assumptions=new Map(groundedRoutes.map(r=>[r.routeId,true]));
 const before=evaluateConditionalFormation(formula,assumptions,complete);
 const lost=groundedRoutes.filter(r=>r.singleRootCuts.includes(rootId)).map(r=>r.routeId);
 // Loss of a screen retracts the optimistic assumption; it never creates false.
 for(const id of lost)assumptions.delete(id);
 const after=evaluateConditionalFormation(formula,assumptions,complete);
 if(before.modeled!==null&&after.modeled!==null&&before.modeled!==after.modeled)throw Error('retraction reversed decision');
 return {rootId,lostRouteIds:lost,before:before.state,after:after.state,actualFormation:null};
}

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

// Exclusion is limited to a visible actor's participation as a supply
// source or donor. It is NOT removal of a pillar, hidden bridge, or effect.
function availableSource(source,excluded){
 return source.supplies.every(p=>!excluded.has(p.actorId)&&(
 p.directRootIds.length>0||p.donors.some(d=>!excluded.has(d.actorId)&&d.physicalRootIds.length>0)
 ));
}
export function partitionAvailability(routes,excluded){
 const retained=[],lost=[],sourceReviews=[];
 for(const r of routes){
 const sources=r.sources.filter(s=>availableSource(s,excluded));
 (sources.length?retained:lost).push(r.routeId);
 sourceReviews.push({routeId:r.routeId,kind:r.kind,retainedSources:sources.map(s=>({type:s.type,ruleId:s.ruleId,witnessId:s.witnessId,alternativeId:s.alternativeId})),available:sources.length>0,actualEffect:null});
 }
 return {retained,lost,sourceReviews};
}
export function reviewSelectiveAvailability(formula,routes,actorId){
 const {retained,lost,sourceReviews}=partitionAvailability(routes,new Set([actorId]));
 const kinds=Object.fromEntries(['support','damage','rescue'].map(k=>[k,{retained:routes.filter(r=>r.kind===k&&retained.includes(r.routeId)).map(r=>r.routeId),lost:routes.filter(r=>r.kind===k&&lost.includes(r.routeId)).map(r=>r.routeId)}]));
 const positiveLost=kinds.support.lost.length+kinds.rescue.lost.length,damageLost=kinds.damage.lost.length;
 const category=!lost.length?'no-covered-loss':positiveLost&&damageLost?'mixed-role-loss':positiveLost?'positive-only-loss':'damage-only-loss';
 const baseline=evaluateConditionalFormation(formula,new Map(routes.map(r=>[r.routeId,true])),true);
 const retracted=evaluateConditionalFormation(formula,new Map(retained.map(id=>[id,true])),true);
 // A different, explicitly declared screen-gate model: all lost covered
 // routes are assumed false. Pending/uncovered routes remain unknown.
 // No such false assignment is made to the engine's actual effects.
 const gateAssumptions=new Map(lost.map(id=>[id,false]));
 const gate=countFormationCompletions(formula,gateAssumptions,true),unrestricted=countFormationCompletions(formula,new Map(),true);
 const gateState=gate.satisfied===gate.total?'modeled-conditions-satisfied':gate.blocked===gate.total?'modeled-condition-blocked':'modeled-conditions-unresolved';
 if(baseline.modeled!==null&&retracted.modeled!==null&&baseline.modeled!==retracted.modeled)throw Error('availability retraction reversed decision');
 return {actorId,category,kinds,retained,lost,sourceReviews,baselineState:baseline.state,retractedState:retracted.state,gateState,gate,unrestricted,actualRestriction:null,actualFormation:null};
}
export function reviewOpposingSupplyContacts(candidate,interaction,grounded){
 const byRoute=new Map(grounded.map(r=>[r.routeId,r]));
 const footprints=new Map(interaction.footprints.map(f=>[f.routeId,f]));
 const supplyActors=r=>unique(r.sources.flatMap(s=>s.supplies.flatMap(p=>[p.actorId,...p.donors.map(d=>d.actorId)])));
 const result=[];
 const positive=grounded.filter(r=>r.kind!=='damage'),damage=grounded.filter(r=>r.kind==='damage');
 for(const a of positive)for(const b of damage){
 const af=footprints.get(a.routeId),bf=footprints.get(b.routeId);if(!af||!bf)throw Error('availability footprint missing');
 const sharedSupplyActorIds=supplyActors(a).filter(id=>supplyActors(b).includes(id));
 const contacts=(from,to,ff,tf)=>ff.edges.filter(e=>e.kind==='control'&&supplyActors(to).includes(e.toActorId)).map(e=>({fromRouteId:from.routeId,toRouteId:to.routeId,controllerActorId:e.fromActorId,targetActorId:e.toActorId,edgeId:e.id,sharedExactEdge:tf.edges.some(x=>x.id===e.id),actualRestriction:null}));
 const edges=[...contacts(a,b,af,bf),...contacts(b,a,bf,af)];
 const actors=unique([...sharedSupplyActorIds,...edges.map(e=>e.targetActorId)]);
 if(!actors.length)continue;
 const scenarios=actors.map(actorId=>{
 const q=partitionAvailability([a,b],new Set([actorId]));
 const outcome=q.lost.includes(a.routeId)?q.lost.includes(b.routeId)?'both-lost':'positive-lost-damage-retained':q.lost.includes(b.routeId)?'damage-lost-positive-retained':'both-retained';
 return {actorId,outcome,actualEffect:null};
 });
 const exactRescue=candidate.routes.find(r=>r.id===a.routeId)?.threatRouteIds.includes(b.routeId)??false;
 result.push({positiveRouteId:a.routeId,damageRouteId:b.routeId,exactRescue,sharedSupplyActorIds,contacts:edges,scenarios,actualConflict:null});
 }
 for(const row of result)if(!byRoute.has(row.positiveRouteId)||!byRoute.has(row.damageRouteId))throw Error('availability pair missing');
 return result;
}

export function compareSupplyFormationHypotheses(formula,grounded,rooted,allVisible,complete){
 const ids=rs=>rs.map(r=>r.routeId);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(!same(ids(grounded),ids(rooted))||!same(ids(grounded),ids(allVisible)))throw Error('supply hypothesis route mismatch');
 const choices=[
 ['explicit-empty',[]],
 ['all-visible-pressure-free',ids(allVisible.filter(r=>r.pressureFree))],
 ['all-visible-chain',ids(allVisible.filter(r=>r.chainReachable))],
 ['rooted-pressure-free',ids(rooted.filter(r=>r.pressureFree))],
 ['rooted-chain',ids(rooted.filter(r=>r.chainReachable))],
 ['all-grounded',ids(grounded)]
 ];
 const scenarios=choices.map(([id,routeIds])=>{
 const assumptions=routeIds.map(routeId=>({routeId,effective:true})),a=new Map(assumptions.map(r=>[r.routeId,r.effective]));
 const evaluation=evaluateConditionalFormation(formula,a,complete),counts=countFormationCompletions(formula,a,complete);
 return {id,assumptions,state:evaluation.state,modeled:evaluation.modeled,counts,actualFormation:null};
 });
 const by=new Map(scenarios.map(s=>[s.id,s]));
 const links=[['explicit-empty','all-visible-pressure-free'],['all-visible-pressure-free','all-visible-chain'],['all-visible-pressure-free','rooted-pressure-free'],['all-visible-chain','rooted-chain'],['rooted-pressure-free','rooted-chain'],['rooted-chain','all-grounded']];
 for(const [a,b] of links){
 const x=by.get(a),y=by.get(b);
 if(x.assumptions.some(r=>!y.assumptions.some(s=>s.routeId===r.routeId))||x.modeled!==null&&x.modeled!==y.modeled)throw Error('supply hypothesis nesting mismatch');
 }
 const covered=scenarios.slice(1),outcomes=unique(covered.map(s=>s.modeled));
 // Includes the no-assumption baseline separately. Agreement across
 // the five named hypotheses is not invariance across all physical worlds.
 return {scenarios,agreement:outcomes.length===1&&outcomes[0]!==null?'same-modeled-decision':outcomes.every(x=>x===null)?'all-unresolved':'assumption-sensitive',actualFormation:null};
}
