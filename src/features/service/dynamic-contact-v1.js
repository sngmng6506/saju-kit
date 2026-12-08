import {getSaju,instantKey} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {analyzeInteractionContext} from '../../core/interaction-context.js';
import {tenGodForStem} from '../../core/natal.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';
import {observeTransitLayers} from '../transit/evidence.js';
import {SajuError} from '../../core/error.js';

export const DYNAMIC_CONTACT_VERSION='dynamic-contact-v1-preview';
export const DYNAMIC_CONTACT_CONVENTION='natal-contact-sampled-v1';
const positions=['year','month','day','hour'],layers=['daeun','seun','wolun','ilun'];
const key=JSON.stringify;
const sources=[
 {id:'sanming',work:'三命通會',section:'總論歲運',url:'https://taodial.com/zh-hant/learn/classics/san-ming-tong-hui/read/022/',scope:'natal and luck contact context'},
 {id:'ditian',work:'滴天髓闡微',section:'歲運',url:'https://www.xmcsl.cn/project/ditian/vol1.html',scope:'relative support and opposing luck'},
 {id:'korean',work:'이석영『사주첩경』의 명리이론에 대한 연구',section:'연구 초록',url:'https://dl.nanet.go.kr/detail/KDMT12025000043493',scope:'secondary evidence for dynamic timing as interpretive method, not rule text'}
];
function natalContacts(chart){
 const i=analyzeInteractionContext({saju:chart}),p=chart.pillars;
 return [...i.formations,...i.disruptions.map(d=>({...d,layer:'branch',complete:!d.type.endsWith('Candidate')}))].map(c=>({
 id:c.id,type:c.type,layer:c.layer,positions:c.positions,complete:c.complete,
 endpoints:c.positions.map(position=>({position,pillar:p[position],visibleTenGod:tenGodForStem(p.day.stem,p[position].stem),hiddenTenGods:getHiddenStems(p[position].branch).map(h=>({stem:h.stem,role:h.role,tenGod:tenGodForStem(p.day.stem,h.stem)}))})),actualState:null
 }));
}
function frame(t,natal,p,selected){
 const observed=t.observations;
 const available=selected.map(id=>{const a=observed?.layers.find(l=>l.id===id);return {id,pillar:a?.pillar??null,status:a?'observed':id==='daeun'?t.daeun.status:'unavailable'};});
 const missingLayers=available.filter(l=>!l.pillar).map(l=>l.id);
 const selectedObserved=observed?observeTransitLayers({pillars:p},observed.layers.filter(l=>selected.includes(l.id)).map(l=>({id:l.id,pillar:l.pillar})),{crossLayerRepetitionOnly:true}):null;
 const pairs=selectedObserved?.pairs??[];
 const contacts=pairs.flatMap(q=>{
 const slot=[q.left,q.right],requiredTransitLayers=selected.filter(l=>slot.includes(l));
 const signals=[...(q.stemCombination?[{type:'stem.combine',layer:'stem'}]:[]),...q.branchSignals.map(s=>({type:s.type,layer:'branch'}))];
 // A compound control/clash requires evidence of both layers.
 if(q.stemRelation.type==='control'&&q.branchSignals.some(s=>s.type==='branch.clash'))signals.push({type:'stem.control',layer:'stem',direction:q.stemRelation.direction});
 if(q.repeatedBranch)signals.push({type:'branch.repeat',layer:'branch'});
 const a=positions.includes(q.left)?p[q.left]:available.find(l=>l.id===q.left).pillar,b=positions.includes(q.right)?p[q.right]:available.find(l=>l.id===q.right).pillar;
 if(a.stem===b.stem)signals.push({type:'stem.repeat',layer:'stem'});
 return signals.map(s=>({id:key([slot,s.type]),...s,slots:slot,requiredTransitLayers,actualEffect:null}));
 });
 const links=natal.flatMap(n=>contacts.flatMap(c=>{
 if(n.layer!==c.layer)return [];
 const shared=n.positions.filter(p=>c.slots.includes(p));if(!shared.length)return [];
 const combine=n.type==='stem.combine'||n.type.includes('Harmony'),incomingCombine=c.type==='stem.combine'||c.type.includes('Harmony');
 const kind=c.type.endsWith('.repeat')?'endpoint-repetition':combine&&c.type==='branch.clash'?'clash-on-combination':n.type==='branch.clash'&&incomingCombine?'combination-on-clash':combine&&incomingCombine?'competing-or-shared-combination':n.type==='branch.clash'&&c.type==='branch.clash'?'clash-on-clash':'other-contact';
 return [{id:key([n.id,c.id]),natalContactId:n.id,transitContactId:c.id,sharedPositions:shared,kind,requiredTransitLayers:c.requiredTransitLayers,actualActivation:null}];
 }));
 const groups=(selectedObserved?.groups.combined??[]).filter(g=>g.newMembership).map(g=>({...g,actualTransformation:null}));
 return {target:t.calendar.target,status:t.status==='unavailable'?'unavailable':missingLayers.length||!t.completeHour?'partial':'diagnostic',layers:available,missingLayers,contacts,links,groups,actualImpact:null};
}
function delta(a,b){
 const signature=(f,c)=>key([c.id,c.requiredTransitLayers.map(id=>[id,f.layers.find(l=>l.id===id).pillar?.text])]);
 const x=new Map(a.links.map(c=>[signature(a,c),c.id])),y=new Map(b.links.map(c=>[signature(b,c),c.id]));
 return {from:a.target,to:b.target,appeared:[...y].filter(([k])=>!x.has(k)).map(([,id])=>id),disappeared:[...x].filter(([k])=>!y.has(k)).map(([,id])=>id),actualChange:null};
}
export function analyzeDynamicContacts(input){
 const bad=()=>new SajuError('dynamic-contact-input','동정 분석 정책 및 시점을 확인해 주세요.');
 if(!input||input.policy!==DYNAMIC_CONTACT_VERSION||input.convention!==DYNAMIC_CONTACT_CONVENTION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||!Array.isArray(input.targets)||!input.targets.length||input.targets.length>120||input.target!==undefined)throw bad();
 const selected=input.transitLayers??['daeun','seun'];
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(l=>!layers.includes(l)))throw bad();
 const targets=input.targets.map(t=>getTemporalPillars(t).target),stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
 if(targets.some((t,i)=>i&&stamp(t)<=stamp(targets[i-1])))throw bad();
 const chart=getSaju(input.birth),birth={...chart.solar,hh:input.birth.hh??null,mm:input.birth.mm??null,calendar:'solar',timezone:input.birth.timezone??'Asia/Seoul'};
 const restricted=input.birthBasis==='provisional-chart',natal=restricted?[]:natalContacts(chart);
 const frames=targets.map(target=>frame(evaluateTemporalContext({chart,birth,birthBasis:input.birthBasis,target,gender:input.gender,policy:TEMPORAL_CONTEXT_VERSION}),natal,chart.pillars,selected));
 return {version:DYNAMIC_CONTACT_VERSION,convention:DYNAMIC_CONTACT_CONVENTION,status:restricted?'restricted':frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic',completeHour:chart.pillars.hour!==null,transitLayers:[...selected],sources:structuredClone(sources),natal,frames,transitions:frames.slice(1).map((f,i)=>delta(frames[i],f)),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['editorial-contact-topology-not-complete-sajucheopgyeong-method','shared-endpoint-not-effective-activation','no-cancellation-or-transformation','natal-preserved','unknown-hour-and-unavailable-layers','sampled-not-event-timing','approximate-daeun-bands','no-fortune-prediction']};
}
