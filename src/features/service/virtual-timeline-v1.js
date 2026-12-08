import {getSaju,instantKey} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {analyzeVirtualClash,VIRTUAL_CLASH_VERSION} from './virtual-clash-v1.js';
import {VIRTUAL_BRANCHES_CONVENTION} from './virtual-branches-v1.js';
import {SajuError} from '../../core/error.js';
export const VIRTUAL_TIMELINE_VERSION='virtual-timeline-v1-preview';
const layers=['daeun','seun','wolun','ilun'],positions=['year','month','day','hour'];
const key=JSON.stringify;
const bad=()=>new SajuError('virtual-timeline-input','허자 시간축 정책과 분석 시점을 확인해 주세요.');
export function collectVirtualTimelineCandidates(natal,p){
 const concealed=natal.base,groups=concealed.base,branches=groups.base;
 const rows=[
 ...branches.candidates.map(c=>({id:'midpoint:'+c.id,kind:c.kind,branch:c.branch,anchors:c.positions,screen:'observed',binding:[],retention:[]})),
 ...groups.groups.filter(c=>c.missingBranch).flatMap(c=>c.witnesses.map(w=>({id:key(['group',c.id,w]),kind:c.kind,branch:c.missingBranch,anchors:w,screen:'observed',binding:[],retention:[]}))),
 ...concealed.invitations.flatMap(c=>c.virtualBranches.map(branch=>({id:'invitation:'+c.id+':'+branch,kind:'remote-invitation',branch,anchors:c.anchorPositions,screen:c.status,binding:['축'],retention:[]}))),
 ...natal.candidates.map(c=>({id:'clash:'+c.id,kind:c.rule.kind,branch:c.rule.targetBranch,anchors:c.repeatPositions,screen:c.repetitionScreen,binding:c.rule.bindingBranches,retention:c.rule.retentionBranches}))
 ];
 return rows.map(c=>{const filledPositions=positions.filter(k=>p[k]?.branch===c.branch);return {...c,filledPositions,natalPresence:filledPositions.length?'filled':natal.completeHour?'absent':'unknown-hour',virtualCandidate:!['birth-cardinal-half','cardinal-storage-half','seasonal-partial'].includes(c.kind),actualFormation:null};});
}
function frame(t,rows,p,selected){
 const observed=selected.map(id=>{
 const q=id==='daeun'?t.daeun.band:t.calendar[id].pillar;
 return {id,pillar:t.status==='unavailable'||!q?null:{stem:q.stem,branch:q.branch,text:q.stem+q.branch},status:t.status==='unavailable'?'unavailable':id==='daeun'?t.daeun.status:'observed'};
 });
 const missingLayers=observed.filter(l=>!l.pillar).map(l=>l.id);
 const contacts=rows.flatMap(c=>observed.map(l=>{
 const b=l.pillar?.branch;
 const targetRelations=b?branchRelationsV2(c.branch,b).map(r=>r.type):null;
 const anchorRelations=b?c.anchors.flatMap(position=>branchRelationsV2(p[position].branch,b).map(r=>({position,type:r.type}))):[];
 const match=b?c.branch===b:null;
 return {id:key([c.id,l.id]),candidateId:c.id,layer:l.id,matchingBranch:match,
 kind:match===null?'unavailable':match===false?'no-fill':!c.virtualCandidate?'group-completion':c.natalPresence==='filled'?'repeated-existing':c.natalPresence==='unknown-hour'?'arrival-natal-unknown':'virtual-target-arrival',
 targetRelations,anchorRelations,bindingContact:b?c.binding.includes(b):null,retentionContact:b?c.retention.includes(b):null,actualImpact:null};
 }));
 return {target:t.calendar.target,status:t.status==='unavailable'?'unavailable':missingLayers.length||!t.completeHour?'partial':'diagnostic',layers:observed,missingLayers,contacts,actualImpact:null};
}
function transition(a,b){
 const changes=a.layers.map(x=>({layer:x.id,before:x.pillar?.text??null,after:b.layers.find(y=>y.id===x.id).pillar?.text??null})).filter(x=>x.before!==x.after);
 const previous=new Map(a.contacts.map(c=>[c.id,c]));
 const contactChanges=b.contacts.flatMap(c=>{const old=previous.get(c.id);return key(old)===key(c)?[]:[{id:c.id,candidateId:c.candidateId,layer:c.layer,before:old.kind,after:c.kind,actualImpact:null}];});
 return {from:a.target,to:b.target,layerChanges:changes,contactChanges,actualImpact:null};
}
export function analyzeVirtualTimeline(input){
 if(!input||input.policy!==VIRTUAL_TIMELINE_VERSION||input.convention!==VIRTUAL_BRANCHES_CONVENTION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||!Array.isArray(input.targets)||!input.targets.length||input.targets.length>120||input.target!==undefined||input.gender!=null&&!['남','여'].includes(input.gender))throw bad();
 const selected=input.transitLayers??['daeun','seun'];
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(l=>!layers.includes(l)))throw bad();
 const targets=input.targets.map(t=>getTemporalPillars(t).target);
 const stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
 if(targets.some((t,i)=>i&&stamp(t)<=stamp(targets[i-1])))throw bad();
 const chart=getSaju(input.birth),p=chart.pillars;
 const natal=analyzeVirtualClash({birth:input.birth,birthBasis:input.birthBasis,policy:VIRTUAL_CLASH_VERSION,convention:input.convention});
 const birth={...chart.solar,hh:input.birth.hh??null,mm:input.birth.mm??null,calendar:'solar',timezone:input.birth.timezone??'Asia/Seoul'};
 const rows=natal.status==='restricted'?[]:collectVirtualTimelineCandidates(natal,p);
 const frames=targets.map(target=>frame(evaluateTemporalContext({chart,birth,birthBasis:input.birthBasis,target,gender:input.gender,policy:TEMPORAL_CONTEXT_VERSION}),rows,p,selected));
 return {version:VIRTUAL_TIMELINE_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,status:natal.status==='restricted'?'restricted':frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic',completeHour:natal.completeHour,transitLayers:[...selected],natal,candidates:rows,frames,transitions:frames.slice(1).map((f,i)=>transition(frames[i],f)),selectionAuthority:false,empiricallyValidated:false,actualImpact:null,
 limitations:['arrival-not-confirmed-filling-effect','half-group-completion-not-virtual-actor','duplicate-candidate-witnesses-not-independent','natal-unknown-hour-not-absence','missing-transit-layer-not-no-fill','binding-retention-not-effective','approximate-daeun-bands','sampled-not-continuous','no-event-prediction']};
}
