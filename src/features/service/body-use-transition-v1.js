import {SajuError} from '../../core/error.js';
import {elementRelation} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {lifeStage,LIFE_STAGE_VERSION} from '../../core/root-dynamics.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {attachBodyUseForceReview} from './body-use-force-review-v1.js';
import {attachBodyUseOutcomeReview} from './body-use-outcome-review-v1.js';
import {analyzeStemReadingEvidence,STEM_READING_EVIDENCE_VERSION} from './stem-reading-evidence-v1.js';

export const BODY_USE_TRANSITION_VERSION='body-use-transition-v1-preview';
const bad=()=>new SajuError('body-use-transition-input','체용 전환 정책과 분석 범위를 확인해 주세요.');
const positions=['year','month','day','hour'];
const keys=['policy','birth','birthBasis','gender','targets','referencePositions','transitLayers'];
const actorId=slot=>positions.includes(slot)?'visible:'+slot:'transit:'+slot+':visible';
const pairId=(a,b)=>JSON.stringify([a,b].sort());
const role=r=>r.type==='same'?'peer':r.type==='generate'?(r.direction==='right-to-left'?'support':'output'):(r.direction==='right-to-left'?'pressure':'wealth');
const requiredLayers=actors=>[...new Set(actors.map(a=>a.transitLayer).filter(Boolean))].sort();
const guidance={
 support:'체의 생조가 필요한 경우 검토',peer:'보강과 경쟁을 모두 검토',output:'체가 감당할 수 있고 발설이 필요한 경우 검토',
 wealth:'체가 감당할 수 있고 재의 제어가 적절한 경우 검토',pressure:'규율·제어가 필요한 경우 검토하되 실제 손상 및 구응도 함께 확인'
};
const obligations={
 support:['body-needs-support','support-sufficient-and-effective'],
 peer:['body-needs-peer','peer-help-versus-competition-resolved'],
 output:['body-has-output-capacity','output-needed-and-effective'],
 wealth:['body-has-control-capacity','wealth-control-appropriate-and-effective'],
 pressure:['body-needs-regulation','pressure-appropriate-and-not-decisively-injurious']
};
function registry(pairs,actors){
 const byId=new Map(actors.map(a=>[a.id,a]));
 return pairs.map(p=>{
  const left=actorId(p.left),right=actorId(p.right),r=p.stemRelation;
  if(!byId.has(left)||!byId.has(right))throw bad();
  const expected=elementRelation(byId.get(left).element,byId.get(right).element);
  if(r.type!==expected.type||r.direction!==expected.direction)throw bad();
  const directed=r.direction==='right-to-left'?[right,left]:[left,right];
  return {id:pairId(left,right),slots:[p.left,p.right],participantIds:[left,right],
   relation:{kind:r.type,from:r.type==='same'?null:directed[0],to:r.type==='same'?null:directed[1]},
   combination:p.stemCombination,branchSignals:p.branchSignals,
   requiredTransitLayers:requiredLayers([byId.get(left),byId.get(right)]),independentEvidence:false,actualEffect:null};
 });
}
function roleRows(view,actor,otherActors,allPairs,temporal=false){
 const byId=new Map(otherActors.map(a=>[a.id,a])),index=new Map(allPairs.map(p=>[p.id,p]));
 return view.relations.map(r=>{
  const id=temporal?r.arrivalId:r.targetId,other=byId.get(id),pair=index.get(pairId(actor.id,id));
  if(!other||!pair||id===actor.id)throw bad();
  const expected=elementRelation(actor.element,other.element);
  if(r.elementRelation?.type!==expected.type||r.elementRelation.direction!==expected.direction)throw bad();
  const k=role(expected);
  return {actorId:id,relationId:pair.id,relativeTenGod:temporal?r.relativeTenGod:r.tenGod,role:k,requiredTransitLayers:pair.requiredTransitLayers,actualUse:null};
 });
}
function rootContext(actor,structural,pairs,arrivals=[]){
 const natal=structural.roots.find(r=>r.position===actor.position&&r.stem===actor.stem);
 if(!natal)throw bad();
 const roots=natal.positions.filter(p=>p.matches.length).map(p=>({slotId:p.position,scope:'natal',branch:p.branch,matches:p.matches.map(m=>({stem:m.stem,role:m.role,match:m.match})),stage:p.stage,natalClashExposed:p.exposedToClash}));
 for(const a of arrivals){
  const matches=getHiddenStems(a.pillar.branch).filter(h=>h.element===actor.element).map(h=>({stem:h.stem,role:h.role,match:h.stem===actor.stem?'exact-stem':'same-element'}));
  if(matches.length)roots.push({slotId:a.id,scope:'transit',branch:a.pillar.branch,matches,stage:lifeStage(actor.stem,a.pillar.branch),natalClashExposed:false});
 }
 return {seasonToBody:elementRelation(structural.season.seasonElement,actor.element),monthPrincipalToBody:elementRelation(structural.season.monthPrincipalElement,actor.element),
  roots:roots.map(p=>({...p,clashRelationIds:pairs.filter(r=>r.slots.includes(p.slotId)&&r.branchSignals.some(s=>s.type==='branch.clash')).map(r=>r.id),actualRootEffect:null})),
  commandResolved:false,actualCapacity:null};
}
function pressureReview(body,actors,pairs){
 const index=new Map(pairs.map(p=>[p.id,p])),byId=new Map(actors.map(a=>[a.id,a]));
 const edge=(from,to,kind)=>{const p=index.get(pairId(from,to));return p?.relation.kind===kind&&p.relation.from===from&&p.relation.to===to?p:null;};
 const threats=pairs.filter(p=>p.relation.kind==='control'&&p.relation.to===body.id);
 return threats.map(t=>{
  const threat=t.relation.from,paths=[];
  for(const helper of actors){
   if(helper.id===threat||helper.id===body.id)continue;
   const protectedBy=edge(helper.id,threat,'control');
   const mediatedBy=edge(threat,helper.id,'generate'),supports=edge(helper.id,body.id,'generate');
   const add=(kind,links)=>paths.push({id:JSON.stringify([kind,body.id,threat,helper.id]),kind,helperActorId:helper.id,
    relationIds:[t.id,...links.map(x=>x.id)],requiredTransitLayers:requiredLayers([body,byId.get(threat),helper]),actualEffect:null});
   if(protectedBy)add('protection',[protectedBy]);
   if(mediatedBy&&supports)add('mediation',[mediatedBy,supports]);
  }
  return {threatActorId:threat,pressureRelationId:t.id,paths,actualRecovery:null};
 });
}
function scenarios(rows){
 return [
  {id:'support-needed',assumption:'body-needs-support',roles:['support','peer']},
  {id:'capacity-and-purpose',assumption:'body-has-capacity-and-needs-output-or-regulation',roles:['output','wealth','pressure']}
 ].map(s=>({id:s.id,assumption:s.assumption,candidates:rows.filter(r=>s.roles.includes(r.role)).map(r=>({
   actorId:r.actorId,relationId:r.relationId,role:r.role,question:guidance[r.role],requirements:obligations[r.role].map(id=>({id,satisfied:null})),actualUse:null
 })),assumptionSatisfied:null,selectedUse:null}));
}
// Stages describe each known branch relative to the selected body stem.
 // A stage is neither a root nor an effective-strength observation.
function stageContext(actor,structural,arrivals=[]){
 const natal=structural.roots.find(r=>r.position===actor.position&&r.stem===actor.stem);
 if(!natal)throw bad();
 return {basis:LIFE_STAGE_VERSION,rows:[
  ...natal.positions.map(p=>({slotId:p.position,scope:'natal',branch:p.branch,stage:lifeStage(actor.stem,p.branch),actualEffect:null})),
  ...arrivals.map(p=>({slotId:p.id,scope:'transit',branch:p.pillar.branch,stage:lifeStage(actor.stem,p.pillar.branch),actualEffect:null}))
 ],actualStrength:null};
}
function bodyView(v,actors,pairs,structural,frame=null,natal=null){
 if(!v.available)return {position:v.position,available:false,body:null,roles:[],arrivalRoles:[],strengthContext:null,lifeStages:null,pressureReviews:[],combinationRelationIds:[],useScenarios:[],actualStrength:null,selectedUse:null};
 const body=actors.find(a=>a.id===v.anchorId);if(!body)throw bad();
 const other=actors.filter(a=>a.id!==body.id&&!a.transitLayer),all=natal??pairs;
 const roles=roleRows(v,body,other,all),arrivalView=frame?.primaryEvidence.views.find(x=>x.position===v.position);
 if(frame&&(!arrivalView?.available||arrivalView.anchorId!==body.id))throw bad();
 const arrivalRoles=frame?roleRows(arrivalView,body,actors.filter(a=>a.transitLayer),pairs,true):[];
 return {position:v.position,available:true,body:{actorId:body.id,stem:body.stem,element:body.element},
  scope:v.position==='day'?'canonical-body-reference':'relative-body-reference',
  roles:frame?[]:roles,arrivalRoles, strengthContext:rootContext(body,structural,pairs,frame?.primaryEvidence.pillars??[]),
  lifeStages:stageContext(body,structural,frame?.primaryEvidence.pillars??[]),
  pressureReviews:pressureReview(body,actors,pairs),combinationRelationIds:pairs.filter(p=>p.participantIds.includes(body.id)&&p.combination!==null).map(p=>p.id),
  useScenarios:scenarios([...roles,...arrivalRoles]),actualStrength:null,selectedUse:null};
}
// Internal projection receives a same-request native reading only. It is not
// a public trust boundary for caller-authored packets or a second strength engine.
export function projectBodyUseTransition(reading){
 if(reading?.version!==STEM_READING_EVIDENCE_VERSION)throw bad();
 const base={version:BODY_USE_TRANSITION_VERSION,sourceVersion:reading.version,status:reading.status,completeHour:reading.completeHour,canonicalReference:'day',referencePositions:reading.referencePositions,transitLayers:reading.transitLayers,
 interpretationScope:'editorial-relative-body-use-hypotheses',sourcePolicy:{basis:'existing-relative-stem-and-body-use-contexts',classicalAttribution:false,editionCollationComplete:false},
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['relative-body-not-new-day-master','no-rebased-classical-pattern-or-useful-element','body-capacity-and-use-requirements-unresolved','root-inventory-not-independent-actors','shared-relations-not-independent-evidence','observed-path-not-effective-protection','missing-layer-not-negative-evidence','no-count-as-strength-or-event-prediction','life-stage-not-strength-or-root']};
 if(reading.status==='restricted')return structuredClone({...base,natal:null,frames:[]});
 const n=reading.primaryEvidence,s=reading.structuralEvidence;
 if(!n||!s||n.actors.some(a=>a.layer!=='visible'))throw bad();
 const natalPairs=registry(n.pairs,n.actors);
 const natal={actors:n.actors,relations:natalPairs,views:n.views.map(v=>bodyView(v,n.actors,natalPairs,s))};
 const frames=reading.frames.map(f=>{
  const meta={target:f.target,status:f.status,availableLayers:f.availableLayers,missingLayers:f.missingLayers,actualImpact:null};
  if(!f.primaryEvidence)return {...meta,arrivals:[],relations:[],views:[]};
  const arrivals=f.primaryEvidence.arrivals;
  if(arrivals.some(a=>a.layer!=='visible'||!f.availableLayers.includes(a.transitLayer)))throw bad();
  const actors=[...n.actors,...arrivals],relations=registry(f.primaryEvidence.pairs,actors),pairs=[...natalPairs,...relations];
  if(new Set(pairs.map(r=>r.id)).size!==pairs.length)throw bad();
  return {...meta,arrivals,relations,views:n.views.map(v=>bodyView(v,actors,pairs,s,f,natalPairs))};
 });
 return structuredClone({...base,natal,frames});
}
export function analyzeBodyUseTransition(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||input.policy!==BODY_USE_TRANSITION_VERSION||Object.keys(input).some(k=>!keys.includes(k)))throw bad();
 const reading=analyzeStemReadingEvidence({...input,policy:STEM_READING_EVIDENCE_VERSION,includeConditional:false,includeLatent:false});
 return reviewBodyUseTransition(reading);
}
// Internal: reuse the already scoped native reading in the unified session.
export function reviewBodyUseTransition(reading){
 const transition=projectBodyUseTransition(reading);
 if(transition.status==='restricted')return {...transition,forceReview:null,outcomeReview:null};
 const force=analyzeStemForceEvidence({saju:{pillars:reading.primaryEvidence.pillars}});
 return attachBodyUseOutcomeReview(attachBodyUseForceReview(transition,reading,force,observeRelativeForce(force)));
}
