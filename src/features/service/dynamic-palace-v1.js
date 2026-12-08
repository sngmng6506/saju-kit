import {getSaju} from '../../core/calendar.js';
import {analyzeDynamicPillarPairs,DYNAMIC_PILLAR_PAIRS_VERSION} from './dynamic-pillar-pairs-v1.js';
import {DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {projectPalaceStarChart,PALACE_STARS_CONVENTION} from './palace-stars-v1.js';
import {analyzeKinshipSourceContrasts} from '../kinship/kinship-source-contrasts-v1.js';
import {analyzeKinship} from '../kinship/kinship-v1.js';
import {SajuError} from '../../core/error.js';

export const DYNAMIC_PALACE_VERSION='dynamic-palace-v1-preview';
const positions=['year','month','day','hour'];
const key=JSON.stringify;
const actorId=a=>a.layer==='visible'?'visible:'+a.position:'hidden:'+a.position+':'+a.stem;
function sourceView(s){
 const actors=new Map(s.actors.map(a=>[a.id,actorId(a)]));
 const project=(r,scope,i)=>({
 id:key([s.policy??s.version,scope,i]),role:r.role,scope,sourceRef:r.sourceRef??{source:s.source,clause:r.starPolicy},
 condition:r.condition??null,observed:r.observed,
 actorIds:r.actorIds===null?null:(r.actorIds??[...r.visibleIds,...r.hiddenIds]).map(id=>actors.get(id)),
 palacePositions:s.palaces.filter(p=>(p.roles??p.roleIds).includes(r.role)).map(p=>p.position),
 targetStems:r.targetStems,targetTenGods:r.targetTenGods,selected:null,actualPerson:null
 });
 return {id:s.policy??s.version,convention:s.convention,roles:[...(s.primary??s.roles).map((r,i)=>project(r,'primary',i)),...(s.alternatives??[]).map((r,i)=>project(r,'alternative',i))]};
}
function projectFrame(frame,pairFrame,natal,palaces,sources){
 const contacts=frame.contacts.flatMap(c=>c.slots.filter(k=>positions.includes(k)).map(position=>{
 const palace=palaces.find(p=>p.position===position&&p.layer===c.layer);
 const actorIds=palace.occupants.map(a=>a.id);
 // Branch contacts establish palace participation, not contact with each hidden stem.
 return {id:key([c.id,palace.id]),contactId:c.id,palaceId:palace.id,position,layer:c.layer,kind:c.type,
 directActorIds:c.layer==='stem'?actorIds:[],contextActorIds:c.layer==='branch'?actorIds:[],requiredTransitLayers:c.requiredTransitLayers,actualImpact:null};
 }));
 const linkViews=frame.links.map(l=>{
 const n=natal.find(n=>n.id===l.natalContactId);
 const direct=contacts.filter(c=>c.contactId===l.transitContactId&&l.sharedPositions.includes(c.position));
 return {id:l.id,natalContactId:n.id,directContactIds:direct.map(c=>c.id),contextPalaceIds:n.positions.filter(p=>!l.sharedPositions.includes(p)).map(p=>p+'-'+n.layer),actualImpact:null};
 });
 const pairViews=pairFrame.pairs.map(q=>({
 id:q.id,contactIds:contacts.filter(c=>q.contactIds.includes(c.contactId)).map(c=>c.id),natalLinkIds:q.natalLinkIds,actualImpact:null
 }));
 const roleViews=sources.flatMap(s=>s.roles.map(r=>{
 const ids=r.actorIds??[];
 return {sourceId:s.id,roleId:r.id,
 directActorContacts:contacts.filter(c=>c.directActorIds.some(id=>ids.includes(id))).map(c=>({contactId:c.id,actorIds:c.directActorIds.filter(id=>ids.includes(id))})),
 hiddenContextContacts:contacts.filter(c=>c.contextActorIds.some(id=>ids.includes(id))).map(c=>({contactId:c.id,actorIds:c.contextActorIds.filter(id=>ids.includes(id))})),
 positionalContacts:contacts.filter(c=>r.palacePositions.includes(c.position)).map(c=>c.id),selected:null,actualImpact:null};
 }));
 return {target:frame.target,status:frame.status,contacts,linkViews,pairViews,roleViews,actualImpact:null};
}
export function analyzeDynamicPalace(input){
 if(!input||input.policy!==DYNAMIC_PALACE_VERSION||input.convention!==DYNAMIC_CONTACT_CONVENTION||input.palaceConvention!==PALACE_STARS_CONVENTION||input.kinshipConvention!==undefined&&!['classical-male-chart','classical-female-chart'].includes(input.kinshipConvention))throw new SajuError('dynamic-palace-input','동정 궁성 정책과 육친 관례를 확인해 주세요.');
 const base=analyzeDynamicPillarPairs({...input,policy:DYNAMIC_PILLAR_PAIRS_VERSION}),chart=getSaju(input.birth);
 const palace=projectPalaceStarChart(chart,input.birthBasis);
 const sources=[];
 if(base.status!=='restricted'&&input.kinshipConvention){
 if(input.kinshipConvention==='classical-male-chart')sources.push(sourceView(analyzeKinship({saju:chart,birthBasis:input.birthBasis,convention:input.kinshipConvention,policy:'ziping-kinship-relative-v1'})));
 sources.push(sourceView(analyzeKinshipSourceContrasts({saju:chart,birthBasis:input.birthBasis,convention:input.kinshipConvention})));
 }
 const contacts=base.base.base;
 return {version:DYNAMIC_PALACE_VERSION,convention:base.convention,palaceConvention:input.palaceConvention,kinshipConvention:input.kinshipConvention??null,kinshipStatus:base.status==='restricted'?'restricted':sources.length?'source-context':'convention-required',status:base.status,completeHour:base.completeHour,base,palace,sources,
 frames:contacts.frames.map((f,i)=>projectFrame(f,base.frames[i],contacts.natal,palace.palaces,sources)),
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['position-not-person','palace-symbol-not-observed-ten-god','hidden-occupant-context-not-direct-contact','other-natal-endpoint-context-not-new-contact','source-alternatives-not-selected','kinship-convention-not-inferred-from-gender','no-family-event-or-relationship-quality']};
}
