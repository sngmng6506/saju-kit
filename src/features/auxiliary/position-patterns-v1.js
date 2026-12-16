import {validateNatalPillars,tenGodForStem} from '../../core/natal.js';
import {branchElement,elementRelation,stemInfo} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {listFunctionalPatterns} from './functional-patterns-v1.js';

export const POSITION_PATTERNS_VERSION='position-patterns-v1-preview';
const POS=['year','month','day','hour'];
const LABEL={year:'년주',month:'월주',day:'일주',hour:'시주'};
const copy=structuredClone;
const isSame=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);

// Surface means exactly one glyph per stem and branch. The branch's
// representative ten god uses the existing principal-qi convention, not
// the union of residual/middle/principal hidden occurrences.
export function buildPositionInventory(p){
 const rows=[];
 for(const position of POS){
  const q=p[position];if(!q)continue;
  const stem=q.stem,tenGod=tenGodForStem(p.day.stem,stem);
  const visible={id:'visible:'+position,position,layer:'visible',glyph:stem,stem,element:stemInfo(stem).element,tenGod,dayReference:position==='day'};
  const hidden=getHiddenStems(q.branch).map(h=>({id:'hidden:'+position+':'+h.stem,position,layer:'hidden',glyph:h.stem,stem:h.stem,element:h.element,tenGod:tenGodForStem(p.day.stem,h.stem),hiddenRole:h.role,dayReference:false}));
  const principal=hidden.find(h=>h.hiddenRole==='principal');
  const element=branchElement(q.branch);
  if(!principal||principal.element!==element)throw Error('branch representative mismatch');
  const branch={id:'surface:branch:'+position,position,layer:'branch',glyph:q.branch,stem:principal.stem,element,tenGod:principal.tenGod,dayReference:false};
  rows.push({visible,hidden,branch,principalId:principal.id});
 }
 return rows;
}
const measure=(rows,anchor)=>({
 elementCount:rows.filter(a=>a.element===anchor.element).length,
 sameElementIds:rows.filter(a=>a.element===anchor.element).map(a=>a.id),
 tenGodCount:rows.filter(a=>a.tenGod===anchor.tenGod).length,
 sameTenGodIds:rows.filter(a=>a.tenGod===anchor.tenGod).map(a=>a.id),
 elementUnique:rows.filter(a=>a.element===anchor.element).length===1,
 tenGodUnique:rows.filter(a=>a.tenGod===anchor.tenGod).length===1
});
const ROLE_DEPTH={middle:'hidden-middle',residual:'hidden-residual'};
const TIER_ORDER=['surface','hidden-middle','hidden-residual'];
// Layer reading of the same-element occurrences around the hour stem.
// 투출(another visible stem), 표면 지지(branch principal) and 잠장(middle/
// residual) are kept apart: only a visible stem is read as a transparent
// repetition; branch and hidden occurrences carry both a root reading and
// a repetition-candidate reading, whose net effect stays undetermined.
function layerReading(rows,anchor){
 const occurrences=[];
 for(const r of rows){
  const position=r.visible.position,ownPillar=position==='hour',monthBranch=position==='month';
  const base=a=>({id:a.id,position,glyph:a.glyph,tenGod:a.tenGod,
   relationToAnchor:a.tenGod===anchor.tenGod?'same-ten-god':'same-element-other-polarity'});
  if(!ownPillar&&r.visible.element===anchor.element)occurrences.push({...base(r.visible),layer:'visible',
   dayReference:r.visible.dayReference,reading:'transparent-repetition',readings:['transparent-repetition']});
  if(r.branch.element===anchor.element)occurrences.push({...base(r.branch),nativeActorId:r.principalId,layer:'branch',hiddenRole:'principal',
   depth:'surface',ownPillar,monthBranch,reading:'surface-root',readings:['anchor-root','repetition-candidate']});
  for(const h of r.hidden)if(h.hiddenRole!=='principal'&&h.element===anchor.element)occurrences.push({...base(h),layer:'hidden',hiddenRole:h.hiddenRole,
   depth:ROLE_DEPTH[h.hiddenRole],ownPillar,monthBranch,reading:'hidden-root',readings:['anchor-root','repetition-candidate']});
 }
 const ids=f=>occurrences.filter(f).map(o=>o.id);
 const stems=ids(o=>o.layer==='visible'),branches=ids(o=>o.layer==='branch'),hidden=ids(o=>o.layer==='hidden');
 const roots=occurrences.filter(o=>o.layer!=='visible');
 const tier=stems.length?'stem-repeated':branches.length?'stem-unique-branch-present':hidden.length?'surface-unique-hidden-present':'unique-all-layers';
 return {tier,occurrences,
  layers:{transparentStems:stems,surfaceBranches:branches,hiddenOnly:hidden},
  roots:{ownPillar:roots.filter(o=>o.ownPillar).map(o=>o.id),monthBranch:roots.filter(o=>o.monthBranch).map(o=>o.id),
   strongestDepth:roots.length?TIER_ORDER.find(t=>roots.some(o=>o.depth===t)):null},
  mixedPolarityIds:ids(o=>o.relationToAnchor==='same-element-other-polarity'),
  sameTenGodIds:ids(o=>o.relationToAnchor==='same-ten-god'),
  effectiveForce:null};
}
function hourSingle(rows,completeHour){
 const base={id:'hour-single-element',scope:'editorial-generalized-hour-stem-single-element-screen',actualFormation:null,actualOutcome:null};
 if(!completeHour)return {...base,status:'undetermined',label:'시상일위 구조',anchor:null,visibleStems:null,surfaceEight:null,expandedOccurrences:null,classicalNameContext:null,layerReading:null};
 const anchor=rows.find(r=>r.visible.position==='hour').visible;
 const stems=rows.map(r=>r.visible),surface=rows.flatMap(r=>[r.visible,r.branch]),expanded=rows.flatMap(r=>[r.visible,...r.hidden]);
 const surfaceEight=measure(surface,anchor);
 // Only these two names have the separate historical family context.
 // The generalized screen is not a textual claim for other ten gods.
 const classicalNameContext=anchor.tenGod==='편관'?'시상일위귀격':anchor.tenGod==='편재'?'시상편재격':null;
 return {...base,status:surfaceEight.elementUnique?'structural-match':'not-matched',
  label:'시상일위 '+anchor.tenGod+' 구조',anchor:copy(anchor),visibleStems:measure(stems,anchor),surfaceEight,expandedOccurrences:measure(expanded,anchor),classicalNameContext,
  layerReading:layerReading(rows,anchor)};
}
function matches(rule,a,b){
 const assigned=[a,b];
 if(!assigned.every((v,i)=>rule.roles[i].includes(v.tenGod)))return false;
 return rule.edges.every(([from,to,kind])=>{
  const r=elementRelation(assigned[from].element,assigned[to].element);
  return r.type===kind&&r.direction==='left-to-right';
 });
}
function pairing(rule,actors){
 return actors.flatMap(a=>actors.filter(b=>b.id!==a.id&&matches(rule,a,b)).map(b=>[a,b]));
}
// A hidden-only pair is as deep as its deepest hidden participant. Within
// one pillar such a pair always includes middle or residual qi, because
// the stem plus the principal qi is already the surface pair.
const witnessDepth=pair=>pair.some(a=>a.hiddenRole==='residual')?'hidden-residual':'hidden-middle';
function projectedWitness(pair,source,surface){
 const ids=pair.map(a=>a.nativeActorId??a.id);
 const nativeWitnessIndices=(source?.witnesses??[]).flatMap((w,i)=>isSame(w.participantIds,ids)?[i]:[]);
 return {visibility:surface?'surface':'hidden-only',depth:surface?'surface':witnessDepth(pair),participants:pair.map(a=>({id:a.id,nativeActorId:a.nativeActorId??a.id,glyph:a.glyph,tenGod:a.tenGod,element:a.element,layer:a.layer,...(a.hiddenRole?{hiddenRole:a.hiddenRole}:{})})),
  nativeWitnessIndices,actualEffect:null};
}
function localPatterns(rows,functional){
 const rules=listFunctionalPatterns().filter(r=>r.roles.length===2);
 const sources=new Map((functional?.patterns??[]).map(r=>[r.id,r]));
 const patterns=[];
 for(const row of rows){
  const position=row.visible.position;
  // The day stem defines the reference, not a second independent peer
  // occurrence. The existing functional inventory excludes it.
  const visible=position==='day'?[]:[row.visible];
  const surface=visible.length?[row.visible,{...row.branch,nativeActorId:row.principalId}]:[row.branch];
  const expanded=[...visible,...row.hidden];
  for(const rule of rules){
   const source=sources.get(rule.id);
   const surfacePairs=pairing(rule,surface);
   const keys=surfacePairs.map(pair=>pair.map(a=>a.nativeActorId??a.id));
   const hiddenPairs=pairing(rule,expanded).filter(pair=>!keys.some(k=>isSame(k,pair.map(a=>a.id))));
   if(!surfacePairs.length&&!hiddenPairs.length)continue;
   const witnesses=[...surfacePairs.map(pair=>projectedWitness(pair,source,true)),...hiddenPairs.map(pair=>projectedWitness(pair,source,false))];
   const nativeLinked=witnesses.some(w=>w.nativeWitnessIndices.length);
   const strongestDepth=TIER_ORDER.find(t=>witnesses.some(w=>w.depth===t));
   patterns.push({id:position+':'+rule.id,position,label:LABEL[position]+' '+rule.name,patternId:rule.id,
    visibility:surfacePairs.length?'surface':'hidden-only',strongestDepth,hiddenSupplement:!!(surfacePairs.length&&hiddenPairs.length),status:nativeLinked?'native-route-linked':'structural-match',
    sourcePatternStatus:source?.status??null,scope:'same-pillar-structural-role-pair',witnesses,unresolved:copy(rule.unresolved),actualFormation:null,actualOutcome:null});
  }
 }
 // Put directly visible combinations before hidden-only context for readers.
 // Surface first; within hidden-only context, middle precedes residual qi.
 return patterns.sort((a,b)=>TIER_ORDER.indexOf(a.strongestDepth)-TIER_ORDER.indexOf(b.strongestDepth));
}
function layerSummary(patterns){
 const by=t=>patterns.filter(p=>p.strongestDepth===t).map(p=>p.id);
 return {surface:by('surface'),hiddenMiddle:by('hidden-middle'),hiddenResidual:by('hidden-residual'),
  surfaceWithHiddenSupplement:patterns.filter(p=>p.hiddenSupplement).map(p=>p.id),independentEvidence:false};
}
// This additive presentation layer never changes the source catalog,
// native evidence, ordinary/special judgment or use-element selection.
export function projectPositionPatterns(chart,{birthBasis,functional}){
 const p=validateNatalPillars(chart),completeHour=!!p.hour;
 const base={version:POSITION_PATTERNS_VERSION,completeHour,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['eight-visible-glyphs-not-weighted-strength','branch-ten-god-is-principal-representative','expanded-occurrences-do-not-double-count-branch','generalized-hour-screen-not-classical-formation','same-pillar-role-pair-not-effective-action','native-witness-links-require-exact-actor-order','shared-evidence-not-independent-confirmation','no-personal-outcome','hidden-depth-is-ordinal-not-weighted','root-and-repetition-readings-unresolved']};
 if(birthBasis!=='verified-chart')return {...base,status:'restricted',surfaceInventory:[],hourSingleElement:null,pillarPatterns:[],layerSummary:null};
 const rows=buildPositionInventory(p),surfaceInventory=rows.flatMap(r=>[copy(r.visible),{...copy(r.branch),nativeActorId:r.principalId}]);
 const pillarPatterns=localPatterns(rows,functional);
 return {...base,status:completeHour?'diagnostic':'partial',surfaceInventory,hourSingleElement:hourSingle(rows,completeHour),pillarPatterns,layerSummary:layerSummary(pillarPatterns)};
}
