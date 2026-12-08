import {getSaju} from '../../core/calendar.js';
import {BRANCHES} from '../../core/ganji.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {tenGodForStem,validateNatalPillars} from '../../core/natal.js';
import {analyzeVirtualClash,projectVirtualClash,VIRTUAL_CLASH_VERSION} from './virtual-clash-v1.js';
import {analyzeVirtualTimeline,collectVirtualTimelineCandidates,VIRTUAL_TIMELINE_VERSION} from './virtual-timeline-v1.js';
import {VIRTUAL_BRANCHES_CONVENTION} from './virtual-branches-v1.js';
import {SajuError} from '../../core/error.js';

export const VIRTUAL_SYNTHESIS_VERSION='virtual-synthesis-v1-preview';
const positions=['year','month','day','hour'];
function options(input){
 if(!input||input.policy!==VIRTUAL_SYNTHESIS_VERSION||input.convention!==VIRTUAL_BRANCHES_CONVENTION||input.target!==undefined)throw new SajuError('virtual-synthesis-input','허자 종합 정책을 확인해 주세요.');
 return {policy:VIRTUAL_CLASH_VERSION,convention:input.convention};
}
export function analyzeVirtualSynthesis(input){
 const opts=options(input);
 const timeline=input.targets===undefined?null:analyzeVirtualTimeline({...input,policy:VIRTUAL_TIMELINE_VERSION});
 const natal=timeline?.natal??analyzeVirtualClash({...opts,birth:input.birth,birthBasis:input.birthBasis});
 return build(natal,getSaju(input.birth),timeline);
}
export function projectVirtualSynthesis(result,input){
 const opts=options(input);
 if(input.targets!==undefined||input.gender!==undefined||input.transitLayers!==undefined)throw new SajuError('virtual-synthesis-input','시간축은 출생 기반 API를 사용해 주세요.');
 return build(projectVirtualClash(result,opts),{pillars:result.modules.unified.chart.pillars},null);
}
function build(natal,chart,timeline){
 const output={version:VIRTUAL_SYNTHESIS_VERSION,convention:VIRTUAL_BRANCHES_CONVENTION,status:natal.status==='restricted'?'restricted':timeline?.status??natal.status,completeHour:natal.completeHour,
 selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['grouping-not-independent-evidence-count','named-rule-match-not-confirmed-formation','unobserved-repeat-not-supported-virtual-candidate','incomplete-group-not-virtual-actor','symbolic-hidden-stems-not-natal-actors','pending-hour-not-observed','arrival-not-confirmed-effect','source-editions-not-collated','no-fortune-prediction']};
 if(natal.status==='restricted')return {...output,sources:[],targets:[],witnesses:[],concealed:{actors:[],combinations:[],schoolContacts:[]},completeGroups:[],frames:[]};
 const p=validateNatalPillars(chart),concealed=natal.base,groups=concealed.base,mid=groups.base;
 const sources=[{id:'gong',...mid.source},{id:'group',...groups.source},...concealed.sources.map(s=>({...s,id:'concealed:'+s.id})),...natal.sources.map(s=>({...s,id:'clash:'+s.id}))];
 const rows=timeline?.candidates??collectVirtualTimelineCandidates(natal,p);
 const witnesses=rows.map(row=>{
 let sourceId,detail,classification;
 if(row.id.startsWith('midpoint:')){
 detail=mid.candidates.find(c=>'midpoint:'+c.id===row.id);sourceId=detail.ruleId?'gong':null;
 classification=detail.ruleId?'named-rule-screen':'geometric-screen';
 }else if(row.id.startsWith('invitation:')){
 detail=concealed.invitations.find(c=>'invitation:'+c.id+':'+row.branch===row.id);sourceId='concealed:'+detail.sourceId;classification=detail.status==='hour-unknown'?'pending-hour':'named-rule-screen';
 }else if(row.id.startsWith('clash:')){
 detail=natal.candidates.find(c=>'clash:'+c.id===row.id);sourceId='clash:'+detail.rule.sourceId;classification=detail.repetitionScreen==='observed'?'named-rule-screen':detail.repetitionScreen==='unknown-hour'?'pending-hour':'unmet-repeat';
 }else{
 const [,id]=JSON.parse(row.id);detail=groups.groups.find(c=>c.id===id);sourceId='group';classification=row.virtualCandidate?'group-arch-screen':'incomplete-group';
 }
 return {...row,sourceId,classification,detail,eligibleVirtualScreen:row.virtualCandidate&&!['pending-hour','unmet-repeat'].includes(classification)};
 });
 for(const q of mid.pendingRules){
 witnesses.push({id:'pending:'+q.ruleId,kind:'pending-gong',branch:q.branch,anchors:['day'],screen:'hour-unknown',binding:[],retention:[],filledPositions:positions.filter(k=>p[k]?.branch===q.branch),natalPresence:positions.some(k=>p[k]?.branch===q.branch)?'filled':'unknown-hour',virtualCandidate:true,actualFormation:null,sourceId:'gong',classification:'pending-hour',detail:q,eligibleVirtualScreen:false});
 }
 const targets=BRANCHES.flatMap(branch=>{
 const w=witnesses.filter(q=>q.branch===branch);if(!w.length)return [];
 const sets=new Map();
 for(const q of w){const k=JSON.stringify([...q.anchors].sort());if(!sets.has(k))sets.set(k,[]);sets.get(k).push(q.id);}
 return [{id:'target:'+branch,branch,natalPresence:w[0].natalPresence,filledPositions:w[0].filledPositions,witnessIds:w.map(q=>q.id),eligibleWitnessIds:w.filter(q=>q.eligibleVirtualScreen).map(q=>q.id),anchorGroups:[...sets].map(([k,witnessIds])=>({positions:JSON.parse(k),witnessIds})),symbolicHiddenStems:w.some(q=>q.virtualCandidate)?getHiddenStems(branch).map(h=>({stem:h.stem,role:h.role,tenGod:tenGodForStem(p.day.stem,h.stem)})):[],actualVirtualActor:null,independentEvidence:false}];
 });
 const frames=(timeline?.frames??[]).map(f=>({target:f.target,status:f.status,layers:f.layers,targets:targets.map(t=>({targetId:t.id,contacts:f.contacts.filter(c=>t.witnessIds.includes(c.candidateId)),actualImpact:null})),actualImpact:null}));
 return structuredClone({...output,sources,targets,witnesses,concealed:{actors:concealed.actors,combinations:concealed.combinations,schoolContacts:concealed.schoolContacts},completeGroups:groups.groups.filter(g=>g.kind==='complete-group'),frames});
}
export function selectVirtualTarget(result,branch){
 if(result?.version!==VIRTUAL_SYNTHESIS_VERSION||!BRANCHES.includes(branch))throw new SajuError('virtual-synthesis-input','허자 대상 지지를 확인해 주세요.');
 const target=result.targets.find(t=>t.branch===branch);if(!target)return null;
 const witnesses=result.witnesses.filter(w=>target.witnessIds.includes(w.id));
 return structuredClone({target,witnesses,sources:result.sources.filter(s=>witnesses.some(w=>w.sourceId===s.id)),frames:result.frames.map(f=>({target:f.target,status:f.status,layers:f.layers,contacts:f.targets.find(t=>t.targetId===target.id).contacts})),actualOutcome:null,selectionAuthority:false});
}
