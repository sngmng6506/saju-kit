import {getSaju} from '../../core/calendar.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {stemCombination,branchPairRelations} from '../../core/relations.js';
import {tenGodForStem} from '../../core/natal.js';
import {analyzeDynamicJoint,DYNAMIC_JOINT_VERSION} from './dynamic-joint-v1.js';
import {DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {SajuError} from '../../core/error.js';

export const DYNAMIC_PILLAR_PAIRS_VERSION='dynamic-pillar-pairs-v1-preview';
const positions=['year','month','day','hour'];
const key=JSON.stringify;
const signalContactTypes={
 'full-repeat':['stem.repeat','branch.repeat'],
 'stem-repeat-only':['stem.repeat'],
 'branch-repeat-only':['branch.repeat'],
 'stem-control-branch-clash':['stem.control','branch.clash'],
 'stem-combine-branch-clash':['stem.combine','branch.clash'],
 'stem-combine-branch-combine':['stem.combine','branch.sixHarmony'],
 'same-stem-branch-clash':['stem.repeat','branch.clash']
};
// Neutral, occurrence-specific pair screen. No universal fan-yin definition.
export function observeDynamicPillarPair(a,b){
 const stemRelation=elementRelation(stemInfo(a.stem).element,stemInfo(b.stem).element);
 const stemCombine=stemCombination(a.stem,b.stem)!==null;
 const branchSignals=branchPairRelations(a.branch,b.branch);
 const clash=branchSignals.some(s=>s.type==='branch.clash'),six=branchSignals.some(s=>s.type==='branch.sixHarmony');
 const sameStem=a.stem===b.stem,sameBranch=a.branch===b.branch;
 const signals=[
 ...(sameStem&&sameBranch?['full-repeat']:[]),
 ...(sameStem&&!sameBranch?['stem-repeat-only']:[]),
 ...(!sameStem&&sameBranch?['branch-repeat-only']:[]),
 ...(clash&&stemRelation.type==='control'?['stem-control-branch-clash']:[]),
 ...(clash&&stemCombine?['stem-combine-branch-clash']:[]),
 ...(six&&stemCombine?['stem-combine-branch-combine']:[]),
 ...(clash&&sameStem?['same-stem-branch-clash']:[]),
 ];
 return {signals,stemRelation,stemCombine,branchClash:clash,branchSixHarmony:six,sameStem,sameBranch,actualEffect:null};
}
function pair(a,b,dayStem,base){
 const evidence=observeDynamicPillarPair(a.pillar,b.pillar);
 if(!evidence.signals.length)return null;
 const requiredTransitLayers=[a,b].filter(x=>x.scope==='transit').map(x=>x.id);
 const contacts=base?base.contacts.filter(c=>c.slots.length===2&&[a.id,b.id].every(id=>c.slots.includes(id))):[];
 const contactIds=contacts.map(c=>c.id);
 const signalEvidence=evidence.signals.map(signal=>{
 const ids=contacts.filter(c=>signalContactTypes[signal].includes(c.type)).map(c=>c.id);
 return {signal,contactIds:ids,natalLinkIds:base?base.links.filter(l=>ids.includes(l.transitContactId)).map(l=>l.id):[]};
 });
 return {id:key([a.id,b.id]),scope:a.scope===b.scope?a.scope==='natal'?'natal-natal':'transit-transit':'natal-transit',left:a,right:b,
 ...evidence,tenGods:[tenGodForStem(dayStem,a.pillar.stem),tenGodForStem(dayStem,b.pillar.stem)],
 requiredTransitLayers,contactIds,signalEvidence,natalLinkIds:base?base.links.filter(l=>contactIds.includes(l.transitContactId)).map(l=>l.id):[],actualEffect:null};
}
function pairs(slots,dayStem,base,transitOnly){
 return slots.flatMap((a,i)=>slots.slice(i+1).flatMap(b=>{
 if(transitOnly&&a.scope==='natal'&&b.scope==='natal')return [];
 const r=pair(a,b,dayStem,base);return r?[r]:[];
 }));
}
export function analyzeDynamicPillarPairs(input){
 if(!input||input.policy!==DYNAMIC_PILLAR_PAIRS_VERSION||input.convention!==DYNAMIC_CONTACT_CONVENTION)throw new SajuError('dynamic-pillar-pairs-input','간지 복합 관계 정책을 확인해 주세요.');
 const base=analyzeDynamicJoint({...input,policy:DYNAMIC_JOINT_VERSION});
 const p=getSaju(input.birth).pillars;
 const natal=base.status==='restricted'?[]:positions.filter(id=>p[id]).map(id=>({id,scope:'natal',pillar:p[id]}));
 const natalPairs=pairs(natal,p.day.stem,null,false);
 const frames=base.base.frames.map(f=>{
 const slots=[...natal,...f.layers.filter(l=>l.pillar).map(l=>({id:l.id,scope:'transit',pillar:l.pillar}))];
 return {target:f.target,status:f.status,pairs:f.status==='unavailable'?[]:pairs(slots,p.day.stem,f,true),actualImpact:null};
 });
 return {version:DYNAMIC_PILLAR_PAIRS_VERSION,convention:base.convention,status:base.status,completeHour:base.completeHour,base,natalPairs,frames,
 terminology:{fullRepeat:'복음의 동일 간지 관측',stemControlBranchClash:'천극지충 관측',fanYin:'not-adjudicated',partialRepetition:'not-full-repeat'},
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['structural-pair-labels-only','no-universal-fanyin-rule','partial-repeat-not-full-fuyin','control-direction-preserved','transit-pair-not-extra-natal-pillar','no-event-prediction']};
}
