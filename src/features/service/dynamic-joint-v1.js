import {getSaju} from '../../core/calendar.js';
import {analyzeBranchGroupsV2} from '../../core/extended-relations.js';
import {minimalLayerSets} from '../reference/reference-transit-joint-v1.js';
import {analyzeDynamicContacts,DYNAMIC_CONTACT_VERSION,DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {SajuError} from '../../core/error.js';

export const DYNAMIC_JOINT_VERSION='dynamic-joint-v1-preview';
const positions=['year','month','day','hour'];
const key=JSON.stringify;
const subset=(a,b)=>a.every(x=>b.includes(x));
function dependency(sets){
 const minimal=minimalLayerSets(sets);
 return {minimalLayerSets:minimal,necessaryLayers:minimal.length?minimal[0].filter(l=>minimal.every(s=>s.includes(l))):[],natalAvailable:minimal.some(s=>!s.length),jointOnly:minimal.length>0&&minimal.every(s=>s.length>1),actualEffect:null};
}
function frame(base,p){
 const availableLayers=base.layers.filter(l=>l.pillar).map(l=>l.id);
 const missingLayers=base.missingLayers;
 const out={target:base.target,status:base.status,availableLayers,missingLayers,dependencyScope:'available-selected-layers-and-known-natal',groups:[],contactFamilies:[],jointEndpointContacts:[],scenarios:[],actualImpact:null};
 if(base.status==='unavailable')return out;
 const natal=positions.filter(k=>p[k]).map(id=>({id,branch:p[id].branch}));
 const slots=[...natal,...base.layers.filter(l=>l.pillar).map(l=>({id:l.id,branch:l.pillar.branch}))];
 // Recompute from selected slots: a group that also has an excluded
 // duplicate member must not disappear merely because that layer was excluded.
 const groups=analyzeBranchGroupsV2(slots.map(s=>s.branch)).map(g=>{
 const occurrences=slots.filter(s=>g.members.includes(s.branch));
 const witnesses=g.members.reduce((ws,member)=>ws.flatMap(w=>occurrences.filter(s=>s.branch===member).map(s=>[...w,s.id])),[[]]);
 const d=dependency(witnesses.map(w=>w.filter(id=>availableLayers.includes(id))));
 return {id:key([g.type,g.members]),type:g.type,members:g.members,occurrences,witnesses,...d,newMembership:!d.natalAvailable};
 });
 // Alternative observations of the same link kind at exactly the same
 // natal endpoints. Different incoming contact types are not merged.
 const families=new Map();
 const byContact=new Map(base.contacts.map(c=>[c.id,c]));
 for(const l of base.links){
 const c=byContact.get(l.transitContactId);
 const id=key([l.natalContactId,l.kind,c.type,l.sharedPositions]);
 if(!families.has(id))families.set(id,[]);
 families.get(id).push(l);
 }
 const contactFamilies=[...families].map(([id,ls])=>({id,natalContactId:ls[0].natalContactId,kind:ls[0].kind,transitType:byContact.get(ls[0].transitContactId).type,sharedPositions:ls[0].sharedPositions,linkIds:ls.map(l=>l.id),...dependency(ls.map(l=>l.requiredTransitLayers))}));
 // Two distinct endpoints of one natal relation contacted simultaneously.
 // Preserve exact contact kinds and witness alternatives; no inference
 // that the two contacts are equally effective or cause an event.
 const joint=new Map();
 for(let i=0;i<contactFamilies.length;i++)for(let j=i+1;j<contactFamilies.length;j++){
 const a=contactFamilies[i],b=contactFamilies[j];
 if(a.natalContactId!==b.natalContactId||a.sharedPositions.some(p=>b.sharedPositions.includes(p)))continue;
 const witnessLayerSets=minimalLayerSets(a.minimalLayerSets.flatMap(x=>b.minimalLayerSets.map(y=>[...x,...y])));
 const id=key([a.id,b.id]);
 joint.set(id,{id,natalContactId:a.natalContactId,familyIds:[a.id,b.id],...dependency(witnessLayerSets)});
 }
 const jointEndpointContacts=[...joint.values()];
 const scenarios=Array.from({length:2**availableLayers.length},(_,mask)=>{
 const activeLayers=availableLayers.filter((_,i)=>mask&(1<<i));
 const enabled=rows=>rows.filter(g=>g.minimalLayerSets.some(s=>subset(s,activeLayers))).map(g=>g.id);
 return {activeLayers,groupIds:enabled(groups),contactFamilyIds:enabled(contactFamilies),jointEndpointContactIds:enabled(jointEndpointContacts)};
 });
 return {...out,groups,contactFamilies,jointEndpointContacts,scenarios};
}
export function analyzeDynamicJoint(input){
 if(!input||input.policy!==DYNAMIC_JOINT_VERSION||input.convention!==DYNAMIC_CONTACT_CONVENTION)throw new SajuError('dynamic-joint-input','동정 복합 운 정책을 확인해 주세요.');
 const base=analyzeDynamicContacts({...input,policy:DYNAMIC_CONTACT_VERSION});
 const p=getSaju(input.birth).pillars;
 return {version:DYNAMIC_JOINT_VERSION,convention:base.convention,status:base.status,completeHour:base.completeHour,transitLayers:base.transitLayers,base,frames:base.frames.map(f=>frame(f,p)),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['available-selected-layer-subsets-only','unknown-natal-hour-may-change-minimality','missing-layers-may-change-minimality','structural-sufficiency-not-effective-force','alternative-contacts-not-equivalent-effects','two-endpoint-co-observation-not-causal-intervention','no-activation-or-event-prediction']};
}
