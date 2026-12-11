import {analyzeResourceConditionalJudgment,RESOURCE_CONDITIONAL_JUDGMENT_VERSION} from './resource-conditional-judgment-v1.js';
import {selectConditionalJudgmentEvidenceV4} from './conditional-judgment-v4.js';
import {CLASSICAL_STRATEGY_SOURCES,classicalStrategyRules,enumerateClassicalStrategyPaths} from '../pattern/classical-strategy-rules.js';
import {foodFormationSourceAudit,reviewFoodFormation} from '../pattern/food-formation-source.js';
import {killingFormationSourceAudit,reviewKillingFormation} from '../pattern/killing-formation-source.js';
import {hurtingFormationSourceAudit,reviewHurtingFormation} from '../pattern/hurting-formation-source.js';
import {bladeFormationSourceAudit,reviewBladeFormation} from '../pattern/blade-formation-source.js';
import {SajuError} from '../../core/error.js';
export const CLASSICAL_STRATEGY_JUDGMENT_VERSION='classical-strategy-judgment-v1-preview';
const key=JSON.stringify,wk=w=>key([w.ruleId,w.witnessId]),setKey=xs=>key([...xs].sort()),unique=xs=>[...new Set(xs)];
const edgeKey=e=>key([e.fromActorId??e.from,e.toActorId??e.to,e.kind]);
const bad=()=>new SajuError('classical-strategy-judgment-input','문헌 조건부 판단 정책 및 조회 범위를 확인해 주세요.');
function routeEdges(route,raw,projected){
 const keys=new Set();
 for(const s of route.sources){
 const w=s.type==='original'?raw.get(wk(s)):projected.get(wk(s))?.alternatives.find(a=>a.id===s.alternativeId);
 if(!w)throw Error('classical strategy source missing');
 for(const e of w.edges)keys.add(edgeKey(e));
 }
 return keys;
}
export function analyzeClassicalStrategyJudgment(input){
 if(!input||input.policy!==CLASSICAL_STRATEGY_JUDGMENT_VERSION||input.target!==undefined)throw bad();
 const resource=analyzeResourceConditionalJudgment({...input,policy:RESOURCE_CONDITIONAL_JUDGMENT_VERSION});
 const canonical=resource.base.synthesis.comparison.interaction.synthesis,access=canonical.base.hidden.transit.access,cap=access.capacity,pattern=cap.v2.review.pattern;
 const frames=canonical.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const hidden=access.frames[f.index].scenarios[j],capacity=cap.frames[f.index].scenarios[j],projected=canonical.base.hidden.frames[f.index].scenarios[j],raw=pattern.frames[f.index];
 if([hidden,capacity,projected].some(x=>key(x.activeLayers)!==key(s.activeLayers)))throw Error('classical strategy scenario mismatch');
 const profiles=new Map(capacity.profiles.map(p=>[p.actorId,p])),hiddenActors=new Map(hidden.hidden.filter(h=>h.nativeActorId!==null).map(h=>[h.nativeActorId,h]));
 const actors=[...pattern.natalActors,...raw.arrivals].filter(a=>profiles.has(a.id)||hiddenActors.has(a.id)),byId=new Map(actors.map(a=>[a.id,a]));
 const day=byId.get('visible:day');
 const read=id=>{
 const a=byId.get(id),p=profiles.get(id),h=hiddenActors.get(id);
 if(!a||!p&&!h)throw Error('classical strategy participant missing');
 return {actorId:id,stem:a.stem,element:a.element,tenGod:a.tenGod,layer:a.layer,scope:a.scope,basis:p?.basis??null,rootIds:p?.rootIds??[],rootedGenerationIds:p?.rootedGenerationIds??[],combinationContactIds:p?.combinationContactIds??[],hiddenId:h?.id??null,exactProjectionActorIds:h?.exactProjectionActorIds??[],clashRefs:h?.clashRefs??[],actualSupply:null};
 };
 const candidates=s.candidates.filter(c=>Object.hasOwn(CLASSICAL_STRATEGY_SOURCES,c.family)).map(c=>{
 const native=pattern.candidates.find(n=>n.candidateId===c.candidateId),current=raw.candidates.find(n=>n.candidateId===c.candidateId),p=projected.candidates.find(n=>n.candidateId===c.candidateId);
 if(!native||!current||!p)throw Error('classical strategy candidate missing');
 const storage=native.anchorBasis==='conditional-month-storage-visible-projection';
 const rules=storage?[]:classicalStrategyRules(c.family,day.stem,cap.month.branch);
 const originals=new Map(current.rules.flatMap(r=>r.witnesses.map(w=>[key([r.ruleId,w.id]),w]))),alternatives=new Map(p.witnesses.map(w=>[wk(w),w]));
 const damage=c.routes.filter(r=>r.kind==='damage').map(r=>({route:r,edges:routeEdges(r,originals,alternatives)}));
 const paths=enumerateClassicalStrategyPaths(rules,actors,native.anchorIds).map(w=>{
 const participants=unique(Object.values(w.roles)).map(read),ids=w.edges.map(edgeKey);
 const sharedDamage=damage.flatMap(({route,edges})=>{
 const sharedEdgeIds=ids.filter(id=>edges.has(id));
 return sharedEdgeIds.length?[{routeId:route.id,grounded:route.grounded,sharedEdgeIds,actualConflict:null}]:[];
 });
 const k=byId.get(w.roles.killing),helper=byId.get(w.roles.helper);
 const monthHidden=hidden.hidden.filter(h=>h.monthAnchorPosition);
 const sameMonthRoot=k&&['정인','편인'].includes(helper.tenGod)?{killingHiddenIds:monthHidden.filter(h=>h.stem===k.stem).map(h=>h.id),resourceHiddenIds:monthHidden.filter(h=>h.stem===helper.stem).map(h=>h.id),actualSharedSupply:null}:null;
 const state=!s.completeScope?'scope-incomplete':participants.some(a=>a.hiddenId!==null)?'hidden-access-review':sharedDamage.length?'shared-damage-context-review':'conditional-structure-observed';
 return {...w,source:CLASSICAL_STRATEGY_SOURCES[c.family],participants,requiredTransitLayers:unique(Object.values(w.roles).map(id=>byId.get(id).transitLayer).filter(Boolean)),sharedDamage,sameMonthRoot,state,actualEffect:null};
 });
 const natalRouteIds=new Set((f.scenarios.find(x=>x.activeLayers.length===0)?.candidates.find(n=>n.candidateId===c.candidateId)?.routes??[]).map(r=>r.id));
 const foodFormation=c.family==='food'?reviewFoodFormation(c,paths,actors,profiles,read,s.completeScope,native.anchorIds,natalRouteIds):null;
 const killingFormation=c.family==='killing'?reviewKillingFormation(c,paths,actors,profiles,read,native.anchorIds,natalRouteIds):null;
 const hurtingFormation=c.family==='hurting-officer'?reviewHurtingFormation(c,actors,profiles,read,s.completeScope,cap.month.branch,native.anchorIds,natalRouteIds):null;
 const bladeFormation=c.family==='blade'?reviewBladeFormation(c,actors,profiles,read,s.completeScope,cap.month.branch,natalRouteIds):null;
 return {candidateId:c.candidateId,family:c.family,foodFormation,killingFormation,hurtingFormation,bladeFormation,scope:storage?'storage-anchor-not-covered':'fixed-native-anchor',paths,actualFormation:null,actualUsefulElement:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:CLASSICAL_STRATEGY_JUDGMENT_VERSION,status:resource.status,completeHour:resource.completeHour,resource,foodFormationSourceAudit:structuredClone(foodFormationSourceAudit),killingFormationSourceAudit:structuredClone(killingFormationSourceAudit),hurtingFormationSourceAudit:structuredClone(hurtingFormationSourceAudit),bladeFormationSourceAudit:structuredClone(bladeFormationSourceAudit),frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['shared-source-replay-registry','fixed-natal-anchors','literal-structure-not-grounded-efficacy','shared-damage-edge-not-independent-positive-evidence','storage-anchor-extension-not-covered','no-final-selection']};
}
export function selectClassicalStrategyEvidence(result,query){
 if(result?.version!==CLASSICAL_STRATEGY_JUDGMENT_VERSION)throw bad();
 const legacy=selectConditionalJudgmentEvidenceV4(result.resource.base,query);
 const base={version:CLASSICAL_STRATEGY_JUDGMENT_VERSION,status:legacy.status,analysisStatus:result.status,completeHour:result.completeHour,target:legacy.target,activeLayers:legacy.activeLayers,legacy,natalDirection:result.resource.natalDirection,resourceWealthSourceAudit:structuredClone(result.resource.resourceWealthSourceAudit),resourceTransitSourceAudit:structuredClone(result.resource.resourceTransitSourceAudit),foodFormationSourceAudit:structuredClone(result.foodFormationSourceAudit),killingFormationSourceAudit:structuredClone(result.killingFormationSourceAudit),hurtingFormationSourceAudit:structuredClone(result.hurtingFormationSourceAudit),bladeFormationSourceAudit:structuredClone(result.bladeFormationSourceAudit),resourceKillingSourceAudit:structuredClone(result.resource.resourceKillingSourceAudit),resourceOfficerSourceAudit:structuredClone(result.resource.resourceOfficerSourceAudit),resourceOutputCombinationSourceAudit:structuredClone(result.resource.resourceOutputCombinationSourceAudit),resourceOutputSourceAudit:structuredClone(result.resource.resourceOutputSourceAudit),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:result.limitations};
 const ev=legacy.legacy.legacy.legacy.evidence;
 if(!ev)return {...base,resourceCandidates:[],strategyCandidates:[]};
 const selected=setKey(legacy.activeLayers),lookup=frames=>frames[query.frameIndex].scenarios.find(s=>setKey(s.activeLayers)===selected);
 const r=lookup(result.resource.frames),s=lookup(result.frames);
 if(!r||!s)throw Error('classical strategy packet scope missing');
 const keep=c=>query.candidateId===undefined||c.candidateId===query.candidateId;
 const resourceCandidates=r.candidates.filter(keep),strategyCandidates=s.candidates.filter(keep);
 const profiles=new Map(legacy.legacy.legacy.profiles.map(p=>[p.actorId,p])),hidden=new Map(legacy.legacy.hidden.map(h=>[h.id,h]));
 const roots=new Set(ev.rootReviews.flatMap(r=>r.roots.map(x=>x.id))),contacts=new Set(ev.contacts.map(c=>c.id));
 const check=p=>{
 if(p.hiddenId!==null?hidden.get(p.hiddenId)?.nativeActorId!==p.actorId:!profiles.has(p.actorId))throw Error('classical strategy packet actor missing');
 if(p.rootIds.some(id=>!roots.has(id))||[...p.rootedGenerationIds,...p.exactProjectionActorIds].some(id=>!profiles.has(id))||[...p.combinationContactIds,...p.clashRefs].some(id=>!contacts.has(id)))throw Error('classical strategy packet supply missing');
 };
 for(const c of resourceCandidates){
 const routes=new Map((legacy.canonicalCandidates.find(x=>x.candidateId===c.candidateId)?.routes??[]).map(r=>[r.id,r]));
 const resourceActions=new Map(c.actions.map(a=>[a.id,a]));
 for(const a of c.actions){
 for(const p of a.participants)check(p);
 if(a.originalRouteId!==null&&routes.get(a.originalRouteId)?.ruleId!=='resource-wealth')throw Error('classical strategy resource route missing');
 if(a.groundedRescueRouteIds.some(id=>!routes.get(id)?.grounded))throw Error('classical strategy resource rescue missing');
 }
 for(const review of c.transitClauseReviews??[]){
 for(const evidence of review.natalEvidence){
 if(evidence.actionIds.some(id=>resourceActions.get(id)?.roles.resource!==review.resourceActorId)||
 evidence.routeIds.some(id=>routes.get(id)?.roles.target!==review.resourceActorId))throw Error('classical strategy resource natal transit context missing');
 }
 if(review.arrivalGroups.flat().some(a=>!legacy.activeLayers.includes(a.transitLayer)||!profiles.has(a.actorId)))throw Error('classical strategy resource arriving transit context missing');
 }
 for(const review of c.outputTransitReviews??[]){
 const output=resourceActions.get(review.outputActionId);
 if(output?.kind!=='output'||output.roles.output!==review.outputActorId||output.roles.resource!==review.resourceActorId||
 !legacy.activeLayers.includes(review.transitLayer)||review.natalOutputActionIds.some(id=>{
 const action=resourceActions.get(id);
 return action?.kind!=='output'||action.roles.resource!==review.resourceActorId||profiles.get(action.roles.output)?.scope!=='natal';
 }))throw Error('classical strategy resource transit output evidence missing');
 for(const context of review.officerContexts){
 const route=routes.get(context.supportRouteId);
 if(route?.ruleId!=='resource-officer'||route.kind!=='support'||route.roles.helper!==context.officerActorId||
 route.roles.target!==review.resourceActorId)throw Error('classical strategy resource transit officer evidence missing');
 }
 }
 for(const review of c.wealthTransitReviews??[]){
 const wealth=resourceActions.get(review.wealthActionId);
 if(wealth?.kind!=='wealth'||wealth.roles.wealth!==review.wealthActorId||wealth.roles.resource!==review.resourceActorId||
 !legacy.activeLayers.includes(review.transitLayer))throw Error('classical strategy resource transit wealth evidence missing');
 for(const context of review.contexts){
 const route=routes.get(context.supportRouteId);
 if(!route||route.kind!=='support'||route.roles.helper!==context.authorityActorId||route.roles.target!==review.resourceActorId)throw Error('classical strategy resource transit support evidence missing');
 }
 }
 for(const review of c.wealthOutputReviews??[]){
 const wealth=resourceActions.get(review.wealthActionId),output=resourceActions.get(review.outputActionId);
 if(wealth?.kind!=='wealth'||output?.kind!=='output'||wealth.roles.resource!==output.roles.resource||
 review.foodPreservation.some(x=>!profiles.has(x.resourceActorId)||x.contactIds.some(id=>!contacts.has(id))))throw Error('classical strategy resource output wealth evidence missing');
 }
 for(const [ruleId,reviews] of [['resource-killing',c.killingSupplyReviews],['resource-officer',c.officerUseReviews]]){
 for(const review of reviews??[]){
 const route=routes.get(review.routeId);
 if(route?.ruleId!==ruleId||route.kind!=='support'||route.groundingBasis!==review.groundingBasis)throw Error('classical strategy resource support route missing');
 for(const p of review.participants)check(p);
 for(const protection of review.outputProtection??[])check(protection.output);
 for(const interference of review.wealthInterference??[]){
 const action=resourceActions.get(interference.wealthActionId);
 if(action?.kind!=='wealth'||action.originalRouteId!==interference.threatRouteId||action.roles.resource!==review.roles.resource)throw Error('classical strategy resource killing wealth reference missing');
 for(const rescue of interference.peerRescues){
 const route=routes.get(rescue.routeId);
 if(route?.ruleId!=='resource-peer-rescue'||!route.threatRouteIds.includes(interference.threatRouteId)||rescue.peerKillingCombinationContactIds.some(id=>!contacts.has(id)))throw Error('classical strategy resource killing peer rescue missing');
 check(rescue.peer);
 }
 }
 if(review.independentUse?.visibleKillingActorIds.some(id=>!profiles.has(id)))throw Error('classical strategy resource officer composition missing');
 for(const regulation of review.killingRegulation??[]){
 if(!profiles.has(regulation.killingActorId)||regulation.combinations.some(c=>!profiles.has(c.partnerActorId)||c.contactIds.some(id=>!contacts.has(id)))||
 regulation.outputControls.some(c=>!profiles.has(c.outputActorId)))throw Error('classical strategy resource killing regulation evidence missing');
 }
 }
 }
 }
 for(const c of strategyCandidates){
 const routes=new Map((legacy.canonicalCandidates.find(x=>x.candidateId===c.candidateId)?.routes??[]).map(r=>[r.id,r]));
 if(c.foodFormation){
 for(const row of c.foodFormation.wealthSupport){
 const route=routes.get(row.routeId);
 if(route?.ruleId!=='food-wealth'||route.roles.target!==row.food.actorId||route.roles.helper!==row.wealth.participant.actorId)throw Error('classical strategy food wealth route missing');
 check(row.food);
 check(row.wealth.participant);
 for(const feed of row.exposedKilling){
 check(feed.killing);
 if(feed.natalInterposition?.betweenFoodActorIds.some(id=>profiles.get(id)?.scope!=='natal'))throw Error('classical strategy food interposition missing');
 for(const contact of feed.hurtingCombinations??[]){
 check(contact.hurting);
 if(contact.contactIds.some(id=>!contacts.has(id)))throw Error('classical strategy food combination missing');
 }
 }
 }
 for(const row of c.foodFormation.owlThreats){
 const route=routes.get(row.routeId);
 if(route?.ruleId!=='food-owl'||route.roles.target!==row.food.actorId||route.roles.obstacle!==row.owl.actorId)throw Error('classical strategy food owl route missing');
 check(row.food);
 check(row.owl);
 for(const rescue of row.wealthRescues){
 const r=routes.get(rescue.routeId);
 if(r?.ruleId!=='food-wealth-rescue'||r.roles.helper!==rescue.wealth.participant.actorId||!r.threatRouteIds.includes(row.routeId))throw Error('classical strategy food rescue route missing');
 check(rescue.wealth.participant);
 }
 }
 const pathIds=new Set(c.paths.map(p=>p.id));
 if(c.foodFormation.seasonalResource?.some(x=>!pathIds.has(x.pathId)||x.owlThreatRouteIds.some(id=>routes.get(id)?.ruleId!=='food-owl')))throw Error('classical strategy food seasonal path missing');
 if(c.foodFormation.killingAlternatives.some(a=>!pathIds.has(a.pathId)||a.visibleWealthActorIds.some(id=>!profiles.has(id))))throw Error('classical strategy food killing path missing');
 const paths=new Map(c.paths.map(p=>[p.id,p]));
 for(const review of c.foodFormation.transitClauseReviews??[]){
 for(const evidence of review.natalEvidence){
 if(evidence.routeIds.some(id=>routes.get(id)?.roles.target!==review.foodActorId)||
 evidence.pathIds.some(id=>paths.get(id)?.roles.food!==review.foodActorId||paths.get(id).requiredTransitLayers.length))throw Error('classical strategy food natal transit context missing');
 }
 if(review.arrivalGroups.flat().some(a=>!legacy.activeLayers.includes(a.transitLayer)||!profiles.has(a.actorId)))throw Error('classical strategy food arriving transit context missing');
 }
 }
 if(c.killingFormation){
 const k=c.killingFormation,pathIds=new Set(c.paths.map(p=>p.id));
 for(const row of k.foodControl){
 const route=routes.get(row.routeId);
 if(route?.ruleId!=='killing-food'||route.roles.helper!==row.food.actorId||route.roles.target!==row.killing.actorId)throw Error('classical strategy killing food route missing');
 for(const p of [row.food,row.killing,...row.exposedWealth.map(x=>x.wealth),...row.exposedResource.map(x=>x.resource)])check(p);
 }
 for(const row of k.wealthFeeding){
 const route=routes.get(row.routeId);
 if(route?.ruleId!=='killing-wealth'||route.roles.obstacle!==row.wealth.actorId||route.roles.target!==row.killing.actorId)throw Error('classical strategy killing wealth route missing');
 check(row.wealth);check(row.killing);
 }
 for(const row of k.resourceBlocksFood){
 const route=routes.get(row.routeId);
 if(route?.ruleId!=='killing-resource-blocks-food'||route.roles.obstacle!==row.resource.actorId||route.roles.food!==row.food.actorId)throw Error('classical strategy killing resource route missing');
 check(row.resource);check(row.food);
 for(const rescue of row.wealthRemovals){
 const r=routes.get(rescue.routeId);
 if(r?.ruleId!=='killing-wealth-removes-resource'||r.roles.helper!==rescue.wealth.actorId||!r.threatRouteIds.includes(row.routeId))throw Error('classical strategy killing rescue route missing');
 check(rescue.wealth);
 }
 }
 if(k.resourceUse.some(x=>!pathIds.has(x.pathId))||[...k.officerMix?.officerActorIds??[],...k.officerMix?.killingActorIds??[]].some(id=>!profiles.has(id)))throw Error('classical strategy killing context missing');
 const kpaths=new Map(c.paths.map(p=>[p.id,p]));
 for(const review of k.transitClauseReviews??[]){
 for(const e of review.natalEvidence){
 if(e.routeIds.some(id=>routes.get(id)?.roles.target!==review.killingActorId)||
 e.pathIds.some(id=>kpaths.get(id)?.roles.killing!==review.killingActorId||kpaths.get(id).requiredTransitLayers.length)||
 e.actorIds.some(id=>profiles.get(id)?.scope!=='natal'))throw Error('classical strategy killing natal transit context missing');
 }
 if(review.arrivalGroups.flat().some(a=>!legacy.activeLayers.includes(a.transitLayer)||!profiles.has(a.actorId)))throw Error('classical strategy killing arriving transit context missing');
 }
 }
 if(c.hurtingFormation){
 const h=c.hurtingFormation;
 for(const [rows,ruleId,ids] of [[h.wealthUse,'hurting-wealth',x=>[x.hurting.actorId,x.wealth.actorId]],[h.resourceUse,'hurting-resource',x=>[x.hurting.actorId,x.resource.actorId]],[h.officerUse,'hurting-officer-conflict',x=>[x.hurting.actorId,x.officer.actorId]]]){
 for(const row of rows){
 const route=routes.get(row.routeId),[target,other]=ids(row);
 if(route?.ruleId!==ruleId||route.roles.target!==target||!Object.values(route.roles).includes(other))throw Error('classical strategy hurting route missing');
 }
 }
 for(const p of [...h.wealthUse.flatMap(x=>[x.hurting,x.wealth]),...h.resourceUse.flatMap(x=>[x.hurting,x.resource]),...h.wealthResourcePairs.flatMap(x=>[x.wealth,x.resource]),...h.killingResource.flatMap(x=>[x.killing,x.resource]),...h.officerUse.flatMap(x=>[x.hurting,x.officer])])check(p);
 if([...h.wealthResourcePairs.flatMap(x=>x.betweenActorIds),...h.officerUse.flatMap(x=>[...x.wealthAideActorIds,...x.resourceAideActorIds,...x.exposedHurtingActorIds]),...h.officerKillingMix?.officerActorIds??[],...h.officerKillingMix?.killingActorIds??[]].some(id=>!profiles.has(id)))throw Error('classical strategy hurting context missing');
 for(const review of h.transitClauseReviews??[]){
 if(review.natalEvidence.some(e=>e.routeIds.some(id=>routes.get(id)?.roles.target!==review.hurtingActorId)||e.actorIds.some(id=>profiles.get(id)?.scope!=='natal'))||
 review.arrivalGroups.flat().some(a=>!legacy.activeLayers.includes(a.transitLayer)||!profiles.has(a.actorId)))throw Error('classical strategy hurting transit context missing');
 }
 }
 if(c.bladeFormation){
 const b=c.bladeFormation;
 for(const row of b.controllerUse){
 const route=routes.get(row.routeId);
 if(route?.ruleId!=='blade-controller'||route.roles.controller!==row.controller.actorId)throw Error('classical strategy blade route missing');
 check(row.controller);
 }
 for(const row of b.controllerDamage){
 const route=routes.get(row.routeId);
 if(route?.ruleId!=='blade-controller-damage'||route.roles.obstacle!==row.output.actorId||route.roles.controller!==row.controller.actorId)throw Error('classical strategy blade damage route missing');
 for(const x of row.resourceProtections){const r=routes.get(x.routeId);if(r?.ruleId!=='blade-resource-rescue'||r.roles.helper!==x.resource.actorId||!r.threatRouteIds.includes(row.routeId))throw Error('classical strategy blade rescue route missing');check(x.resource);}
 }
 for(const x of b.bladeKillingCombinations){check(x.blade);check(x.killing);if(x.contactIds.some(id=>!contacts.has(id)))throw Error('classical strategy blade combination missing');}
 const actorIds=[...b.controllerUse.flatMap(x=>[...x.wealthActorIds,...x.resourceActorIds]),...b.officerKillingMix?.officerActorIds??[],...b.officerKillingMix?.killingActorIds??[],...(b.officerKillingMix?.officerCombinations??[]).map(x=>x.partnerActorId),...b.wuMonthResource?.exposedFireActorIds??[],...b.wuMonthResource?.exposedWealthActorIds??[],...b.wuMonthResource?.exposedKillingActorIds??[],...b.wealthUse?.wealthActorIds??[],...b.wealthUse?.outputActorIds??[]];
 if(actorIds.some(id=>!profiles.has(id))||(b.officerKillingMix?.officerCombinations??[]).some(x=>x.contactIds.some(id=>!contacts.has(id))))throw Error('classical strategy blade context missing');
 for(const review of b.transitClauseReviews??[]){
 if(review.natalEvidence.some(e=>e.routeIds.some(id=>routes.get(id)?.ruleId!=='blade-controller')||e.actorIds.some(id=>profiles.get(id)?.scope!=='natal'))||
 review.arrivalGroups.flat().some(a=>!legacy.activeLayers.includes(a.transitLayer)||!profiles.has(a.actorId)))throw Error('classical strategy blade transit context missing');
 }
 }
 for(const a of c.paths){
 for(const p of a.participants)check(p);
 if(a.sharedDamage.some(x=>routes.get(x.routeId)?.kind!=='damage'))throw Error('classical strategy damage route missing');
 if(a.sameMonthRoot&&[...a.sameMonthRoot.killingHiddenIds,...a.sameMonthRoot.resourceHiddenIds].some(id=>!hidden.get(id)?.monthAnchorPosition))throw Error('classical strategy month root missing');
 }
 }
 return structuredClone({...base,resourceCandidates,strategyCandidates});
}
