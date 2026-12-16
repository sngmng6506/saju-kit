import {observeTransitLayers} from '../transit/evidence.js';
import {analyzeBranchGroupsV2} from '../../core/extended-relations.js';
import {stemCombination} from '../../core/relations.js';
import {stemInfo} from '../../core/elements.js';

// Request-owned natal candidates and exact sampled transit occurrences only.
// No reclassification of natal month command, H7/H8, or effective force.
export const SPECIAL_FORMATION_TEMPORAL_VERSION='special-formation-temporal-v1-preview';
const POS=['year','month','day','hour'],LAYERS=['daeun','seun','wolun','ilun'];
const ROOT='/modules/hypothesisSynthesis/frames/';
const UNIFIED='/modules/unified';
const PARALLEL='/modules/parallelFormationReview';
const copy=structuredClone,uniq=xs=>[...new Set(xs)];
const groupKey=g=>JSON.stringify([g.type,g.members]);
function temporalSource(unified,index){
 const t=unified.temporal,f=t?.frames[index];
 if(!f)return null;
 if(Object.hasOwn(f.packet,'temporal'))return {value:f.packet.temporal,pointer:UNIFIED+'/temporal/frames/'+index+'/packet/temporal'};
 if(Object.hasOwn(t.shared.packet,'temporal'))return {value:t.shared.packet.temporal,pointer:UNIFIED+'/temporal/shared/packet/temporal'};
 if(unified.natalReferences.packet.includes('temporal'))return {value:unified.natal.packet.temporal,pointer:UNIFIED+'/natal/packet/temporal'};
 return null;
}
const fromMask=(layers,mask)=>layers.filter((_,i)=>mask&(1<<i));
function subsetsForGroups(pillars,layers,combined){
 const natal=POS.map(p=>pillars[p]?.branch).filter(Boolean);
 const examined=[];
 for(let mask=0;mask<(1<<layers.length);mask++){
  const selected=fromMask(layers,mask);
  const groups=new Set(analyzeBranchGroupsV2([...natal,...selected.map(l=>l.pillar.branch)]).map(groupKey));
  examined.push({mask,groups});
 }
 return combined.map(g=>{
  const k=groupKey(g),matches=examined.filter(x=>x.groups.has(k));
  // All inclusion-minimal witnesses, not intersection of required layers:
  // two redundant incoming branches may each independently complete a group.
  const minimal=matches.filter(a=>!matches.some(b=>a.mask!==b.mask&&(a.mask&b.mask)===b.mask));
  return {...copy(g),minimalTransitLayerSets:minimal.map(m=>fromMask(layers,m.mask).map(l=>l.id)),actualTransformation:null};
 });
}
export function projectSpecialTemporalObservations(unified,index){
 const source=temporalSource(unified,index),t=source?.value;
 const base={version:SPECIAL_FORMATION_TEMPORAL_VERSION,sourcePointer:source?.pointer??null,scope:'same-natal-chart-and-sampled-transit-layers',actualImpact:null,selectionAuthority:false};
 if(t?.status!=='diagnostic'||!Array.isArray(t.layers)||!Array.isArray(t.arrivals))return {...base,status:'unavailable',layers:[],missingLayers:[...LAYERS],daeunStatus:t?.daeun?.status??null,arrivals:[],pairs:[],branchGroups:[]};
 if(t.layers.length>LAYERS.length||new Set(t.layers.map(l=>l.id)).size!==t.layers.length||t.layers.some(l=>!LAYERS.includes(l.id)))throw Error('invalid special temporal layers');
 const pillars=unified.chart.pillars;
 const obs=observeTransitLayers({pillars},t.layers,{crossLayerRepetitionOnly:true});
 // The native emitter owns exact arrival identities; never infer a stem
 // contact from hidden stems or synthesize new arrival IDs.
 const expected=obs.layers.flatMap(l=>[
  ['transit:'+l.id+':visible',l.stem.stem,l.stem.element,'visible',null],
  ...l.branch.hiddenStems.map(h=>['transit:'+l.id+':hidden:'+h.stem,h.stem,h.element,'hidden',h.role])
 ]);
 const byId=new Map(t.arrivals.map((a,i)=>[a.id,{a,i}]));
 if(expected.length!==t.arrivals.length||byId.size!==t.arrivals.length||expected.some(([id,s,e,layer,role])=>{
  const a=byId.get(id)?.a;return !a||a.stem!==s||a.element!==e||a.layer!==layer||a.hiddenRole!==role||a.transitLayer!==id.split(':')[1];
 }))throw Error('special temporal arrival provenance mismatch');
 const arrivals=t.arrivals.map((a,i)=>({...copy(a),sourcePointer:source.pointer+'/arrivals/'+i,effective:null}));
 return {...base,status:'diagnostic',layers:copy(t.layers),missingLayers:LAYERS.filter(l=>!t.layers.some(x=>x.id===l)),daeunStatus:t.daeun?.status??null,arrivals,pairs:copy(obs.pairs),branchGroups:subsetsForGroups(pillars,t.layers,obs.groups.combined)};
}
const relationDirection=r=>r.type==='same'?'same-element':r.type==='generate'?(r.direction==='left-to-right'?'supply-to-anchor':'drain-from-anchor'):(r.direction==='left-to-right'?'control-of-anchor':'anchor-control-burden');
function direction(c,e){
 if(c.directions.support.includes(e))return 'support';
 if(c.directions.opposition.includes(e))return 'opposition';
 return c.directions.mixed.includes(e)?'mixed':'unassigned';
}
function stance(c,e){
 if(c.family==='huaqi')return e===c.nativeScreen.target?'target':c.nativeScreen.supportingElements.includes(e)?'support':c.nativeScreen.opposingElements.includes(e)?'opposition':'conditional';
 return c.usefulRoleCandidates?.roles.find(r=>r.element===e)?.stance??'unassigned';
}
function actorStem(a,pillars){return a.layer==='visible'?pillars[a.position].stem:a.id.split(':').at(-1);}
function reviewAnchors(c,scope,pillars){
 const positions=new Set(c.family==='huaqi'?scope.formations.find(f=>f.id===c.nativeScreen.formationId)?.positions??[]:[]);
 const screen=c.nativeScreen,screenActors=new Set([...(screen.anchorIds??[]),...(screen.principalOppositionIds??[]),...(screen.visibleOppositionIds??[]),...(screen.rootedOppositionIds??[]),...(c.followingQuality??[]).flatMap(q=>q.evidence.map(e=>e.actorId)),...(c.family==='huaqi'?[]:['visible:day'])]);
 return scope.actors.map(a=>{
  const stem=actorStem(a,pillars),element=stemInfo(stem).element;
  const role=stance(c,element),pairParticipant=c.family==='huaqi'&&a.layer==='visible'&&positions.has(a.position);
  return {actorId:a.id,position:a.position,layer:a.layer,stem,element,role:pairParticipant?'pair-participant':role,
   direction:pairParticipant?'unassigned':direction(c,element),rootState:a.rootState??null,uncontestedRootIds:copy(a.uncontestedRootIds),contestedRootIds:copy(a.contestedRootIds)};
 }).filter(a=>a.role==='pair-participant'||a.direction!=='unassigned'||screenActors.has(a.actorId));
}
function candidatePair(c,scope,pillars,observations,basePointer){
 const f=scope.formations.find(x=>x.id===c.nativeScreen.formationId&&x.layer==='stem'&&x.dayParticipates);
 if(!f||f.positions.length!==2||!f.positions.includes('day'))return {status:'natal-pair-evidence-unavailable',formationId:c.nativeScreen.formationId,participants:[],competingPartners:[],actualTransformation:null};
 const participants=f.positions.map(position=>({actorId:'visible:'+position,position,stem:pillars[position].stem}));
 const pair=stemCombination(...participants.map(a=>a.stem));
 if(pair?.associatedElement!==c.nativeScreen.target)throw Error('special natal pair identity mismatch');
 const competingPartners=observations.pairs.flatMap((p,i)=>{
  const a=participants.find(a=>a.position===p.right);
  if(!a||!p.stemCombination)return [];
  const arrival=observations.arrivals.find(t=>t.transitLayer===p.left&&t.layer==='visible');
  if(!arrival)throw Error('missing competing transit stem');
  return [{natalActorId:a.actorId,arrivalId:arrival.id,transitLayer:arrival.transitLayer,stem:arrival.stem,associatedElement:p.stemCombination.associatedElement,
   requiredTransitLayers:[arrival.transitLayer],sourcePointer:basePointer+'/pairs/'+i,actualDiversion:null}];
 });
 return {status:competingPartners.length?'competing-partner-review':'no-incoming-stem-partner-observed',formationId:f.id,target:c.nativeScreen.target,participants,
  competingPartners,h7Status:c.nativeScreen.h7Status,actualTransformation:null};
}
function layerStatus(signals){
 const s=signals.some(a=>a.direction==='support'),o=signals.some(a=>a.direction==='opposition');
 return s&&o||signals.some(a=>a.direction==='mixed')?'mixed-review':o?'opposition-review':s?'maintenance-review':'conditional-review';
}
function layerReviews(c,observations,anchors,basePointer){
 return observations.layers.map(l=>{
  const arrivalSignals=observations.arrivals.filter(a=>a.transitLayer===l.id).map(a=>({arrivalId:a.id,stem:a.stem,element:a.element,layer:a.layer,hiddenRole:a.hiddenRole,role:stance(c,a.element),functionalRole:c.family==='huaqi'?null:c.usefulRoleCandidates.roles.find(r=>r.element===a.element)?.role??null,direction:direction(c,a.element),sourcePointer:a.sourcePointer,actualEffect:null}));
  const contacts=observations.pairs.flatMap((p,i)=>p.left!==l.id?[]:anchors.filter(a=>a.position===p.right).flatMap(a=>{
   // Stem contacts attach only to visible natal occurrences. Branch
   // signals attach to the slot of hidden actors, never as direct actions.
   if(a.layer==='visible'&&(p.stemCombination||p.stemRelation.type==='control'))return [{actorId:a.actorId,actorRole:a.role,kind:'visible-stem-contact',relation:relationDirection(p.stemRelation),stemCombination:copy(p.stemCombination),sourcePointer:basePointer+'/pairs/'+i,actualEffect:null}];
   if(a.layer==='hidden'&&p.branchSignals.length)return [{actorId:a.actorId,actorRole:a.role,kind:'hidden-actor-branch-slot-context',signals:copy(p.branchSignals),sourcePointer:basePointer+'/pairs/'+i,actualEffect:null}];
   return [];
  }));
  // Matching transit hidden occurrences are possible root access, not
  // established new roots or effective support. Preserve original root IDs.
  const rootAccessCandidates=anchors.filter(a=>a.layer==='visible').flatMap(a=>arrivalSignals.filter(s=>s.layer==='hidden'&&s.element===a.element).map(s=>({actorId:a.actorId,actorRole:a.role,arrivalId:s.arrivalId,match:s.stem===a.stem?'exact-stem':'same-element',natalUncontestedRootIds:copy(a.uncontestedRootIds),natalContestedRootIds:copy(a.contestedRootIds),sourcePointer:s.sourcePointer,actualRootEffect:null})));
  return {transitLayer:l.id,pillar:copy(l.pillar),status:layerStatus(arrivalSignals),visibleStatus:layerStatus(arrivalSignals.filter(s=>s.layer==='visible')),arrivalSignals,contacts,rootAccessCandidates,actualEffect:null};
 });
}
// Bind observations to the existing family-specific unresolved obligations.
// A witness only makes the obligation relevant for review, never satisfied.
function conditionReviews(ids,layers,groups,pair){
 const roleByCondition={
  'independent-day-support':['peer','resource'],
  'opposing-support-access':['peer','resource'],
  'wealth-dominance':['wealth'],
  'officer-dominance':['officer'],
  'output-led-flow':['output'],
  'wealth-reception':['wealth'],
  'support-compatibility':['peer','resource'],
  'peer-dominance':['peer'],
  'effective-officer-opposition':['officer'],
  'joint-support-dominance':['peer','resource'],
  'effective-drain-or-control':['output','wealth','officer']
 };
 const signals=layers.flatMap(l=>l.arrivalSignals);
 return ids.map(id=>{
  const role=Object.hasOwn(roleByCondition,id)?roleByCondition[id]:null;
  const matches=role?signals.filter(s=>role.includes(s.functionalRole)):['chart-wide-target-coherence','maintenance-and-rescue'].includes(id)?signals.filter(s=>s.direction!=='unassigned'):[];
  const groupRefs=['chart-wide-target-coherence','maintenance-and-rescue'].includes(id)?groups.filter(g=>g.direction!=='unassigned').map(g=>g.sourcePointer):[];
  const pairRefs=id==='day-pair-effective-transformation'?(pair?.competingPartners??[]).map(p=>p.sourcePointer):[];
  const accesses=id==='independent-day-support'?layers.flatMap(l=>l.rootAccessCandidates.filter(r=>r.actorId==='visible:day').map(r=>r.sourcePointer)):[];
  const sourcePointers=uniq([...matches.map(s=>s.sourcePointer),...groupRefs,...pairRefs,...accesses]);
  return {id,state:sourcePointers.length?'conditional-evidence-observed':'unresolved',arrivalIds:matches.map(s=>s.arrivalId),sourcePointers,actualSatisfied:null};
 });
}
export function projectSpecialCandidateTemporal(c,observations,{scope,pillars,frameIndex,candidateIndex,conditionIndex}){
 const base={version:SPECIAL_FORMATION_TEMPORAL_VERSION,scope:'candidate-conditional-formation-maintenance',family:c.family,
  candidatePointer:PARALLEL+'/candidates/'+candidateIndex,conditionPointer:conditionIndex==null?null:PARALLEL+'/nativeFormationEvidence/conditions/'+conditionIndex,
  actualFormation:null,actualFormationChange:null,actualQualityChange:null,actualUsefulElement:null,selectionAuthority:false,
  limitations:['natal-candidate-retained-not-reclassified','visible-stem-and-hidden-role-separated','branch-slot-context-not-direct-actor-action','root-access-not-effective-root','group-completion-not-transformation','competing-partner-not-diversion','sampled-layer-not-continuous-persistence','no-h7-or-h8-reevaluation']};
 const empty=status=>({...base,status,natalAnchors:[],layerReviews:[],branchGroupReviews:[],crossLayerTensions:[],pairReview:null,followingReview:null,natalObligationIds:[],conditionReviews:[],actualOutcome:null});
 if(observations?.status!=='diagnostic'||scope?.status!=='diagnostic')return empty('unavailable');
 if(c.family!=='huaqi'&&!Array.isArray(c.usefulRoleCandidates?.roles))return empty('policy-unavailable');
 const pointer=ROOT+frameIndex+'/specialTemporalObservations';
 const anchors=reviewAnchors(c,scope,pillars);
 const layerRows=layerReviews(c,observations,anchors,pointer);
 const crossLayerTensions=layerRows.flatMap(a=>layerRows.filter(b=>b.transitLayer!==a.transitLayer&&a.arrivalSignals.some(s=>s.direction==='support')&&b.arrivalSignals.some(s=>s.direction==='opposition')).map(b=>({supportLayer:a.transitLayer,oppositionLayer:b.transitLayer,requiredTransitLayers:[a.transitLayer,b.transitLayer],supportArrivalIds:a.arrivalSignals.filter(s=>s.direction==='support').map(s=>s.arrivalId),oppositionArrivalIds:b.arrivalSignals.filter(s=>s.direction==='opposition').map(s=>s.arrivalId),actualConflict:null})));
 const branchGroupReviews=observations.branchGroups.flatMap((g,i)=>g.newMembership&&g.associatedElement?[{type:g.type,members:copy(g.members),associatedElement:g.associatedElement,direction:direction(c,g.associatedElement),minimalTransitLayerSets:copy(g.minimalTransitLayerSets),sourcePointer:pointer+'/branchGroups/'+i,actualTransformation:null}]:[]);
 const pairReview=c.family==='huaqi'?candidatePair(c,scope,pillars,observations,pointer):null;
 const quality=c.followingQuality?.find(q=>q.family===c.family)??null;
 const followingReview=c.family==='huaqi'?null:{nativeQualityHypothesis:quality?.qualityHypothesis??null,nativeQualityStatus:quality?.status??null,
  nativeOppositionEvidence:copy(quality?.evidence??[]),visibleAdverseArrivalIds:layerRows.flatMap(l=>l.arrivalSignals.filter(s=>s.direction==='opposition'&&s.layer==='visible').map(s=>s.arrivalId)),
  adversePrincipalHiddenArrivalIds:layerRows.flatMap(l=>l.arrivalSignals.filter(s=>s.direction==='opposition'&&s.layer==='hidden'&&s.hiddenRole==='principal').map(s=>s.arrivalId)),
  daySupportAccessCandidates:layerRows.flatMap(l=>l.rootAccessCandidates.filter(a=>a.actorId==='visible:day')),
  actualQualityChange:null};
 const obligation=scope.hypotheses.find(h=>h.family===c.family);
 const natalObligationIds=copy(obligation?.obligations.map(o=>o.id)??[]);
 return {...base,status:'conditional-review',natalAnchors:anchors,layerReviews:layerRows,branchGroupReviews,crossLayerTensions,pairReview,followingReview,
  natalObligationIds,conditionReviews:conditionReviews(natalObligationIds,layerRows,branchGroupReviews,pairReview),actualOutcome:null};
}
