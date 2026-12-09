import {getSaju} from '../../core/calendar.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {analyzeStemForceEvidence} from '../../core/stem-force.js';
import {observeRelativeForce} from '../../core/relative-force.js';
import {analyzeDynamicContacts,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {SajuError} from '../../core/error.js';

export const TRANSIT_ACTION_CONDITIONS_VERSION='transit-action-conditions-v1-preview';
const key=JSON.stringify;
const unique=xs=>[...new Set(xs)];
const subset=(a,b)=>a.every(x=>b.includes(x));
const known=(yes,complete)=>yes?true:complete?false:null;
const positions=['year','month','day','hour'];
const disruptions=new Set(['branch.clash','branch.harm','branch.break','branch.punishmentCandidate','branch.mutualPunishment','branch.selfPunishment']);
export function analyzeTransitActionConditions(input){
 if(!input||input.policy!==TRANSIT_ACTION_CONDITIONS_VERSION||!input.birth||input.target!==undefined)throw new SajuError('transit-action-conditions-input','행운 작용 조건 정책과 시점을 확인해 주세요.');
 const dynamic=analyzeDynamicContacts({...input,policy:DYNAMIC_CONTACT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION});
 const chart=getSaju(input.birth);
 const restricted=dynamic.status==='restricted';
 const native=restricted?null:analyzeStemForceEvidence({saju:chart});
 const relative=native?observeRelativeForce(native):null;
 const natalActors=native?.occurrences.filter(a=>a.layer==='visible').map(a=>({id:a.id,slot:a.position,stem:a.stem,element:a.element,scope:'natal',requiredTransitLayers:[]}))??[];
 const frames=dynamic.frames.map((f,index)=>{
 const out={index,target:f.target,status:f.status,actors:[],contacts:[],scenarios:[],rootReviews:[],edges:[],actualImpact:null};
 if(restricted||f.status==='unavailable')return out;
 const layers=f.layers.filter(l=>l.pillar),available=layers.map(l=>l.id);
 const complete=dynamic.completeHour&&!f.missingLayers.length;
 const slots=[...positions.filter(p=>chart.pillars[p]).map(id=>({id,pillar:chart.pillars[id],requiredTransitLayers:[]})),...layers.map(l=>({id:l.id,pillar:l.pillar,requiredTransitLayers:[l.id]}))];
 const actors=[...natalActors,...layers.map(l=>({id:'transit:'+l.id+':visible',slot:l.id,stem:l.pillar.stem,element:stemInfo(l.pillar.stem).element,scope:'transit',requiredTransitLayers:[l.id]}))];
 const contacts=[...dynamic.natal.map(c=>({id:c.id,type:c.type,layer:c.layer,slots:c.positions,requiredTransitLayers:[]})),...f.contacts.map(c=>({id:c.id,type:c.type,layer:c.layer,slots:c.slots,requiredTransitLayers:c.requiredTransitLayers}))].filter(c=>c.type==='stem.combine'||disruptions.has(c.type)||c.type.includes('Harmony'));
 const clashes=contacts.filter(c=>c.type==='branch.clash');
 const allRoots=new Map(actors.map(a=>[a.id,slots.flatMap(s=>getHiddenStems(s.pillar.branch).filter(h=>h.element===a.element).map(h=>({
 id:key([a.id,s.id,h.stem]),slot:s.id,branch:s.pillar.branch,stem:h.stem,role:h.role,match:h.stem===a.stem?'exact-stem':'same-element',scope:s.requiredTransitLayers.length?'transit-branch':'natal-branch',
 requiredTransitLayers:unique([...a.requiredTransitLayers,...s.requiredTransitLayers]).sort(),
 clashRefs:clashes.filter(c=>c.slots.includes(s.id)).map(c=>c.id),
 otherContactRefs:contacts.filter(c=>c.layer==='branch'&&c.type!=='branch.clash'&&c.slots.includes(s.id)).map(c=>c.id),actualRootEffect:null
 })))]));
 const contactIndex=new Map(contacts.map(c=>[c.id,c]));
 // Exhaust all observed layer subsets. Root evidence need not be monotone:
 // a layer can contribute a matching stem or expose an existing root to clash.
 const scenarios=Array.from({length:2**available.length},(_,mask)=>{
 const activeLayers=available.filter((_,i)=>mask&(1<<i));
 const activeContact=id=>subset(contactIndex.get(id).requiredTransitLayers,activeLayers);
 const rows=actors.filter(a=>subset(a.requiredTransitLayers,activeLayers)).map(a=>{
 const roots=allRoots.get(a.id).filter(r=>subset(r.requiredTransitLayers,activeLayers));
 const substantial=roots.filter(r=>r.role!=='residual');
 const unclashed=substantial.filter(r=>!r.clashRefs.some(activeContact));
 return {actorId:a.id,rootIds:roots.map(r=>r.id),substantialRootIds:substantial.map(r=>r.id),unclashedSubstantialRootIds:unclashed.map(r=>r.id),clashExposedSubstantialRootIds:substantial.filter(r=>r.clashRefs.some(activeContact)).map(r=>r.id),unclashedRootObserved:known(unclashed.length,complete),actualForce:null};
 });
 return {activeLayers,rows};
 });
 const full=scenarios.at(-1),current=new Map(full.rows.map(r=>[r.actorId,r]));
 const rootReviews=actors.map(a=>{
 const rows=scenarios.flatMap(s=>{const row=s.rows.find(r=>r.actorId===a.id);return row?[{activeLayers:s.activeLayers,row}]:[];});
 const r=current.get(a.id),baseline=scenarios[0].rows.find(x=>x.actorId===a.id)??null;
 const observedSets=rows.filter(x=>x.row.unclashedRootObserved===true).map(x=>x.activeLayers);
 const losses=rows.filter(x=>x.row.unclashedRootObserved===false).map(x=>x.activeLayers);
 return {actorId:a.id,roots:allRoots.get(a.id),baseline,current:r,minimalObservedLayerSets:minimalLayerSets(observedSets),minimalUnobservedLayerSets:minimalLayerSets(losses),allAvailableSubsetsObserved:rows.every(x=>x.row.unclashedRootObserved===true)?true:losses.length?false:null,actualForce:null};
 });
 const edges=[];
 for(const a of actors)for(const b of actors){
 if(a.id===b.id||a.scope==='natal'&&b.scope==='natal')continue;
 const relation=elementRelation(a.element,b.element);
 if(relation.direction!=='left-to-right')continue;
 const requiredTransitLayers=unique([...a.requiredTransitLayers,...b.requiredTransitLayers]).sort();
 const sourceRoot=current.get(a.id),targetRoot=current.get(b.id);
 const combinationContactIds=contacts.filter(c=>c.type==='stem.combine'&&c.slots.some(s=>s===a.slot||s===b.slot)).map(c=>c.id);
 const sourcePressureIds=actors.filter(x=>x.id!==a.id&&x.id!==b.id&&elementRelation(x.element,a.element).type==='control'&&elementRelation(x.element,a.element).direction==='left-to-right').map(x=>x.id);
 const reviewConditions=[{id:'complete-chart-and-layers',state:complete?'observed':'unresolved'},{id:'source-unclashed-substantial-root',state:sourceRoot.unclashedRootObserved===true?'observed':'unresolved'},{id:'target-unclashed-substantial-root',state:targetRoot.unclashedRootObserved===true?'observed':'unresolved'},{id:'participant-combination',state:combinationContactIds.length?'contact-observed':complete?'not-observed':'unresolved'},{id:'source-pressure',state:sourcePressureIds.length?'contact-observed':complete?'not-observed':'unresolved'},{id:'transit-locality-and-effective-capacity',state:'unresolved'}];
 edges.push({id:key([a.id,b.id,relation.type]),fromActorId:a.id,toActorId:b.id,kind:relation.type,requiredTransitLayers,sourceRootObserved:sourceRoot.unclashedRootObserved,targetRootObserved:targetRoot.unclashedRootObserved,combinationContactIds,sourcePressureIds,reviewConditions,actualEffect:null});
 }
 return {...out,actors,contacts,scenarios,rootReviews,edges};
 });
 return {version:TRANSIT_ACTION_CONDITIONS_VERSION,status:dynamic.status,completeHour:dynamic.completeHour,transitLayers:dynamic.transitLayers,natal:{force:native,relative},dynamic,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['visible-actors-only','hidden-stems-are-root-context-not-free-actors','same-element-not-exact-stem','unclashed-root-is-not-effective-root','clash-contact-not-root-removal','other-branch-contacts-retained-not-resolved','selected-layer-subsets-not-counterfactual-luck','transit-locality-unresolved','no-numerical-force-or-fortune-prediction']};
}
