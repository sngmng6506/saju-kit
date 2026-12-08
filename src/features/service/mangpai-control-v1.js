import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars} from '../../core/natal.js';
import {branchElement,elementRelation} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {SajuError} from '../../core/error.js';
import {analyzeMangpaiGrounding,projectMangpaiGrounding,MANGPAI_GROUNDING_VERSION,getMangpaiGroundingPolicy} from './mangpai-grounding-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';
export const MANGPAI_CONTROL_VERSION='mangpai-control-v1-preview';
const course='https://www.scribd.com/document/808919006/';
const harbin='https://fengshui-168.net/forum.php?extra=page%3D1&mod=viewthread&ordertype=1&tid=14221';
const advanced='https://www.renrendoc.com/paper/164887366.html';
const partySource='https://www.scribd.com/document/948780057/';
const bad=()=>new SajuError('mangpai-control-input','맹파 제법 분석 정책과 빈주 배속을 확인해 주세요.');
const order=['year','month','day','hour'],key=JSON.stringify;
const wet=['진','축'],dry=['술','미'];
// Explicitly reported self-combination examples, not every visible/hidden stem pair.
const self={
 신사:['병','branch-to-stem'],계사:['무','branch-to-stem'],정해:['임','branch-to-stem'],기해:['갑','branch-to-stem'],
 무자:['계','stem-to-branch'],갑오:['기','stem-to-branch'],임오:['정','stem-to-branch'],
 임술:['정','stem-to-branch','미'],병술:['신','stem-to-branch','미']
};
const kinds={'branch.sixHarmony':'combine','branch.clash':'clash','branch.harm':'pierce','branch.punishmentCandidate':'punishment','branch.mutualPunishment':'punishment','branch.selfPunishment':'punishment'};
const camps=[
 ['wood-fire',['wood','fire'],[]],['fire-dry-earth',['fire'],dry],['metal-wet-earth',['metal'],wet],['water-wet-earth',['water'],wet],['metal-water',['metal','water'],[]],['water-wood',['water','wood'],[]]
];
export function getMangpaiControlPolicy(){return structuredClone({version:MANGPAI_CONTROL_VERSION,sourceRefs:{course,harbin,advanced,partySource},selfCombinationExamples:self,campDefinitions:camps,sourceEditionVerified:false});}
function options(input){
 if(!input||input.policy!==MANGPAI_CONTROL_VERSION||input.convention!==MANGPAI_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
 return {policy:MANGPAI_GROUNDING_VERSION,convention:input.convention,partition:input.partition};
}
export function analyzeMangpaiControl(input){
 const g=analyzeMangpaiGrounding({...options(input),birth:input.birth,birthBasis:input.birthBasis});
 return build(g,getSaju(input.birth));
}
export function projectMangpaiControl(result,input){
 return build(projectMangpaiGrounding(result,options(input)),{pillars:result.modules.unified.chart.pillars});
}
// Directional *branch-element* hypotheses only; no redefinition of native edges.
export function inspectMangpaiEarth(sourceBranch,targetBranch){
 const e=branchElement(targetBranch),w=wet.includes(sourceBranch),d=dry.includes(sourceBranch);
 if(w&&e==='metal')return 'wet-earth-generates-metal';
 if(d&&e==='metal')return 'dry-earth-restrains-metal';
 if(w&&e==='water')return 'wet-earth-water-control-limited';
 if(w&&e==='fire')return 'wet-earth-obscures-fire';
 return null;
}
function build(g,chart){
 const base={version:MANGPAI_CONTROL_VERSION,convention:g.convention,partition:g.partition,status:g.status,completeHour:g.completeHour,grounding:g,policy:getMangpaiControlPolicy(),
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:[...g.limitations,'school-earth-rules-conditional-not-native-overrides','branch-contact-not-effective-control','reported-self-combination-direction-not-universal','camp-membership-not-dominance','alignment-clues-not-configuration-verdict','no-unobserved-stem-materialization']};
 if(g.status==='restricted')return {...base,earthRelations:[],branchControls:[],selfCombinations:[],originalStemInventory:[],camps:[],alignment:null};
 const p=validateNatalPillars(chart),known=order.filter(k=>p[k]),f=g.work.foundation;
 const domain=k=>f.domains.find(d=>d.position===k).domain;
 const contacts=f.contacts;
 const earthRelations=known.flatMap(from=>known.filter(to=>to!==from).flatMap(to=>{
  const rule=inspectMangpaiEarth(p[from].branch,p[to].branch);
  if(!rule)return [];
  return [{id:key([from,to,rule]),fromPosition:from,toPosition:to,rule,source:course,nativeRelation:elementRelation(branchElement(p[from].branch),branchElement(p[to].branch)),local:Math.abs(order.indexOf(from)-order.indexOf(to))===1,actualEffect:null}];
 }));
 const branchControls=contacts.filter(c=>c.participants[0].layer==='branch'&&Object.hasOwn(kinds,c.kind)).map(c=>{
  const ps=c.participants.map(a=>a.position);
  const [a,b]=ps;
  const nativeRelation=elementRelation(branchElement(p[a].branch),branchElement(p[b].branch));
  const directions=ps.flatMap(from=>ps.filter(to=>to!==from).map(to=>{
   const school=earthRelations.filter(e=>e.fromPosition===from&&e.toPosition===to);
   const canonical=elementRelation(branchElement(p[from].branch),branchElement(p[to].branch));
   return {fromPosition:from,toPosition:to,fromDomain:domain(from),toDomain:domain(to),canonicalControl:canonical.type==='control'&&canonical.direction==='left-to-right',schoolRelationIds:school.map(e=>e.id),actualDirection:null};
  }));
  return {contactId:c.id,kind:kinds[c.kind],positions:ps,nativeRelation,directions,local:c.native.contiguous,crossDomain:c.crossDomain,actualControl:null};
 });
 const selfCombinations=known.flatMap(position=>{
  const q=p[position],rule=self[q.stem+q.branch];if(!rule)return [];
  const [hiddenStem,reportedDirection,requiredBranch]=rule;
  const hidden=getHiddenStems(q.branch).find(h=>h.stem===hiddenStem);
  const prerequisitePositions=requiredBranch?known.filter(k=>k!==position&&p[k].branch===requiredBranch):[];
  return [{id:'self:'+position,position,visibleActorId:'visible:'+position,hiddenActorId:hidden?'hidden:'+position+':'+hiddenStem:null,hiddenStem,reportedDirection,source:harbin,
   requiredBranch:requiredBranch??null,prerequisitePositions,prerequisiteState:!requiredBranch||prerequisitePositions.length?'observed':g.completeHour?'not-observed':'undetermined',
   actualCombination:null,actualControl:null}];
 });
 const lu=getMangpaiGroundingPolicy().lu;
 const originalStemInventory=known.map(position=>{
  const branch=p[position].branch,stems=Object.keys(lu).filter(s=>lu[s]===branch);
  return {position,branch,stems,visibleActorIds:f.actors.filter(a=>a.layer==='visible'&&stems.includes(a.stem)).map(a=>a.id),scope:stems.length?'full-lu-inverse':'not-assigned',actualRepresentation:null};
 });
 const campRows=camps.map(([id,elements,branches])=>{
  const members=known.flatMap(position=>[
   ...(elements.includes(branchElement(p[position].branch))||branches.includes(p[position].branch)?[{position,layer:'branch'}]:[]),
   ...(f.actors.some(a=>a.id==='visible:'+position&&elements.includes(a.element))?[{position,layer:'stem'}]:[])
  ]);
  const contactIds=contacts.filter(c=>c.participants.every(a=>members.some(m=>m.position===a.position&&m.layer===a.layer))).map(c=>c.id);
  return {id,members,contactIds,source:partySource,actualDominance:null};
 });
 // Exact shared target, not all clashes against an unrelated branch.
 // Day stem combination + partner's full Lu + day branch disruptive contact.
 const intentions=contacts.filter(c=>c.kind==='stem.combine'&&c.participants.some(a=>a.position==='day')).flatMap(c=>{
  const partner=c.participants.find(a=>a.position!=='day');
  return partner?[{contactId:c.id,partnerActorId:partner.actorId,partnerLuLinkIds:g.luLinks.filter(l=>l.actorId===partner.actorId&&l.kind==='full-lu').map(l=>l.id)}]:[];
 });
 const conflicts=intentions.flatMap(i=>g.luLinks.filter(l=>i.partnerLuLinkIds.includes(l.id)&&l.branchPosition!=='day').flatMap(l=>branchControls.filter(c=>['clash','pierce','punishment'].includes(c.kind)&&c.positions.includes('day')&&c.positions.includes(l.branchPosition)).map(c=>({intentContactId:i.contactId,partnerActorId:i.partnerActorId,luLinkId:l.id,opposedContactId:c.contactId,scope:'day-stem-combination-versus-day-branch-contact',actualConflict:null}))));
 const alignment={intentions,conflicts,source:advanced,scope:'editorial-shared-target-clues',actualConfiguration:null};
 return structuredClone({...base,earthRelations,branchControls,selfCombinations,originalStemInventory,camps:campRows,alignment});
}
