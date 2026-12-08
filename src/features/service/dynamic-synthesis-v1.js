import {analyzeDynamicTiming,DYNAMIC_TIMING_VERSION} from './dynamic-timing-v1.js';
import {DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {SajuError} from '../../core/error.js';
export const DYNAMIC_SYNTHESIS_VERSION='dynamic-synthesis-v1-preview';
const key=JSON.stringify;
const positions=['year','month','day','hour'];
const unique=xs=>[...new Set(xs)];
function frame(t,i){
 const palace=t.base.frames[i],pairs=t.base.base.frames[i],joint=t.base.base.base.frames[i],native=t.base.base.base.base.frames[i];
 const byFamily=new Map(joint.contactFamilies.map(x=>[x.id,x])),byLink=new Map(native.links.map(x=>[x.id,x]));
 const byContact=new Map(native.contacts.map(x=>[x.id,x])),byPair=new Map(pairs.pairs.map(x=>[x.id,x]));
 const rows=t.frames[i].rows.map(row=>{
 let linkIds=[],contactIds=[],groupIds=[],palaceContactIds=[],pairIds=[],natalContactIds=[],contextPalaceIds=[],groupPalaceIds=[];
 if(row.family==='group'){
 const g=joint.groups.find(x=>x.id===row.identity);groupIds=[g.id];
 groupPalaceIds=unique(g.occurrences.filter(o=>positions.includes(o.id)).map(o=>o.id+'-branch'));
 }else if(row.family==='contact-family')linkIds=byFamily.get(row.identity).linkIds;
 else if(row.family==='joint-endpoints'){
 const j=joint.jointEndpointContacts.find(x=>x.id===row.identity);linkIds=unique(j.familyIds.flatMap(id=>byFamily.get(id).linkIds));
 }else if(row.family==='pillar-pair'){
 pairIds=row.evidenceIds;
 const evidence=pairIds.map(id=>byPair.get(id).signalEvidence.find(e=>e.signal===row.detail.signal));
 contactIds=unique(evidence.flatMap(e=>e.contactIds));
 linkIds=unique(evidence.flatMap(e=>e.natalLinkIds));
 }else if(row.family==='palace-contact'){
 const c=palace.contacts.find(x=>x.id===row.identity);contactIds=[c.contactId];palaceContactIds=[c.id];
 }
 natalContactIds=unique(linkIds.map(id=>byLink.get(id).natalContactId));
 contactIds=unique([...contactIds,...linkIds.map(id=>byLink.get(id).transitContactId)]);
 if(row.family!=='palace-contact')palaceContactIds=palace.contacts.filter(c=>contactIds.includes(c.contactId)).map(c=>c.id);
 contextPalaceIds=unique(palace.linkViews.filter(v=>linkIds.includes(v.id)).flatMap(v=>v.contextPalaceIds));
 const pc=palace.contacts.filter(c=>palaceContactIds.includes(c.id));
 const directPalaceIds=unique(pc.map(c=>c.palaceId));
 const directActorIds=unique(pc.flatMap(c=>c.directActorIds)),contextActorIds=unique(pc.flatMap(c=>c.contextActorIds));
 const roleRefs=palace.roleViews.flatMap(v=>{
 const direct=v.directActorContacts.filter(c=>palaceContactIds.includes(c.contactId)),hidden=v.hiddenContextContacts.filter(c=>palaceContactIds.includes(c.contactId)),positional=v.positionalContacts.filter(id=>palaceContactIds.includes(id));
 return direct.length||hidden.length||positional.length?[{sourceId:v.sourceId,roleId:v.roleId,direct,hidden,positional}]:[];
 });
 return {seriesId:row.id,family:row.family,contactIds,linkIds,groupIds,pairIds,natalContactIds,palaceContactIds,directPalaceIds,contextPalaceIds,groupPalaceIds,directActorIds,contextActorIds,roleRefs,independentEvidence:false,actualImpact:null};
 });
 return {index:i,target:t.frames[i].target,status:t.frames[i].status,rows,actualImpact:null};
}
export function analyzeDynamicSynthesis(input){
 if(!input||input.policy!==DYNAMIC_SYNTHESIS_VERSION||input.convention!==DYNAMIC_CONTACT_CONVENTION)throw new SajuError('dynamic-synthesis-input','동정 종합 정책을 확인해 주세요.');
 const base=analyzeDynamicTiming({...input,policy:DYNAMIC_TIMING_VERSION});
 return {version:DYNAMIC_SYNTHESIS_VERSION,convention:base.convention,status:base.status,completeHour:base.completeHour,base,frames:base.frames.map((_,i)=>frame(base,i)),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['shared-evidence-not-independent','group-membership-not-direct-actor-contact','context-palace-not-direct-contact','sampled-runs-not-event-time','no-role-selection-or-event-prediction']};
}
export function selectDynamicEvidence(result,query){
 const bad=()=>new SajuError('dynamic-synthesis-query','동정 근거 조회 조건을 확인해 주세요.');
 if(result?.version!==DYNAMIC_SYNTHESIS_VERSION||!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['frameIndex','seriesId','palaceId','actorId','tenGod','roleId','sourceId'].includes(k)))throw bad();
 const {frameIndex,seriesId,palaceId,actorId,tenGod,roleId,sourceId}=query;
 if(!Number.isInteger(frameIndex)||frameIndex<0||frameIndex>=result.frames.length||[seriesId,palaceId,actorId,tenGod,roleId,sourceId].some(v=>v!==undefined&&(typeof v!=='string'||!v.length)))throw bad();
 const t=result.base,p=t.base,f=result.frames[frameIndex],native=p.base.base.base.frames[frameIndex],joint=p.base.base.frames[frameIndex],pair=p.base.frames[frameIndex],palace=p.frames[frameIndex];
 const allActors=p.palace.palaces.flatMap(q=>q.occupants);
 const actorMatches=r=>unique([...r.directActorIds,...r.contextActorIds]);
 const actorsById=new Map(allActors.map(a=>[a.id,a]));
 // Actor identity and its ten-god attribute must be witnessed by the same occupant.
 const matchesActor=r=>(actorId===undefined&&tenGod===undefined)||actorMatches(r).some(id=>(actorId===undefined||id===actorId)&&(tenGod===undefined||actorsById.get(id)?.canonicalTenGod===tenGod));
 const rows=f.rows.filter(r=>(seriesId===undefined||r.seriesId===seriesId)&&(palaceId===undefined||[...r.directPalaceIds,...r.contextPalaceIds,...r.groupPalaceIds].includes(palaceId))&&matchesActor(r)&&((roleId===undefined&&sourceId===undefined)||r.roleRefs.some(v=>(roleId===undefined||v.roleId===roleId)&&(sourceId===undefined||v.sourceId===sourceId))));
 const ids=field=>new Set(rows.flatMap(r=>r[field]));
 const pick=(xs,field)=>xs.filter(x=>ids(field).has(x.id));
 const seriesIds=ids('seriesId'); // scalar field; flatMap preserves strings
 const roleKeys=new Set(rows.flatMap(r=>r.roleRefs.map(v=>key([v.sourceId,v.roleId]))));
 const palaceIds=new Set(rows.flatMap(r=>[...r.directPalaceIds,...r.contextPalaceIds,...r.groupPalaceIds]));
 const actorIds=new Set(rows.flatMap(actorMatches));
 return structuredClone({version:DYNAMIC_SYNTHESIS_VERSION,target:f.target,status:f.status,query,rows,series:t.series.filter(s=>seriesIds.has(s.id)),observations:t.frames[frameIndex].rows.filter(r=>seriesIds.has(r.id)),layers:native.layers,missingLayers:native.missingLayers,
 evidence:{contacts:pick(native.contacts,'contactIds'),links:pick(native.links,'linkIds'),groups:pick(joint.groups,'groupIds'),pairs:pick(pair.pairs,'pairIds'),natalContacts:pick(p.base.base.base.natal,'natalContactIds'),palaceContacts:pick(palace.contacts,'palaceContactIds'),palaces:p.palace.palaces.filter(q=>palaceIds.has(q.id)),actors:allActors.filter(a=>actorIds.has(a.id)),roles:p.sources.flatMap(s=>s.roles.filter(r=>roleKeys.has(key([s.id,r.id]))).map(r=>({sourceId:s.id,...r}))),sources:p.base.base.base.sources},
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:result.limitations});
}
