import {analyzeConditionalJudgmentV4,CONDITIONAL_JUDGMENT_V4_VERSION} from './conditional-judgment-v4.js';
import {elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {resourceKillingContexts,resourceKillingSourceAudit,resourceOfficerSourceAudit,resourceOutputCombinationSourceAudit,resourceOutputSourceAudit,resourceWealthSourceAudit} from '../pattern/resource-wealth-source-audit.js';
import {groupResourceTransitActors,resourceTransitSourceAudit,reviewResourceTransitClauses} from '../pattern/resource-transit-clauses.js';
export const RESOURCE_CONDITIONAL_JUDGMENT_VERSION='resource-conditional-judgment-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)];
const source='https://www.kaucim.ai/bazi/ziping-zhenquan/lun-yin-shou';
const outputGods=['식신','상관'];
const wealthTransitContexts={
 'resource-officer':{
  interpretation:'conditional-officer-support',claimId:'resource-transit-wealth-officer',
  conditions:['officer-in-use','resource-heavy','wealth-generation-effective','resource-preserved'],
 },
 'resource-killing':{
  interpretation:'conditional-killing-and-resource-pressure',claimId:'resource-transit-wealth-killing',
  conditions:['killing-in-use','resource-needed','wealth-interference-effective'],
 },
};
const requirements={
 wealth:{strong:['resource-heavy','wealth-regulation-effective','needed-resource-preserved'],weak:['resource-light','wealth-heavy','rescue-unavailable']},
 output:{strong:['resource-heavy','output-effective','output-preserved'],weak:['resource-light','output-heavy','actual-day-burden']}
};
// Keep both counterfactual direction contexts. A native direction is a
// hypothesis, not proof of resource magnitude or an effective role.
const dayPremise=(assumed,direction,complete)=>!complete||direction===null?'unresolved':direction===assumed?'matches-native-hypothesis':'opposed-to-native-hypothesis';
export function resourceInterpretationBranches(kind,direction,complete){
 if(!Object.hasOwn(requirements,kind))throw Error('unknown resource action');
 return ['strong','weak'].map(assumedDirection=>({
 assumedDirection,dayPremise:dayPremise(assumedDirection,direction,complete),
 objective:kind==='wealth'?(assumedDirection==='strong'?'excess-resource-moderation':'required-resource-injury'):(assumedDirection==='strong'?'drain-resource-supported-strong-day':'drain-burdens-weak-day'),
 interpretation:assumedDirection==='strong'?'conditional-support':'conditional-burden',
 conditions:requirements[kind][assumedDirection].map(id=>({id,state:'unresolved'})),
 actualRole:null,actualEffect:null
 }));
}
export function analyzeResourceConditionalJudgment(input){
 if(!input||input.policy!==RESOURCE_CONDITIONAL_JUDGMENT_VERSION||input.target!==undefined)throw new SajuError('resource-conditional-judgment-input','인수격 조건부 판단 정책과 시점을 확인해 주세요.');
 const base=analyzeConditionalJudgmentV4({...input,policy:CONDITIONAL_JUDGMENT_V4_VERSION});
 const canonical=base.synthesis.comparison.interaction.synthesis,prior=canonical.base,access=prior.hidden.transit.access,cap=access.capacity;
 const direction=prior.judgment.priorities.strengthUseful.strength?.direction??null;
 const frames=canonical.frames.map(f=>({index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const h=access.frames[f.index].scenarios[j],capacity=cap.frames[f.index].scenarios[j],raw=cap.v2.review.pattern.frames[f.index];
 if(key(h.activeLayers)!==key(s.activeLayers)||key(capacity.activeLayers)!==key(s.activeLayers))throw Error('resource conditional scenario mismatch');
 const profiles=new Map(capacity.profiles.map(p=>[p.actorId,p]));
 const hidden=new Map(h.hidden.filter(x=>x.nativeActorId!==null).map(x=>[x.nativeActorId,x]));
 const actors=new Map([...cap.v2.review.pattern.natalActors,...raw.arrivals].filter(a=>profiles.has(a.id)||hidden.has(a.id)).map(a=>[a.id,a]));
 const read=id=>{
 const a=actors.get(id),p=profiles.get(id),z=hidden.get(id);
 if(!a||!p&&!z)throw Error('resource conditional actor missing');
 return {actorId:id,stem:a.stem,element:a.element,tenGod:a.tenGod,layer:a.layer,scope:a.scope,basis:p?.basis??null,rootIds:p?.rootIds??[],rootedGenerationIds:p?.rootedGenerationIds??[],combinationContactIds:p?.combinationContactIds??[],hiddenId:z?.id??null,exactProjectionActorIds:z?.exactProjectionActorIds??[],clashRefs:z?.clashRefs??[],actualSupply:null};
 };
 const edge=(from,to,kind)=>{
 const a=actors.get(from),b=actors.get(to);
 if(!a||!b)throw Error('resource conditional edge actor missing');
 const rel=elementRelation(a.element,b.element);
 if(rel.type!==kind||rel.direction!=='left-to-right')throw Error('resource conditional edge direction mismatch');
 return {fromActorId:from,toActorId:to,kind,actualEffect:null};
 };
 const visibleActors=[...actors.values()].filter(a=>a.layer==='visible'&&profiles.has(a.id));
 const output=visibleActors.filter(a=>outputGods.includes(a.tenGod));
 const arrivingRoles=groupResourceTransitActors(visibleActors);
 const visibleResources=visibleActors.filter(a=>['정인','편인'].includes(a.tenGod));
 const visibleKilling=visibleActors.filter(a=>a.tenGod==='편관');
 const killingCombinations=new Map(visibleKilling.map(killing=>{
  const contacts=profiles.get(killing.id).combinationContactIds;
  const candidates=visibleActors.filter(a=>a.id!==killing.id&&a.id!=='visible:day').flatMap(partner=>{
   const contactIds=profiles.get(partner.id).combinationContactIds.filter(id=>contacts.includes(id));
   return contactIds.length?[{partnerActorId:partner.id,contactIds}]:[];
  });
  return [killing.id,candidates];
 }));
 const candidates=s.candidates.filter(c=>c.family==='resource').map(c=>{
 const native=raw.candidates.find(n=>n.candidateId===c.candidateId);
 if(!native)throw Error('resource conditional native candidate missing');
 const routes=new Map(c.routes.map(r=>[r.id,r]));
 const threats=new Map(c.threats.map(t=>[t.threatRouteId,t]));
 const actions=c.routes.filter(r=>r.ruleId==='resource-wealth').map(r=>{
 const wealthId=r.roles.obstacle,resourceId=r.roles.target;
 const threat=threats.get(r.id);
 if(!threat)throw Error('resource conditional exact threat missing');
 const participants=unique([wealthId,resourceId,'visible:day']).map(read);
 const [wealth,resource]=participants;
 const sourceObservations={
  exposedWealth:{claimId:'R02-wealth-exposed',actorId:wealthId,observed:wealth.layer==='visible'},
  wealthRootDepth:{
   claimId:'R02-wealth-root-depth',actorId:wealthId,state:'unresolved',editionStatus:'variant-unresolved',
   unclashedSubstantialRootObserved:profiles.get(wealthId)?.axes.anySubstantial??null,
   unclashedSubstantialRootIds:wealth.rootIds,
  },
  resourceRootContext:{
   claimId:'R02-deep-resource-root-commentary',actorId:resourceId,state:'unresolved',
   unclashedSubstantialRootObserved:profiles.get(resourceId)?.axes.anySubstantial??null,
   unclashedSubstantialRootIds:resource.rootIds,
  },
 };
 return {id:key(['wealth',wealthId,resourceId]),kind:'wealth',roles:{wealth:wealthId,resource:resourceId,day:'visible:day'},edges:[edge(wealthId,resourceId,'control')],participants,originalRouteId:r.id,originalGrounded:r.grounded,groundedRescueRouteIds:threat.groundedRescueRouteIds,branches:resourceInterpretationBranches('wealth',direction,s.completeScope),sourceObservations,actualEffect:null};
 });
 // Match the source replay's anchor-day-output assignments; do not turn
 // hidden output into a free actor or select a new family.
 for(const resourceId of native.anchorIds)for(const a of output){
 if(resourceId===a.id||resourceId==='visible:day')continue;
 const resource=actors.get(resourceId);
 if(!resource)throw Error('resource conditional anchor missing');
 // Same slot/layer is forbidden as in the native rule graph.
 const slot=x=>x.scope==='transit'?'transit:'+x.transitLayer+':stem':x.position+':'+x.layer;
 if(slot(resource)===slot(a)||slot(resource)===slot(actors.get('visible:day')))continue;
 const participants=[resourceId,'visible:day',a.id].map(read);
 // Capacity contacts are filtered to the active scenario. A shared ID
 // identifies the pair, including when either participant has other partners.
 const contactIds=participants[0].combinationContactIds.filter(id=>participants[2].combinationContactIds.includes(id));
 const outputCombinationSourceObservation=contactIds.length?{
  claimId:resourceOutputCombinationSourceAudit.id,matchScope:'structural-analogy',contactIds,
  resourceActorId:resourceId,outputActorId:a.id,actualRestriction:null,
 }:null;
 actions.push({id:key(['output',resourceId,'visible:day',a.id]),kind:'output',roles:{resource:resourceId,day:'visible:day',output:a.id},edges:[edge(resourceId,'visible:day','generate'),edge('visible:day',a.id,'generate')],participants,outputCombinationSourceObservation,originalRouteId:null,originalGrounded:null,groundedRescueRouteIds:[],branches:resourceInterpretationBranches('output',direction,s.completeScope),actualEffect:null});
 }
 if(new Set(actions.map(a=>a.id)).size!==actions.length)throw Error('resource conditional duplicate action');
 const outputActorIds=unique(actions.filter(a=>a.kind==='output').map(a=>a.roles.output));
 const outputPathActorIds={
  natal:outputActorIds.filter(id=>actors.get(id).scope==='natal'),
  transit:outputActorIds.filter(id=>actors.get(id).scope==='transit'),
 };
 const wealthOutputReviews=actions.filter(a=>a.kind==='wealth'&&a.sourceObservations.exposedWealth.observed).flatMap(wealthAction=>{
  const {wealth,resource}=wealthAction.roles;
  const matchingOutput=actions.filter(a=>a.kind==='output'&&a.roles.resource===resource);
  return matchingOutput.map(outputAction=>{
   const outputId=outputAction.roles.output;
   const wealthContacts=profiles.get(wealth).combinationContactIds;
   const foodPreservation=actors.get(outputId).tenGod==='식신'?visibleResources.flatMap(partner=>{
    const contactIds=profiles.get(partner.id).combinationContactIds.filter(id=>wealthContacts.includes(id));
    return contactIds.length?[{
     claimIds:['R02-wealth-combination-preserves-food','R02-resource-restriction-preserves-food-commentary'],
     resourceActorId:partner.id,matchedWealthTarget:partner.id===resource,contactIds,
     resourceToFood:edge(partner.id,outputId,'control'),actualFoodPreserved:null,
    }]:[];
   }):[];
   return {
    claimId:'R02-output-generates-light-wealth',wealthActionId:wealthAction.id,outputActionId:outputAction.id,
    roles:{resource,output:outputId,wealth},
    outputToWealth:edge(outputId,wealth,'generate'),resourceToOutput:edge(resource,outputId,'control'),
    conditions:['resource-heavy','wealth-light','output-generation-effective'].map(id=>({id,state:'unresolved'})),
    foodPreservation,actualEffect:null,
   };
  });
 });
 const killingSupplyReviews=c.routes.filter(r=>r.kind==='support'&&r.ruleId==='resource-killing').map(r=>{
  const killing=r.roles.helper,resource=r.roles.target,day='visible:day';
  const participants=[killing,resource,day].map(read);
  const wealthInterference=participants[0].layer==='visible'?actions.filter(a=>a.kind==='wealth'&&a.roles.resource===resource).map(a=>{
   const wealth=a.roles.wealth,threat=threats.get(a.originalRouteId);
   const peerRescues=threat.rescueRouteIds.map(id=>routes.get(id)).filter(r=>r.ruleId==='resource-peer-rescue').map(r=>{
    const peer=read(r.roles.helper);
    return {
     routeId:r.id,groundingBasis:r.groundingBasis,peer,peerToWealth:edge(peer.actorId,wealth,'control'),
     peerKillingCombinationContactIds:peer.combinationContactIds.filter(id=>participants[0].combinationContactIds.includes(id)),
     actualRescue:null,
    };
   });
   return {
    wealthActionId:a.id,threatRouteId:a.originalRouteId,
    claimIds:['R03-killing-resource-preserved-by-peer','R03-peer-controls-damaging-wealth-commentary','R03-wealth-feeds-killing-and-damages-resource-commentary'],
    wealthToKilling:edge(wealth,killing,'generate'),peerRescues,actualPreservation:null,
   };
  }):[];
  return {
   routeId:r.id,groundingBasis:r.groundingBasis,roles:{killing,resource,day},participants,
   supplyEdges:[edge(killing,resource,'generate'),edge(resource,day,'generate')],
   dayPressure:edge(killing,day,'control'),wealthInterference,
   outputActionIds:actions.filter(a=>a.kind==='output'&&a.roles.resource===resource).map(a=>a.id),
   contexts:resourceKillingContexts.map(({id,assumedDirection,claimIds,conditions})=>({
    id,assumedDirection,dayPremise:assumedDirection===null?'not-specified':dayPremise(assumedDirection,direction,s.completeScope),
    claimIds:[...claimIds],conditions:conditions.map(id=>({id,state:'unresolved'})),
   })),
   actualEffect:null,
  };
 });
 const officerUseReviews=c.routes.filter(r=>r.kind==='support'&&r.ruleId==='resource-officer').map(r=>{
  const officer=r.roles.helper,resource=r.roles.target;
  return {
   routeId:r.id,groundingBasis:r.groundingBasis,roles:{officer,resource},participants:[officer,resource].map(read),
   officerToResource:edge(officer,resource,'generate'),
   independentUse:{
    dayPremise:dayPremise('strong',direction,s.completeScope),
    claimIds:['R03-officer-independent-use','R03-officer-purity','R03-officer-use-commentary'],
    visibleKillingActorIds:visibleKilling.map(a=>a.id),officerPurity:null,actualRole:null,
   },
   outputProtection:output.map(a=>({
    claimId:'R03-officer-protection-from-output',output:read(a.id),
    outputToOfficer:edge(a.id,officer,'control'),resourceToOutput:edge(resource,a.id,'control'),
    actualProtection:null,
   })),
   killingRegulation:visibleKilling.map(killing=>({
    killingActorId:killing.id,
    claimIds:['R03-officer-killing-combination','R03-officer-killing-control','R03-officer-killing-commentary'],
    combinations:killingCombinations.get(killing.id).map(({partnerActorId,contactIds})=>({partnerActorId,contactIds:[...contactIds]})),
    outputControls:output.map(a=>({
     outputActorId:a.id,outputToKilling:edge(a.id,killing.id,'control'),outputToOfficer:edge(a.id,officer,'control'),
    })),
    actualKillingRestriction:null,actualOfficerPreserved:null,
   })),
   actualEffect:null,
  };
 });
 const natalRoutes=f.scenarios.find(s=>s.activeLayers.length===0)?.candidates.find(n=>n.candidateId===c.candidateId)?.routes??[];
 const natalSupportRoutes=natalRoutes.filter(r=>r.kind==='support'&&Object.hasOwn(wealthTransitContexts,r.ruleId)&&routes.has(r.id));
 const wealthTransitReviews=actions.filter(a=>a.kind==='wealth'&&actors.get(a.roles.wealth).scope==='transit').flatMap(a=>{
  const {wealth,resource}=a.roles;
  const contexts=natalSupportRoutes.filter(r=>r.roles.target===resource).map(r=>{
   const spec=wealthTransitContexts[r.ruleId],authority=r.roles.helper;
   return {
    supportRouteId:r.id,natalGroundingBasis:r.groundingBasis,authorityActorId:authority,
    interpretation:spec.interpretation,claimIds:[spec.claimId,'resource-transit-wealth-use-commentary'],
    wealthToAuthority:edge(wealth,authority,'generate'),
    conditions:spec.conditions.map(id=>({id,state:'unresolved'})),actualEffect:null,
   };
  });
  return contexts.length?[{
   wealthActionId:a.id,wealthActorId:wealth,resourceActorId:resource,transitLayer:actors.get(wealth).transitLayer,
   wealthToResource:a.edges[0],contexts,actualFavorability:null,
  }]:[];
 });
 const outputPaths=actions.filter(a=>a.kind==='output');
 const outputTransitReviews=outputPaths.filter(a=>actors.get(a.roles.output).scope==='transit').flatMap(a=>{
  const {output,resource}=a.roles;
  const officerRoutes=natalSupportRoutes.filter(r=>r.ruleId==='resource-officer'&&r.roles.target===resource);
  if(!officerRoutes.length)return [];
  const natalOutputActionIds=outputPaths.filter(path=>path.roles.resource===resource&&actors.get(path.roles.output).scope==='natal').map(path=>path.id);
  return [{
   outputActionId:a.id,outputActorId:output,resourceActorId:resource,transitLayer:actors.get(output).transitLayer,
   natalOutputActionIds,natalOutputObserved:natalOutputActionIds.length>0?true:base.completeHour?false:null,
   resourceToOutput:edge(resource,output,'control'),
   officerContexts:officerRoutes.map(r=>({
    supportRouteId:r.id,officerActorId:r.roles.helper,natalGroundingBasis:r.groundingBasis,
    outputToOfficer:edge(output,r.roles.helper,'control'),
    exposedOfficerContext:{
     claimId:'resource-transit-output-exposed-officer',
     conditions:['officer-in-use','resource-heavy','output-effect-resolved'].map(id=>({id,state:'unresolved'})),
    },
    officerWithNatalOutputContext:natalOutputActionIds.length?{
     claimIds:['resource-transit-output-officer-with-natal-output','resource-transit-output-officer-protection-commentary'],
     conditions:['officer-in-use','resource-protection-effective','output-effect-resolved'].map(id=>({id,state:'unresolved'})),
    }:null,
    actualEffect:null,
   })),
   actualFavorability:null,
  }];
 });
 const transitClauseReviews=arrivingRoles.length?native.anchorIds.flatMap(resourceActorId=>{
  const matchingActions=actions.filter(a=>a.roles.resource===resourceActorId);
  const natalActionIds=kind=>matchingActions.filter(a=>a.kind===kind&&actors.get(a.roles[kind]).scope==='natal'&&
   (kind==='output'||natalRoutes.some(r=>r.id===a.originalRouteId))).map(a=>a.id);
  const supportIds=kind=>natalSupportRoutes.filter(r=>r.ruleId===kind&&r.roles.target===resourceActorId).map(r=>r.id);
  const natalEvidence={
   output:{role:'output',actionIds:natalActionIds('output'),routeIds:[]},
   wealth:{role:'wealth',actionIds:natalActionIds('wealth'),routeIds:[]},
   officer:{role:'officer',actionIds:[],routeIds:supportIds('resource-officer')},
   killing:{role:'killing',actionIds:[],routeIds:supportIds('resource-killing')},
  };
  const transitWealthIds=new Set(matchingActions.filter(a=>a.kind==='wealth').map(a=>a.roles.wealth));
  return reviewResourceTransitClauses(resourceActorId,natalEvidence,arrivingRoles.filter(a=>a.role!=='wealth'||transitWealthIds.has(a.actorId)));
 }):[];
 return {candidateId:c.candidateId,actions,outputPathActorIds,wealthOutputReviews,killingSupplyReviews,officerUseReviews,wealthTransitReviews,outputTransitReviews,transitClauseReviews,actualFormation:null,actualDamage:null,actualUsefulElement:null};
 });
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,candidates,actualOutcome:null};
 }),actualOutcome:null}));
 return {version:RESOURCE_CONDITIONAL_JUDGMENT_VERSION,status:base.status,completeHour:base.completeHour,base,source,resourceWealthSourceAudit:structuredClone(resourceWealthSourceAudit),resourceTransitSourceAudit:structuredClone(resourceTransitSourceAudit),resourceKillingSourceAudit:structuredClone(resourceKillingSourceAudit),resourceOfficerSourceAudit:structuredClone(resourceOfficerSourceAudit),resourceOutputCombinationSourceAudit:structuredClone(resourceOutputCombinationSourceAudit),resourceOutputSourceAudit:structuredClone(resourceOutputSourceAudit),natalDirection:direction,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['ordinary-chart-natal-direction-hypothesis-not-transit-strength','same-action-two-conditional-readings-not-two-votes','resource-magnitude-unresolved','literal-output-path-not-grounded-efficacy','original-threat-and-rescue-preserved','fixed-natal-anchors','no-final-useful-element']};
}
