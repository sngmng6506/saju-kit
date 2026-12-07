import {analyzeReferenceNetwork,REFERENCE_NETWORK_VERSION} from './reference-network-v1.js';
import {SajuError} from '../../core/error.js';
export const REFERENCE_READING_VERSION='reference-reading-v1-preview';
const sources=[
 {id:'yuanhai-day-reference',work:'연해자평',chapter:'논일위주',url:'https://www.donglishuzhai.net/chapter/12812.html',scope:'pillar-role'},
 {id:'sanming-four-pillars',work:'삼명통회',chapter:'논년월일시',url:'https://www.shidianguji.com/zh/book/SK1610/chapter/1kf5v6ol1ufqd',scope:'pillar-role-and-base-master'}
];
const positions={
 year:{label:'근본과 배경',traditionalRole:'本·根',question:'연간의 기능을 뒷받침하거나 제한하는 구성은 무엇인가?'},
 month:{label:'중심 환경',traditionalRole:'提綱·苗',question:'월간의 작용은 월령 및 다른 구성 요소와 어떻게 연결되는가?'},
 day:{label:'명식의 중심',traditionalRole:'主·花',question:'일간의 생조와 극제 환경은 어떻게 구성되는가?'},
 hour:{label:'보완과 결과',traditionalRole:'輔佐·果',question:'시간은 다른 구성 요소와 어떤 보완 또는 제어 관계를 갖는가?'}
};
const clone=structuredClone;
export function projectReferenceReading(network){
 const actors=new Map(network.actors.map(a=>[a.id,a]));
 const day=network.references.find(r=>r.position==='day');
 const canonical=new Map(day.relations.map(r=>[r.targetId,r.tenGod]));
 const views=network.references.map(r=>{
  const meta=positions[r.position],anchor=actors.get(r.anchorId);
  const base={position:r.position,available:r.available,anchorId:r.anchorId,...meta,sourceIds:sources.map(s=>s.id),traditionalScope:'whole-pillar-not-stem-only',analysisScope:r.position==='day'?'canonical-relative-observations':'proposed-relative-observations'};
  if(!r.available)return {...base,anchor:null,observations:null};
  const groups=Object.fromEntries(Object.entries(r.context.groups).map(([id,ids])=>[id,ids.map(actorId=>({actorId,canonicalTenGod:canonical.get(actorId),relativeTenGod:r.relations.find(x=>x.targetId===actorId).tenGod}))]));
  const refs=network.network.anchors.find(a=>a.anchorId===r.anchorId);
  return {...base,anchor:{...anchor,canonicalTenGod:canonical.get(r.anchorId)},observations:{groups,roots:clone(r.force.roots),month:clone(r.context.month),forceProfile:clone(r.force.profile),incomingEdgeIds:[...refs.incomingEdgeIds],outgoingEdgeIds:[...refs.outgoingEdgeIds],pathIds:[...refs.pathIds],sharedRootIds:[...refs.sharedRootIds],effective:null}};
 });
 return {version:REFERENCE_READING_VERSION,completeHour:network.completeHour,canonicalReference:'day',sources:clone(sources),views,empiricallyValidated:false,selectionAuthority:false,limitations:['traditional-pillar-role-not-stem-personality','non-day-relative-ten-god-not-classical-rebased-judgment','source-role-does-not-validate-new-analysis','no-year-nayin-reconstruction','no-life-stage-or-outcome-prediction']};
}
export function analyzeReferenceReading({saju,policy}={}){
 if(policy!==REFERENCE_READING_VERSION)throw new SajuError('reference-reading-policy','다중 관점 해설 정책을 명시해 주세요.');
 return projectReferenceReading(analyzeReferenceNetwork({saju,policy:REFERENCE_NETWORK_VERSION}));
}
