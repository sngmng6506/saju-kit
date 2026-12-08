import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars} from '../../core/natal.js';
import {getHiddenStems,HIDDEN_STEMS_VERSION} from '../../core/hidden-stems.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {analyzeMangpaiWork,projectMangpaiWork,MANGPAI_WORK_VERSION} from './mangpai-work-v1.js';
import {MANGPAI_CONVENTION} from './mangpai-foundation-v1.js';

export const MANGPAI_GROUNDING_VERSION='mangpai-grounding-v1-preview';
const course='https://www.scribd.com/document/981906450/';
const transcript='https://www.scribd.com/document/948780057/';
const lu={갑:'인',을:'묘',병:'사',정:'오',무:'사',기:'오',경:'신',신:'유',임:'해',계:'자'};
const half={정:'미',계:'축'};
const tomb={wood:'미',fire:'술',metal:'축',water:'진'};
const longlife={인:'미',사:'술',신:'축',해:'진'},cardinal={묘:'미',오:'술',유:'축',자:'진'};
const positions=['year','month','day','hour'];
const bad=()=>new SajuError('mangpai-grounding-input','맹파 허실·록신·묘고 정책을 확인해 주세요.');
function options(input){
 if(!input||input.policy!==MANGPAI_GROUNDING_VERSION||input.convention!==MANGPAI_CONVENTION||input.target!==undefined||input.targets!==undefined)throw bad();
 return {policy:MANGPAI_WORK_VERSION,convention:input.convention,partition:input.partition};
}
export function getMangpaiGroundingPolicy(){return structuredClone({version:MANGPAI_GROUNDING_VERSION,lu,halfLu:half,tomb,longlife,cardinal,earthStorage:{target:'진',members:['축','미'],oppositionException:['축','미'],waterPriorityUnresolved:true},sources:[{url:course,locator:'干支虚实原理; 辰戌丑未特性'},{url:transcript,locator:'原身与禄; 半禄关系; 地支之墓'}],sourceEditionVerified:false});}
export function analyzeMangpaiGrounding(input){
 const o=options(input);const w=analyzeMangpaiWork({...o,birth:input.birth,birthBasis:input.birthBasis});
 return build(w,getSaju(input.birth));
}
export function projectMangpaiGrounding(result,input){
 const w=projectMangpaiWork(result,options(input));return build(w,{pillars:result.modules.unified.chart.pillars});
}
// A limited source-inspired own-pillar screen, not a full 60-pillar
// classification. Native hidden stems remain explicit, not school-specific.
export function inspectMangpaiPillar(p){
 const element=stemInfo(p.stem).element,hs=getHiddenStems(p.branch),principal=hs.find(h=>h.role==='principal');
 const relation=elementRelation(principal.element,element);
 const matches=hs.filter(h=>h.element===element);
 const luMatch=lu[p.stem]===p.branch,halfLuMatch=half[p.stem]===p.branch;
 const moistFire=element==='fire'&&['진','축'].includes(p.branch);
 const moistEarth=element==='earth'&&['진','축'].includes(p.branch);
 const strongSourceExample=['병술','정사','갑진','을미','정미'].includes(p.stem+p.branch);
 const support=relation.type==='generate'&&relation.direction==='left-to-right';
 const drain=relation.type==='generate'&&relation.direction==='right-to-left';
 const same=relation.type==='same';
 const screen=luMatch||strongSourceExample?'real-clue':moistFire?'virtual-clue':halfLuMatch||moistEarth?'requires-review':
 support||same?'real-clue':matches.length?'requires-review':'virtual-clue';
 return {stem:p.stem,branch:p.branch,principalStem:principal.stem,principalRelation:relation,ownHiddenMatches:matches,luMatch,halfLuMatch,moistFire,moistEarth,strongSourceExample,principalSupport:support,principalDrain:drain,screen,actualVirtualReal:null};
}
function build(work,chart){
 const base={version:MANGPAI_GROUNDING_VERSION,convention:work.convention,partition:work.partition,status:work.status,completeHour:work.completeHour,work,policy:getMangpaiGroundingPolicy(),hiddenStemsBasis:HIDDEN_STEMS_VERSION,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:[...work.limitations,'own-pillar-screen-not-global-strength','native-hidden-stems-not-school-table','lu-correspondence-not-identity-collapse','half-lu-not-full-lu','cardinal-storage-exceptions-unresolved','water-earth-priority-not-automatic','clash-or-punishment-not-confirmed-opening','no-inferred-storage-contents-or-wealth','storage-role-not-assigned-to-hidden-actors']};
 if(work.status==='restricted')return {...base,pillars:[],luLinks:[],storage:[],workLinks:[]};
 const p=validateNatalPillars(chart),known=positions.filter(k=>p[k]),f=work.foundation;
 const domain=k=>f.domains.find(d=>d.position===k).domain;
 const contacts=k=>f.contacts.filter(c=>c.participants.some(a=>a.position===k&&a.layer==='branch'));
 const rows=known.map(position=>({position,actorId:'visible:'+position,domain:domain(position),...inspectMangpaiPillar(p[position])}));
 const luLinks=rows.flatMap(a=>known.flatMap(position=>{
  const branch=p[position].branch,kind=lu[a.stem]===branch?'full-lu':half[a.stem]===branch?'half-lu':null;
  if(!kind)return [];
  return [{id:JSON.stringify([a.actorId,position,kind]),actorId:a.actorId,branchPosition:position,branch,kind,ownPillar:a.position===position,stemDomain:a.domain,branchDomain:domain(position),dayBodyCorrespondence:a.position==='day'&&kind==='full-lu',contactIds:contacts(position).map(c=>c.id),actualEffect:null}];
 }));
 const storage=known.filter(k=>Object.values(tomb).includes(p[k].branch)).map(position=>{
  const branch=p[position].branch,element=Object.keys(tomb).find(e=>tomb[e]===branch);
  const cs=contacts(position),openingContacts=cs.filter(c=>c.kind==='branch.clash'||['branch.mutualPunishment','branch.punishmentCandidate'].includes(c.kind));
  const earthPair=known.some(k=>p[k].branch==='축')&&known.some(k=>p[k].branch==='미');
  const waterClues=known.filter(k=>['자','해'].includes(p[k].branch)||stemInfo(p[k].stem).element==='water');
  const candidates=known.filter(k=>k!==position).flatMap(k=>{
   const q=p[k];let kind=null;
   if(longlife[q.branch]===branch)kind='longlife-entry-clue';
   if(cardinal[q.branch]===branch){
    const repeats=known.filter(j=>p[j].branch===q.branch).length;
    kind=repeats>1?'repeated-cardinal-entry-clue':lu[q.stem]===q.branch?'lu-pillar-entry-review':'cardinal-half-harmony-review';
   }
   if(branch==='진'&&['축','미'].includes(q.branch))kind=earthPair?'earth-entry-opposition-exception':waterClues.length?'earth-water-priority-review':'earth-entry-clue';
   if(branch==='진'&&q.branch==='술')kind='clash-not-earth-entry';
   if(!kind)return [];
   return [{sourcePosition:k,sourceBranch:q.branch,sourceDomain:domain(k),kind,repeatPositions:known.filter(j=>p[j].branch===q.branch),luPillar:lu[q.stem]===q.branch,actualEntry:null}];
  });
  return {id:'storage:'+position,position,branch,element,domain:domain(position),ownStemSeat:stemInfo(p[position].stem).element===element?'same-element-seated-not-entry':'different-element-seated',waterCluePositions:waterClues,candidates,contactIds:cs.map(c=>c.id),openingContactIds:openingContacts.map(c=>c.id),openingClue:openingContacts.length?'contact-observed':work.completeHour?'not-observed':'undetermined',actualOpening:null,actualStorageWork:null};
 });
 const workLinks=work.candidates.map(c=>({candidateId:c.id,luLinkIds:luLinks.filter(l=>c.participantIds.includes(l.actorId)).map(l=>l.id),ownPillarScreens:rows.filter(a=>c.participantIds.includes(a.actorId)).map(a=>({actorId:a.actorId,screen:a.screen})),storageContextIds:storage.filter(s=>c.participantIds.some(id=>f.actors.find(a=>a.id===id)?.position===s.position)).map(s=>s.id),independentEvidence:false}));
 return structuredClone({...base,pillars:rows,luLinks,storage,workLinks});
}
