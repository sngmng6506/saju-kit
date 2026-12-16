import {SajuError} from '../../core/error.js';
import {getSaju} from '../../core/calendar.js';
import {stemInfo,elementRelation} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {tenGodForStem} from '../../core/natal.js';
import {branchRelationsV2,analyzeBranchGroupsV2} from '../../core/extended-relations.js';
import {evaluateTemporalContext,TEMPORAL_CONTEXT_VERSION} from '../transit/temporal-context.js';

// Opens a transit branch contact into its hidden-stem pairs and the doctrinal
// variants that decide its weight. Observation only: no opening, release,
// cancellation or outcome is selected.
export const BRANCH_CONTACT_REVIEW_VERSION='branch-contact-review-v1-preview';
const positions=['year','month','day','hour'],layers=['daeun','seun','wolun','ilun'],roles=['residual','middle','principal'];
const pairTypes=new Set(['branch.clash','branch.sixHarmony','branch.harm','branch.break','branch.wonjin','branch.mutualPunishment','branch.selfPunishment']);
const majorTypes=new Set(['branch.clash','branch.sixHarmony']);
// Same four storage elements as pattern-outcome-evidence-v5 (storage-and-roles.js).
const storage=Object.freeze({진:'water',술:'fire',축:'metal',미:'wood'});
const spouseGroups=Object.freeze({'classical-male-chart':['정재','편재'],'classical-female-chart':['정관','편관']});
export const BRANCH_CONTACT_SOURCES=Object.freeze([
 {id:'storage-earth-clash',grade:'B',claim:'storage-branch-clash-can-move-earth-and-break-a-pattern',url:'https://donglishuzhai.net/chapter/3729.html',locator:'子平真詮 論雜氣如何取用 · 戌與辰沖 二者爲朋沖而土動',variant:'single-source-example'},
 {id:'storage-opening-folk',grade:'D',claim:'clash-opens-storage-and-releases-contents',url:null,locator:'popular 沖開 doctrine; primary text not verified in this project',variant:'contested-not-adopted'},
 {id:'hidden-role-alignment',grade:'D',claim:'clash-pairs-hidden-stems-by-role',url:null,locator:'modern Korean convention on kr-residual-middle-principal-v1',variant:'convention-dependent'},
 {id:'harmony-relieves-clash',grade:'D',claim:'concurrent-six-harmony-may-relieve-clash',url:null,locator:'貪合忘沖 doctrine; primary text not verified in this project',variant:'contested-not-adopted'},
 {id:'multiplicity',grade:'D',claim:'unequal-occurrence-counts-change-clash-weight',url:null,locator:'二沖一 variants; schools disagree',variant:'contested-not-adopted'}
]);
const bad=()=>new SajuError('branch-contact-input','지지 접촉 검토의 출생 근거와 표본 시각을 확인해 주세요.');
const group=(dayElement,element)=>{
 const r=elementRelation(dayElement,element);
 if(r.type==='same')return 'peer';
 if(r.type==='generate')return r.direction==='left-to-right'?'output':'resource';
 return r.direction==='left-to-right'?'wealth':'officer';
};
const side=(dayStem,stem,role)=>({stem,role,element:stemInfo(stem).element,tenGod:tenGodForStem(dayStem,stem)});
const relation=(t,n)=>{
 const r=elementRelation(t.element,n.element);
 return {type:r.type,from:r.type==='same'?null:r.direction==='left-to-right'?'transit':'natal'};
};
function hiddenPairs(dayStem,transitBranch,natalBranch){
 const t=getHiddenStems(transitBranch),n=getHiddenStems(natalBranch);
 return roles.map(role=>{
  const a=t.find(x=>x.role===role),b=n.find(x=>x.role===role);
  const transit=a?side(dayStem,a.stem,role):null,natal=b?side(dayStem,b.stem,role):null;
  return {role,transit,natal,relation:transit&&natal?relation(transit,natal):null,reason:transit&&natal?null:'role-absent',actualEffect:null};
 });
}
function storageContact(dayStem,transitBranch,natalBranch){
 if(!storage[transitBranch]||!storage[natalBranch])return null;
 const dayElement=stemInfo(dayStem).element;
 const entry=(s,branch)=>({side:s,branch,storageElement:storage[branch],group:group(dayElement,storage[branch])});
 return {kind:'storage-branch-clash',branches:[entry('transit',transitBranch),entry('natal',natalBranch)],
  sourceIds:['storage-earth-clash','storage-opening-folk'],opened:null,released:null,damaged:null};
}
export function analyzeBranchContactReview(input){
 if(!input||typeof input!=='object'||!input.birth||typeof input.birth!=='object'||!['verified-chart','provisional-chart'].includes(input.birthBasis)||
  !Array.isArray(input.targets)||!input.targets.length||(input.gender!==undefined&&!['남','여'].includes(input.gender))||
  (input.kinshipConvention!==undefined&&!spouseGroups[input.kinshipConvention]))throw bad();
 const chart=getSaju(input.birth),completeHour=chart.pillars.hour!==null,dayStem=chart.pillars.day.stem;
 const birth={...chart.solar,hh:input.birth.hh??null,mm:input.birth.mm??null,calendar:'solar',timezone:input.birth.timezone??'Asia/Seoul'};
 const envelope={version:BRANCH_CONTACT_REVIEW_VERSION,completeHour,sources:BRANCH_CONTACT_SOURCES,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['observation-not-effect','storage-opening-not-adopted','doctrinal-variants-not-adjudicated','hidden-pairing-convention-dependent','spouse-star-requires-explicit-convention','no-event-prediction','sampled-instant-only']};
 if(input.birthBasis==='provisional-chart')return {...envelope,status:'restricted',frames:[]};
 const natal=positions.filter(p=>chart.pillars[p]).map(p=>({position:p,branch:chart.pillars[p].branch}));
 const spouse=spouseGroups[input.kinshipConvention]??null;
 const frames=input.targets.map(target=>{
  const t=evaluateTemporalContext({chart,birth,birthBasis:input.birthBasis,target,gender:input.gender,policy:TEMPORAL_CONTEXT_VERSION});
  const pillars={daeun:t.daeun.band?{stem:t.daeun.band.stem,branch:t.daeun.band.branch,text:t.daeun.band.text}:null,seun:t.calendar.seun.pillar,wolun:t.calendar.wolun.pillar,ilun:t.calendar.ilun.pillar};
  const transit=layers.filter(l=>pillars[l]).map(l=>({layer:l,branch:pillars[l].branch}));
  const contacts=[];
  for(const tr of transit)for(const na of natal)for(const s of branchRelationsV2(tr.branch,na.branch)){
   if(!pairTypes.has(s.type))continue;
   const clash=s.type==='branch.clash';
   contacts.push({id:JSON.stringify([tr.layer,na.position,s.type]),layer:tr.layer,position:na.position,type:s.type,transitBranch:tr.branch,natalBranch:na.branch,
    hiddenPairs:clash?hiddenPairs(dayStem,tr.branch,na.branch):null,storage:clash?storageContact(dayStem,tr.branch,na.branch):null,
    spouseStarArrivals:spouse&&na.position==='day'&&majorTypes.has(s.type)?getHiddenStems(tr.branch).map(h=>side(dayStem,h.stem,h.role)).filter(h=>spouse.includes(h.tenGod)):null,
    context:null,actualEffect:null});
  }
  // Context is attached after all contacts exist so harmonies are looked up, not inferred.
  for(const c of contacts){
   if(c.type!=='branch.clash')continue;
   const harmonies=contacts.filter(o=>o.type==='branch.sixHarmony'&&((o.layer===c.layer&&o.position!==c.position)||(o.position===c.position&&o.layer!==c.layer))).map(o=>o.id);
   const natalCount=natal.filter(n=>n.branch===c.natalBranch).length,transitCount=transit.filter(x=>x.branch===c.transitBranch).length;
   c.context={natalOccurrences:natalCount,transitOccurrences:transitCount,concurrentSixHarmonyIds:harmonies,
    variantSourceIds:[...(harmonies.length?['harmony-relieves-clash']:[]),...(natalCount!==transitCount?['multiplicity']:[]),'hidden-role-alignment'],conditionResolved:false};
  }
  const all=[...natal.map(n=>({...n,layer:null})),...transit.map(x=>({...x,position:null}))];
  const groups=analyzeBranchGroupsV2(all.map(x=>x.branch)).filter(g=>g.members.length===3).flatMap(g=>{
   const parts=all.filter(x=>g.members.includes(x.branch));
   const needed=g.members.filter(m=>!natal.some(n=>n.branch===m));
   if(!needed.length)return [];
   return [{type:g.type,members:g.members,associatedElement:g.associatedElement??null,
    natalPositions:parts.filter(p=>p.position).map(p=>p.position),transitLayers:[...new Set(parts.filter(p=>p.layer).map(p=>p.layer))],
    completedBy:needed,transformationConfirmed:null,actualEffect:null}];
  });
  return {target:t.calendar.target,status:completeHour&&pillars.daeun?'diagnostic':'partial',transitPillars:Object.fromEntries(layers.map(l=>[l,pillars[l]?.text??null])),
   missingLayers:layers.filter(l=>!pillars[l]),contacts,groups,actualOutcome:null};
 });
 return {...envelope,status:frames.every(f=>f.status==='diagnostic')?'diagnostic':'partial',frames};
}
