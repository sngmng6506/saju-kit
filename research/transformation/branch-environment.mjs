import {analyzeNatalContext} from '../../src/core/natal-context.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {stemInfo,branchElement} from '../../src/core/elements.js';

const positions=['year','month','day','hour'];
const key=(...xs)=>JSON.stringify(xs);
const wet=new Set(['축','진']),dry=new Set(['미','술']);
const classify=b=>wet.has(b)?'wet-earth':dry.has(b)?'dry-earth':null;
const source='https://taodial.com/zh-hant/learn/classics/di-tian-sui/read/030/';
const parallel='https://guoxue3000.com/tw/books/378/chapters/33';
const stemSource='https://zh.wikisource.org/zh-hant/滴天髓闡微';
const caseSource='https://luckclub.cn/zhongyi/027/021/';
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&typeof x[k]==='string')&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;

// Source-specific descriptors, not measured temperature/moisture or a new
// root-strength model. Keep literal hidden slots and their existing states.
export function reviewBranchEnvironment({saju,competition,shared}={}){
 const base={version:'branch-environment-v1',decisionAuthority:false,actualClimate:null,actualRetention:null,actualSupply:null,coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,reviews:[],branches:[]});
 const natal=analyzeNatalContext({saju}),complete=natal.completeHour,expected=complete?'diagnostic':'partial';
 if(competition?.coverage?.visibleStemPairsComplete!==complete||competition.decisionAuthority!==false||shared?.status!==expected||shared.completeHour!==complete||shared.decisionAuthority!==false)return bad('scope');
 const roots=index(shared.rootSlots,'id'),actors=index(shared.occurrences,'occurrenceId'),candidates=index(competition.candidates,'id');
 if(!roots||!actors||!candidates)return bad('inventory');
 const branches=[];
 for(const position of positions){
  const p=saju.pillars[position];if(p===null)continue;
  const own=actors.get('visible:'+position),hidden=getHiddenStems(p.branch);
  if(!own||own.layer!=='visible'||own.position!==position||own.element!==stemInfo(p.stem).element||own.rootEffect!==null)return bad('visible-binding');
  const slots=[];
  for(const h of hidden){
   const id='hidden:'+position+':'+h.stem,r=roots.get(id),a=actors.get(id);
   if(!r||r.position!==position||r.element!==h.element||r.role!==h.role||!a||a.layer!=='hidden'||a.position!==position||a.element!==h.element||a.rootEffect!==null||!['uncontested-substantial-observation','formation-contested','clash-exposed','residual-context'].includes(r.state))return bad('hidden-binding');
   slots.push({id,stem:h.stem,element:h.element,role:h.role,state:r.state,actualAccess:null});
  }
  branches.push({position,branch:p.branch,element:branchElement(p.branch),earthMoistureClass:classify(p.branch),classificationSource:classify(p.branch)?source:null,slots,actualMoisture:null,actualThermalEffect:null});
 }
 if(branches.flatMap(b=>b.slots).length!==roots.size||actors.size!==roots.size+branches.length)return bad('coverage');
 const season=natal.month.season;
 const day=natal.dayMaster.element;
 const climateMotifs=[];
 // These two seasonal statements concern the day master in the source.
 // They are not generic claims for every occurrence of wood or metal.
 for(const b of branches.filter(b=>b.earthMoistureClass)){
  const moist=b.earthMoistureClass==='wet-earth';
  if(day==='wood'&&season==='summer')climateMotifs.push({id:key('summer-wood',b.position),source,parallel,scope:'day-master-season',position:b.position,subject:'visible:day',motif:moist?'summer-wood-moist-earth-cultivation':'summer-wood-dry-earth-fire-aggravation',observedContext:true,openConditions:moist?['effective-water-support','effective-moist-earth-cultivation']:['effective-fire-aggravation','effective-water-support-context'],actualEffect:null});
  if(day==='metal'&&season==='winter')climateMotifs.push({id:key('winter-metal',b.position),source,parallel,scope:'day-master-season',position:b.position,subject:'visible:day',motif:moist?'winter-metal-moist-earth-water-aggravation':'winter-metal-dry-earth-context',observedContext:true,openConditions:moist?['effective-water-aggravation','effective-warming-context']:['effective-warming-context','effective-dry-earth-context'],actualEffect:null});
 }
 // Ren's Geng commentary names spring/summer and the same earth classes.
 // Only the literal visible Geng is reviewed, not all metal slots.
 if(['spring','summer'].includes(season))for(const position of positions.filter(p=>saju.pillars[p]?.stem==='경'))for(const b of branches.filter(b=>b.earthMoistureClass)){
  const moist=b.earthMoistureClass==='wet-earth';
  climateMotifs.push({id:key('geng-spring-summer',position,b.position),source:stemSource,scope:'visible-geng-season',position:b.position,subject:'visible:'+position,motif:moist?'moist-earth-generation-context':'dry-earth-brittleness-context',observedContext:true,openConditions:[moist?'effective-earth-generation':'effective-metal-injury'],actualEffect:null});
 }
 const reviews=[];
 for(const [id,c] of candidates){
  const participants=c.participants.map(position=>{
   const b=branches.find(x=>x.position===position),a=actors.get('visible:'+position);
   if(!b||!a)throw Error('candidate participant');
   const related=branches.flatMap(x=>x.slots.filter(s=>s.element===a.element).map(s=>({slotId:s.id,position:x.position,branch:x.branch,earthMoistureClass:x.earthMoistureClass,match:s.stem===saju.pillars[position].stem?'exact-stem':'same-element',role:s.role,state:s.state,actualAccess:null})));
   return {occurrenceId:a.occurrenceId,element:a.element,ownBranch:b.branch,ownBranchMoistureClass:b.earthMoistureClass,matchingSlots:related,actualRetention:null};
  });
  const water=participants.find(p=>p.element==='water');
  // Case analogy only: record the contextual distinction discussed for
  // Wu-Gui in Guan Sha. Never apply the author's verdict to another chart.
  const analogy=c.target==='fire'&&water&&season==='summer'?{
   source:caseSource,scope:'summer-wugui-case-analogy-not-rule',waterParticipantId:water.occurrenceId,ownBranch:water.ownBranch,
   ownBranchMotif:water.ownBranch==='축'?'chou-moist-earth-context':water.ownBranch==='사'?'si-fire-context':'other-branch-context',
   openConditions:['effective-fire-excess','effective-local-metal-supply','effective-water-retention'],actualRetention:null,actualTransformation:null}:null;
  reviews.push({candidateId:id,target:c.target,participants,motifRefs:climateMotifs.filter(m=>m.scope==='day-master-season'||participants.some(p=>p.occurrenceId===m.subject)).map(m=>m.id),caseAnalogy:analogy,actualTransformation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,monthBranch:natal.month.branch,season,dayElement:day,branches,climateMotifs,reviews,limitations:['source-descriptors-not-physical-measurements','season-not-actual-excess','hidden-role-unchanged','case-analogy-not-inference','no-effective-access-or-climate-judgment']};
}
