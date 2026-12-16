import {projectSpecialTemporalObservations} from './special-formation-temporal-v1.js';
export const TOUQING_REVIEW_VERSION='touqing-review-v1-preview';
const copy=structuredClone;
const ROOT='/modules/classicalPatterns/structureContrast/inventory/hiddenOccurrences/';
const TRANSIT='/modules/unified/temporal/frames/';
const ORDINARY='/modules/unified/natal/packet/judgment/ordinaryClassification';
const sources={
 projection:{work:'자평진전',chapter:'論支中喜忌逢運透清',url:'https://donglishuzhai.net/chapter/3741.html'},
 modification:{work:'자평진전',chapter:'論行運成格變格',url:'https://donglishuzhai.net/chapter/3739.html'},
 distinction:{work:'자평진전',chapter:'論喜忌干支有別',url:'https://shixingji.club/library/zipingzhenquan'},
 group:{work:'자평진전',chapter:'論雜氣如何取用',url:'https://donglishuzhai.net/chapter/3729.html'}
};
function routeRefs(frame,index,arrival){
 // The native arrival inventory uses :visible, the route graph uses :stem.
 // Require exact native role identity, layer and stem; no same-element joins.
 const actorId='transit:'+arrival.transitLayer+':stem';
 return (frame.temporalContext?.rows??[]).flatMap((row,i)=>{
  const e=row.evidence;
  if(!e?.requiredTransitLayers?.includes(arrival.transitLayer)||!e.participants?.some(p=>p.actorId===actorId&&p.stem===arrival.stem&&p.element===arrival.element))return [];
  return [{sourcePointer:TRANSIT+index+'/temporalContext/rows/'+i,candidateId:e.candidateId,ruleId:e.ruleId,kind:e.kind,status:e.status,requiredTransitLayers:copy(e.requiredTransitLayers),actualEffect:null}];
 });
}
export function projectTouqingReview(result){
 const u=result.modules.unified,c=result.modules.classicalPatterns.structureContrast;
 const base={version:TOUQING_REVIEW_VERSION,sources:copy(sources),selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualTransition:null,actualOutcome:null,
  limitations:['exact-visible-stem-not-same-element','day-reference-not-new-external-native-projection','branch-group-membership-not-transformation','month-command-not-reclassified','native-route-shared-arrival-not-causal-path','no-automatic-activation-or-personal-outcome']};
 if(result.status==='restricted')return {...base,status:'restricted',frames:[]};
 if(!u.temporal)return {...base,status:'no-targets',frames:[]};
 const slots=c.inventory?.hiddenOccurrences??[],ordinary=u.natal.packet.judgment?.ordinaryClassification;
 const frames=u.temporal.frames.map((f,i)=>{
  const o=projectSpecialTemporalObservations(u,i);
  const out={target:copy(f.target),status:o.status,missingLayers:copy(o.missingLayers),sourcePointer:o.sourcePointer,
   projectionReviews:[],sameElementContacts:[],groupReviews:[],monthReview:{status:'no-month-change-trigger-observed',projectionIndices:[],groupIndices:[],ordinaryClassificationPointer:ordinary?ORDINARY:null,actualTransition:null},actualTransition:null};
  if(o.status!=='diagnostic')return {...out,monthReview:{...out.monthReview,status:'unavailable'}};
  for(const a of o.arrivals.filter(a=>a.layer==='visible')){
   const refs=routeRefs(f,i,a);
   for(const [j,h] of slots.entries()){
    const p=h.projection;
    const shared={hiddenActorId:h.id,position:h.position,hiddenRole:h.hiddenRole,stem:h.stem,tenGod:h.tenGod,arrivalId:a.id,transitLayer:a.transitLayer,
     arrivalStem:a.stem,hiddenSourcePointer:ROOT+j,arrivalSourcePointer:a.sourcePointer,requiredTransitLayers:[a.transitLayer],actualEffect:null};
    if(h.stem===a.stem)out.projectionReviews.push({...shared,
     state:p.exactProjectionIds.length?'already-projected-repetition':p.dayReferenceMatches?'day-reference-match-incoming':c.completeHour?'new-external-exact-projection-observed':'exact-projection-observed-natal-absence-unresolved',
     natalExactProjectionIds:copy(p.exactProjectionIds),nativeAccessState:p.nativeAccess?.slotState??null,sharedArrivalNativeRoutes:refs,actualActivation:null});
    else if(h.element===a.element)out.sameElementContacts.push({...shared,state:'same-element-other-stem-not-projection'});
   }
  }
  for(const g of o.branchGroups.filter(g=>['branch.threeHarmony','branch.seasonalHarmony'].includes(g.type)&&g.minimalTransitLayerSets.every(s=>s.length))){
   const natalPositions=Object.entries(u.chart.pillars).filter(([,p])=>p&&g.members.includes(p.branch)).map(([pos])=>pos);
   if(!natalPositions.length)continue;
   out.groupReviews.push({type:g.type,members:copy(g.members),associatedElement:g.associatedElement,natalPositions,
    minimalTransitLayerSets:copy(g.minimalTransitLayerSets),matchingHiddenActorIds:slots.filter(h=>natalPositions.includes(h.position)&&h.element===g.associatedElement).map(h=>h.id),actualTransformation:null});
  }
  out.monthReview.projectionIndices=out.projectionReviews.flatMap((p,k)=>p.position==='month'&&p.state!=='already-projected-repetition'?[k]:[]);
  out.monthReview.groupIndices=out.groupReviews.flatMap((g,k)=>g.natalPositions.includes('month')?[k]:[]);
  out.monthReview.status=out.monthReview.projectionIndices.length||out.monthReview.groupIndices.length?'conditional-formation-change-review':c.completeHour?'no-month-change-trigger-observed':'partial-no-trigger-observed';
  return out;
 });
 return {...base,status:result.status==='partial'?'partial':frames.some(f=>f.status==='diagnostic')?'diagnostic':'unavailable',frames};
}
