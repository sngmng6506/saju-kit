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
function inventory(p){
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
function hourSingle(rows,completeHour){
 const base={id:'hour-single-element',scope:'editorial-generalized-hour-stem-single-element-screen',actualFormation:null,actualOutcome:null};
 if(!completeHour)return {...base,status:'undetermined',label:'시상일위 구조',anchor:null,visibleStems:null,surfaceEight:null,expandedOccurrences:null,classicalNameContext:null};
 const anchor=rows.find(r=>r.visible.position==='hour').visible;
 const stems=rows.map(r=>r.visible),surface=rows.flatMap(r=>[r.visible,r.branch]),expanded=rows.flatMap(r=>[r.visible,...r.hidden]);
 const surfaceEight=measure(surface,anchor);
 // Only these two names have the separate historical family context.
 // The generalized screen is not a textual claim for other ten gods.
 const classicalNameContext=anchor.tenGod==='편관'?'시상일위귀격':anchor.tenGod==='편재'?'시상편재격':null;
 return {...base,status:surfaceEight.elementUnique?'structural-match':'not-matched',
  label:'시상일위 '+anchor.tenGod+' 구조',anchor:copy(anchor),visibleStems:measure(stems,anchor),surfaceEight,expandedOccurrences:measure(expanded,anchor),classicalNameContext};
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
function projectedWitness(pair,source,surface){
 const ids=pair.map(a=>a.nativeActorId??a.id);
 const nativeWitnessIndices=(source?.witnesses??[]).flatMap((w,i)=>isSame(w.participantIds,ids)?[i]:[]);
 return {visibility:surface?'surface':'hidden-only',participants:pair.map(a=>({id:a.id,nativeActorId:a.nativeActorId??a.id,glyph:a.glyph,tenGod:a.tenGod,element:a.element,layer:a.layer,...(a.hiddenRole?{hiddenRole:a.hiddenRole}:{})})),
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
   patterns.push({id:position+':'+rule.id,position,label:LABEL[position]+' '+rule.name,patternId:rule.id,
    visibility:surfacePairs.length?'surface':'hidden-only',status:nativeLinked?'native-route-linked':'structural-match',
    sourcePatternStatus:source?.status??null,scope:'same-pillar-structural-role-pair',witnesses,unresolved:copy(rule.unresolved),actualFormation:null,actualOutcome:null});
  }
 }
 // Put directly visible combinations before hidden-only context for readers.
 return patterns.sort((a,b)=>Number(b.visibility==='surface')-Number(a.visibility==='surface'));
}
// This additive presentation layer never changes the source catalog,
// native evidence, ordinary/special judgment or use-element selection.
export function projectPositionPatterns(chart,{birthBasis,functional}){
 const p=validateNatalPillars(chart),completeHour=!!p.hour;
 const base={version:POSITION_PATTERNS_VERSION,completeHour,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['eight-visible-glyphs-not-weighted-strength','branch-ten-god-is-principal-representative','expanded-occurrences-do-not-double-count-branch','generalized-hour-screen-not-classical-formation','same-pillar-role-pair-not-effective-action','native-witness-links-require-exact-actor-order','shared-evidence-not-independent-confirmation','no-personal-outcome']};
 if(birthBasis!=='verified-chart')return {...base,status:'restricted',surfaceInventory:[],hourSingleElement:null,pillarPatterns:[]};
 const rows=inventory(p),surfaceInventory=rows.flatMap(r=>[copy(r.visible),{...copy(r.branch),nativeActorId:r.principalId}]);
 return {...base,status:completeHour?'diagnostic':'partial',surfaceInventory,hourSingleElement:hourSingle(rows,completeHour),pillarPatterns:localPatterns(rows,functional)};
}
