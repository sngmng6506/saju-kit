import {elementRelation,stemInfo,branchElement} from '../../core/elements.js';
import {tenGodForStem} from '../../core/natal.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {lifeStage} from '../../core/root-dynamics.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {branchRelationsV2,analyzeBranchGroupsV2} from '../../core/extended-relations.js';
import {stemCombination} from '../../core/relations.js';
import {projectFamilyOccurrenceEdges,projectFamilyConditionalReview} from './family-conditional-review-v1.js';

export const FAMILY_PERSPECTIVES_VERSION='family-perspectives-v1-preview';
const positions=['year','month','day','hour'];
const stems=[...'갑을병정무기경신임계'];
const roles=['ancestor','father','mother','siblings','spouse','children','son-symbol','daughter-symbol'];
const palaceRoles={year:['ancestor'],month:['father','mother','siblings'],day:['spouse'],hour:['children','son-symbol','daughter-symbol']};
const uniq=xs=>[...new Set(xs)];
const category=r=>r.type==='same'?'peer':r.type==='generate'?(r.direction==='right-to-left'?'support':'output'):(r.direction==='right-to-left'?'pressure':'wealth');
const actorSlot=a=>a.transitLayer?'transit:'+a.transitLayer+':'+a.layer:a.position+':'+a.layer;
function relative(body,target){
 const relation=elementRelation(body.element,target.element);
 return {actorId:target.id,relativeTenGod:tenGodForStem(body.stem,target.stem),role:category(relation),relation,
  sameOccurrence:body.id===target.id,sharedPhysicalSlot:actorSlot(body)===actorSlot(target),actualUse:null};
}
function pair(left,right,byId,edgeBy,pillars){
 const relations=(left.actorIds??[]).flatMap(id=>(right.actorIds??[]).map(j=>{
  const a=byId.get(id),b=byId.get(j);
  const shared=a.id===b.id||actorSlot(a)===actorSlot(b);
  return {leftActorId:id,rightActorId:j,leftPerspective:relative(a,b),rightPerspective:relative(b,a),
   relativeEdgeIds:shared?[]:[edgeBy.get(id+'>'+j),edgeBy.get(j+'>'+id)].filter(Boolean).map(e=>e.id),
   branchSignals:a.position===b.position?[]:branchRelationsV2(pillars[a.position].branch,pillars[b.position].branch),
   sameOccurrence:a.id===b.id,sharedPhysicalSlot:shared,effective:null};
 }));
 return {leftRoleId:left.id,rightRoleId:right.id,relations,actualRelationship:null};
}
function familyRoles(view){
 return view.primary.filter(r=>roles.includes(r.role)).map(r=>({...r,actorIds:r.actorIds??[]}));
}
// This is an explicit recursive symbolic extension of the source's absolute
// parent mapping, NOT a new chart, not a source-attested in-law rule.
function spouseParents(spouse,actors,completeHour){
 const defs=[['spouse-father',['편재','정재'],0],['spouse-mother',['편인','정인'],1]];
 return defs.map(([role,gods,polarity])=>{
  const targetStems=stems.filter((s,i)=>i%2===polarity&&gods.includes(tenGodForStem(spouse.stem,s)));
  const actorIds=actors.filter(a=>a.id!==spouse.id&&targetStems.includes(a.stem)).map(a=>a.id);
  return {id:JSON.stringify(['spouse-parent-analogy',spouse.id,role]),role,spouseActorId:spouse.id,
   sourceBasis:'sanming-six-kin:principal-absolute-polarity',scope:'editorial-recursive-symbolic-extension',
   targetStems,actorIds,observed:actorIds.length?true:completeHour?false:null,selected:null,actualPerson:null};
 });
}
function bodyView(body,actors,forceBy,profiles,edgeBy){
 const f=forceBy.get(body.id);if(!f)throw Error('family body occurrence binding');
 const rows=actors.filter(a=>a.id!==body.id).map(a=>{
  const r=relative(body,a);
  const edges=r.sharedPhysicalSlot?[]:[edgeBy.get(body.id+'>'+a.id),edgeBy.get(a.id+'>'+body.id)].filter(Boolean);
  return {...r,relativeEdgeIds:edges.map(e=>e.id),blockers:uniq(edges.flatMap(e=>e.blockers)),independentSupply:false};
 });
 return {actorId:body.id,bodyStem:body.stem,bodyElement:body.element,position:body.position,layer:body.layer,
  forceProfile:f.element===body.element?profiles[body.id]:null,roots:f.element===body.element?f.roots:[],rootBasis:f.element===body.element?f.rootBasis:null,seasonal:f.element===body.element?f.seasonal:null,
  pressureAndProtection:f.element===body.element?f.protectionAndMediation:[],nativeForceScope:body.layer==='hidden'?'branch-node-context-not-independent-hidden-action':'visible-stem-context',nativeElementMatches:f.element===body.element,roles:rows,
  useScenarios:[
   {assumption:'body-needs-support',candidateActorIds:rows.filter(r=>['support','peer'].includes(r.role)).map(r=>r.actorId),selectedUse:null},
   {assumption:'body-has-capacity-and-needs-output-or-regulation',candidateActorIds:rows.filter(r=>['output','wealth','pressure'].includes(r.role)).map(r=>r.actorId),selectedUse:null}
  ],actualStrength:null,selectedUse:null,actualOutcome:null};
}
// A transit must participate in each new path. Shared physical slots are
// excluded; all hidden participants require access review.
function temporalRescueCandidates(body,natal,arrivals){
 const pool=[...natal,...arrivals].filter(a=>a.id!==body.id&&actorSlot(a)!==actorSlot(body));
 const directed=(a,b,kind)=>{const r=elementRelation(a.element,b.element);return r.type===kind&&r.direction==='left-to-right';};
 return pool.filter(threat=>directed(threat,body,'control')).flatMap(threat=>{
  const paths=pool.filter(helper=>helper.id!==threat.id&&actorSlot(helper)!==actorSlot(threat)&&
    (threat.transitLayer||helper.transitLayer)).flatMap(helper=>{
   const kinds=[];
   if(directed(helper,threat,'control'))kinds.push('protection');
   if(directed(threat,helper,'generate')&&directed(helper,body,'generate'))kinds.push('mediation');
   return kinds.map(kind=>({kind,helperActorId:helper.id,threatActorId:threat.id,bodyActorId:body.id,
    requiredTransitLayers:uniq([threat.transitLayer,helper.transitLayer].filter(Boolean)),
    conditions:['helper-access-and-capacity','threat-effective','body-preserved',...([body,threat,helper].some(a=>a.layer==='hidden')?['hidden-participant-access-unresolved']:[])],
    actualRecovery:null}));
  });
  return paths.length?[{threatActorId:threat.id,paths,actualRecovery:null}]:[];
 });
}
function frameProjection(frame,shared,bodies,natalActors,pillars,rolePalaces){
 const t=frame.packet?.temporal??shared?.temporal;
 const base={target:frame.target,status:frame.status,actualImpact:null};
 if(!t?.layers)return {...base,status:'unavailable',layers:[],arrivals:[],views:[],palaceContacts:[],newGroups:[]};
 const layers=t.layers.filter(l=>l.pillar);
 const arrivals=layers.flatMap(l=>[
  {id:'transit:'+l.id+':visible',transitLayer:l.id,layer:'visible',stem:l.pillar.stem,...stemInfo(l.pillar.stem),hiddenRole:null},
  ...getHiddenStems(l.pillar.branch).map(h=>({id:'transit:'+l.id+':hidden:'+h.stem,transitLayer:l.id,layer:'hidden',stem:h.stem,...stemInfo(h.stem),hiddenRole:h.role}))
 ]);
 const views=bodies.map(body=>({actorId:body.id,arrivalRoles:arrivals.map(a=>({...relative(body,a),requiredTransitLayers:[a.transitLayer]})),
  arrivingRoots:layers.flatMap(l=>getHiddenStems(l.pillar.branch).filter(h=>h.element===body.element).map(h=>({layer:l.id,branch:l.pillar.branch,stem:h.stem,hiddenRole:h.role,match:h.stem===body.stem?'exact-stem':'same-element',actualRootEffect:null}))),
  stages:layers.map(l=>({layer:l.id,stage:lifeStage(body.stem,l.pillar.branch),actualEffect:null})),
  recoveryCandidates:temporalRescueCandidates(body,natalActors,arrivals),actualImpact:null}));
 const palaceContacts=positions.filter(p=>pillars[p]).flatMap(p=>layers.map(l=>({position:p,palaceRoles:rolePalaces[p],layer:l.id,
  stemCombination:stemCombination(pillars[p].stem,l.pillar.stem),branchSignals:branchRelationsV2(pillars[p].branch,l.pillar.branch),actualImpact:null})));
 const natalSlots=positions.filter(p=>pillars[p]).map(p=>({slot:p,branch:pillars[p].branch}));
 const slots=[...natalSlots,...layers.map(l=>({slot:l.id,branch:l.pillar.branch}))];
 const existing=analyzeBranchGroupsV2(natalSlots.map(s=>s.branch));
 const newGroups=analyzeBranchGroupsV2(slots.map(s=>s.branch)).filter(g=>!existing.some(x=>x.type===g.type&&JSON.stringify(x.members)===JSON.stringify(g.members))).map(g=>({...g,participants:slots.filter(s=>(g.members??[]).includes(s.branch)),actualImpact:null}));
 return {...base,layers,missingLayers:['daeun','seun','wolun','ilun'].filter(l=>!layers.some(x=>x.id===l)),arrivals,views,palaceContacts,newGroups};
}
// Explicit relative-ten-god review is a separate convention, not an
// override of the source-specific absolute-polarity mapping.
function rolePalaceReferences(pillars,actors,sources,convention,judgment,completeHour){
 const female=convention==='classical-female-chart',day=pillars.day.stem;
 const defs=[
  ['father','month','편재','primary'],['mother','month','정인','primary'],
  ['siblings','month','비견','primary'],['siblings','month','겁재','parallel'],
  ['spouse','day',female?'정관':'정재','primary'],
  ['spouse','day',female?'편관':'편재','alternative'],
  ['children','hour',female?'식신':'정관','parallel'],
  ['children','hour',female?'상관':'편관','parallel']
 ];
 const rows=defs.map(([role,palacePosition,tenGod,priority])=>({
  role,palacePosition,tenGod,priority,stem:stems.find(x=>tenGodForStem(day,x)===tenGod)
 }));
 const canonical=judgment??{};
 const refs=rows.map(row=>{
  const {stem,palacePosition}=row,element=stemInfo(stem).element;
  const found=actors.filter(a=>a.id!=='visible:day'&&a.stem===stem);
  const actorIds=found.map(a=>a.id);
  const positionsView=positions.map(position=>{
   const p=pillars[position];
   if(!p)return {position,available:false,branch:null,stage:null,occupants:[],roots:[],principalRelation:null,branchRelation:null,stageOfSelf:null,actualEffect:null};
   const occupants=getHiddenStems(p.branch).map(h=>({actorId:'hidden:'+position+':'+h.stem,stem:h.stem,hiddenRole:h.role,
    canonicalTenGod:tenGodForStem(day,h.stem),relativeTenGod:tenGodForStem(stem,h.stem),relation:elementRelation(element,h.element),role:category(elementRelation(element,h.element))}));
   const principal=occupants.find(h=>h.hiddenRole==='principal');
   return {position,available:true,branch:p.branch,stage:lifeStage(stem,p.branch),stageOfSelf:lifeStage(day,p.branch),
    branchRelation:elementRelation(element,branchElement(p.branch)),principalRelation:principal?.relation??null,occupants,
    roots:occupants.filter(h=>stemInfo(h.stem).element===element).map(h=>({actorId:h.actorId,stem:h.stem,hiddenRole:h.hiddenRole,match:h.stem===stem?'exact-stem':'same-element',actualRootEffect:null})),
    actualEffect:null};
  });
  const ownPalace=positionsView.find(p=>p.position===palacePosition);
  return {...row,id:JSON.stringify(['relative-kinship-palace',row.role,row.tenGod]),scope:'editorial-relative-ten-god-convention',
   actorIds,presence:actorIds.length?'observed':completeHour?'not-observed':'undetermined',
   symbolicReferenceOnly:!actorIds.length,
   palace:ownPalace,positions:positionsView,
   inOwnPalaceActorIds:found.filter(a=>a.position===palacePosition&&a.layer==='hidden').map(a=>a.id),
   atOwnPillarActorIds:found.filter(a=>a.position===palacePosition).map(a=>a.id),
   sourceBindings:sources.flatMap(s=>[...s.primary,...s.alternatives].filter(a=>a.role===row.role).map(a=>({sourceId:s.sourceId,roleId:a.id,scope:a.scope,sharedActorIds:(a.actorIds??[]).filter(id=>actorIds.includes(id)),targetStemMatch:a.targetStems?.includes(stem)??null,condition:a.condition??null}))),
   nativeContext:{canonicalUsefulStatus:canonical.useful?.status??null,canonicalUsefulElement:canonical.useful?.element??null,
    canonicalFavorableElementMatch:(canonical.favorableElements??[]).includes(element),canonicalUnfavorableElementMatch:(canonical.unfavorableElements??[]).includes(element),
    scope:'day-reference-only-not-family-use-selection'},
   actualPerson:null,actualStrength:null,selectedUse:null,actualOutcome:null};
 });
 return refs;
}
function projectRolePalaceTransit(refs,frame){
 return refs.map(ref=>{
  const element=stemInfo(ref.stem).element;
  return {referenceId:ref.id,palacePosition:ref.palacePosition,actorIds:ref.actorIds,
   arrivals:frame.arrivals.map(a=>({actorId:a.id,layer:a.transitLayer,relativeTenGod:tenGodForStem(ref.stem,a.stem),
    role:category(elementRelation(element,a.element)),relation:elementRelation(element,a.element),exactSymbolMatch:a.stem===ref.stem,actualEffect:null})),
   stages:frame.layers.map(l=>({layer:l.id,stage:lifeStage(ref.stem,l.pillar.branch),actualEffect:null})),
   palaceContacts:frame.palaceContacts.filter(p=>p.position===ref.palacePosition),
   actualImpact:null};
 });
}

// Only trusted same-request comprehensive output. No caller-authored evidence.
export function projectFamilyPerspectives(unified,{birthBasis,convention}={}){
 const completeHour=unified.chart.completeHour,pillars=unified.chart.pillars;
 const base={version:FAMILY_PERSPECTIVES_VERSION,completeHour,convention:convention??null,
  status:birthBasis==='provisional-chart'?'restricted':!convention?'convention-required':completeHour?'diagnostic':'partial',
  scope:'family-symbol-relative-body-use-and-palace-evidence',
  selectionAuthority:false,empiricallyValidated:false,actualFamily:null,actualOutcome:null,
  limitations:['one-chart-not-family-members-birth-charts','source-policies-kept-separate','no-alternative-activation','hidden-actor-access-unresolved','shared-slot-not-independent-person-or-supply','relative-role-not-rebased-classical-pattern','symbolic-in-law-extension-not-source-verified','absence-not-person-absence','no-health-death-divorce-or-event-prediction','sampled-transit-not-effective-change']};
 if(base.status==='restricted'||!convention)return {...base,actors:[],bodyViews:[],edges:[],sources:[],palaces:[],rolePalaceReferences:[],frames:[],conditionalReview:null};
 const k=unified.natal.reference.kinship;
 if(!k||k.convention!==convention)throw Error('family reference convention mismatch');
 const force=analyzeStemForceEvidence({saju:{pillars}}),r=observeRelativeForce(force);
 const actors=force.occurrences.map(({id,position,layer,stem,element,tenGod,hiddenRole,graphNodeId})=>({id,position,layer,stem,element:stemInfo(stem).element,nativeGraphElement:element,tenGod,hiddenRole,graphNodeId}));
 const byId=new Map(actors.map(a=>[a.id,a])),forceBy=new Map(force.occurrences.map(a=>[a.id,a]));
 const nativeEdges=r.edges.filter(e=>[e.from,e.to].every(id=>byId.get(id).element===byId.get(id).nativeGraphElement));
 const edges=projectFamilyOccurrenceEdges(actors,nativeEdges),edgeBy=new Map(edges.map(e=>[e.id,e]));
 const sources=k.views.map(v=>{
  const primary=familyRoles(v);
  const alternatives=v.alternatives.map(a=>({...a,selected:null}));
  const get=role=>primary.find(a=>a.role===role);
  const father=get('father'),mother=get('mother'),spouse=get('spouse');
  const spouseFamilies=(spouse?.actorIds??[]).map(id=>{
   const parents=spouseParents(byId.get(id),actors,completeHour);
   const own=[father,mother,spouse].filter(Boolean);
   return {spouseActorId:id,roles:parents,
    relations:own.flatMap(a=>parents.map(b=>pair(a,b,byId,edgeBy,pillars))),
    parentRelation:pair(parents[0],parents[1],byId,edgeBy,pillars),actualFamily:null};
  });
  const familyPairs=primary.flatMap((a,i)=>primary.slice(i+1).map(b=>pair(a,b,byId,edgeBy,pillars)));
  return {sourceId:v.sourceId,primary,alternatives,sharedActors:v.sharedActors,
   familyPairs,parentRelation:father&&mother?pair(father,mother,byId,edgeBy,pillars):null,
   spouseAndNatalFamily:spouse?[father,mother].filter(Boolean).map(a=>pair(a,spouse,byId,edgeBy,pillars)):[],
   spouseFamilies,actualFamily:null};
 });
 const rolePalaces=rolePalaceReferences(pillars,actors,sources,convention,unified.natal.packet.judgment,completeHour);
 const bodyIds=new Set(sources.flatMap(s=>[...s.primary,...s.alternatives.filter(a=>a.condition===true),...s.spouseFamilies.flatMap(f=>f.roles)].flatMap(a=>a.actorIds??[])));
 for(const ref of rolePalaces)for(const id of ref.actorIds)bodyIds.add(id);
 const bodies=actors.filter(a=>bodyIds.has(a.id));
 const palaces=positions.map(position=>({position,available:!!pillars[position],pillar:pillars[position],roles:palaceRoles[position],
  actorIds:actors.filter(a=>a.position===position).map(a=>a.id),
  contacts:pillars[position]?positions.filter(p=>p!==position&&pillars[p]).map(p=>({position:p,stemRelation:elementRelation(stemInfo(pillars[position].stem).element,stemInfo(pillars[p].stem).element),branchSignals:branchRelationsV2(pillars[position].branch,pillars[p].branch),actualImpact:null})):[],actualImpact:null}));
 const shared={...unified.temporal?.shared?.packet};for(const key of unified.natalReferences?.packet??[])shared[key]=unified.natal.packet[key];
 const frames=(unified.temporal?.frames??[]).map(f=>{const frame=frameProjection(f,shared,bodies,actors,pillars,palaceRoles);return {...frame,rolePalaceTransits:projectRolePalaceTransit(rolePalaces,frame)};});
 const conditionalReview=projectFamilyConditionalReview({actors,edges,refs:rolePalaces,bodies,pillars,frames,completeHour});
 return {...base,actors,bodyViews:bodies.map(a=>bodyView(a,actors,forceBy,r.profiles,edgeBy)),edges,
  sources,palaces,rolePalaceReferences:rolePalaces,frames,conditionalReview};
}
