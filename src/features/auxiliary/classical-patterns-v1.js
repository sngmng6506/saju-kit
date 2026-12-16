import {SajuError} from '../../core/error.js';
import {prepareChartKnowledge,CHART_KNOWLEDGE_VERSION} from '../interpretation/chart-knowledge-v12.js';
import {projectNamedPatterns} from './named-patterns-v1.js';
import {projectSeasonalStemPatterns} from './seasonal-stem-patterns-v1.js';
import {projectWholeChartPatterns} from './whole-chart-patterns-v1.js';
import {projectFunctionalPatterns} from './functional-patterns-v1.js';
import {projectPositionPatterns} from './position-patterns-v1.js';
import {projectStructureContrast} from './structure-contrast-v1.js';
import {projectTenGodNarrative} from './ten-god-narrative-v1.js';
import {listPatternLiterature,PATTERN_LITERATURE_VERSION} from './pattern-literature-v1.js';

export const CLASSICAL_PATTERNS_VERSION='classical-patterns-v1-preview';
const families=['named','seasonal','whole-chart','functional'];
const states=['structural-match','native-route-linked','review-candidate','undetermined','not-matched'];
const shared={name:'name',hanja:'hanja',source:'legacySource',notation:'legacyNotation',traditionalMeaning:'legacyMeaning',imagery:'imagery'};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const error=()=>new SajuError('classical-pattern-result','명리 조합 통합 결과의 버전과 참조를 확인해 주세요.');
function presentation(family,row,literature){
 const level=row.status==='native-route-linked'?'native-route-review':
 row.status==='structural-match'?(family==='functional'?'coexistence-only':'observed-structure'):
 row.status==='review-candidate'?'partial-structure-review':row.status==='undetermined'?'pending':'not-observed';
 return {...literature.display,level,nativeStates:[...new Set((row.witnesses??[]).flatMap(w=>w.routeRefs.map(r=>r.state)))].sort(),
  mayDescribeObservedStructure:['observed-structure','coexistence-only','native-route-review'].includes(level),
  mayDescribeHistoricalEvaluation:true,mayClaimFormation:false,mayClaimPersonalOutcome:false};
}
export function analyzeClassicalPatterns(input){
 if(!input||input.policy!==CLASSICAL_PATTERNS_VERSION||!input.birth||!['verified-chart','provisional-chart'].includes(input.birthBasis)||
 (input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean')||
 (input.format!==undefined&&!['compact','full'].includes(input.format))||input.target!==undefined||input.targets!==undefined)
 throw new SajuError('classical-pattern-input','명리 조합 통합 정책과 출생 근거, 출력 형식을 확인해 주세요.');
 return projectClassicalPatterns(prepareChartKnowledge({...input,policy:CHART_KNOWLEDGE_VERSION},{captureCompound:true}),input);
}
// Only trusted request-local preparation; never accepted from public input.
export function projectClassicalPatterns(prepared,input){
 const options={birthBasis:input.birthBasis,includeNonMatches:true};
 const chart=prepared.saju;
 const modules=[projectNamedPatterns(chart,options),projectSeasonalStemPatterns(chart,options),projectWholeChartPatterns(chart,options),projectFunctionalPatterns(prepared,options)];
 const literature=new Map(listPatternLiterature().map(x=>[x.id,x]));
 const patterns=modules.flatMap((m,i)=>m.patterns.map(row=>{
  const l=literature.get(row.id),family=families[i];
  if(!l||l.family!==family)throw Error('classical pattern literature binding');
  return {id:row.id,family,status:row.status,analysis:row,literature:l,presentation:presentation(family,row,l),actualFormation:null};
 }));
 if(new Set(patterns.map(r=>r.id)).size!==patterns.length||modules.some(m=>m.status!==modules[0].status||m.completeHour!==modules[0].completeHour))throw Error('classical pattern module binding');
 const restricted=modules[0].status==='restricted';
 if(!restricted&&patterns.length!==literature.size)throw Error('classical pattern coverage');
 const shown=input.includeNonMatches?patterns:patterns.filter(r=>r.status!=='not-matched');
 const ids=new Set(shown.map(x=>x.id));
 const counts=Object.fromEntries(states.map(s=>[s,patterns.filter(r=>r.status===s).length]));
 const links=[
  ...modules[2].links.map(l=>({kind:l.kind,patternIds:[l.from,l.to],independentEvidence:false})),
  ...modules[3].links.map(l=>({kind:'shared-native-route',patternIds:l.patternIds,routeKey:l.routeKey,independentEvidence:false})),
  ...[['gang-hwi-sang-yeong','cheon-hwa-ji-yun'],['wealth-generates-killing','wealth-supplies-insufficient-killing']].filter(pair=>pair.every(id=>ids.has(id))&&pair.every(id=>shown.find(r=>r.id===id).status!=='not-matched')).map(patternIds=>({kind:'related-not-equivalent',patternIds,independentEvidence:false}))
 ].filter(l=>l.patternIds.every(id=>ids.has(id)));
 const positionPatterns=projectPositionPatterns(chart,{birthBasis:input.birthBasis,functional:modules[3]});
 const structureContrast=projectStructureContrast(prepared,{birthBasis:input.birthBasis,functional:modules[3],positionPatterns});
 const tenGodNarrative=projectTenGodNarrative(structureContrast);
 const full={version:CLASSICAL_PATTERNS_VERSION,literatureVersion:PATTERN_LITERATURE_VERSION,format:'full',status:modules[0].status,completeHour:modules[0].completeHour,
  chart:restricted?null:{pillars:structuredClone(chart.pillars)},catalogSize:literature.size,summary:{evaluated:patterns.length,returned:shown.length,counts},
  modules:Object.fromEntries(modules.map((m,i)=>[families[i],{version:m.version,status:m.status,catalogSize:m.catalogSize,limitations:m.limitations}])),
  nativeScope:modules[3].nativeScope,actors:modules[3].actors,patterns:shown,links,positionPatterns,structureContrast,tenGodNarrative,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['independent-source-scoped-screens','no-formation-or-personal-outcome-confirmation','shared-evidence-not-independent-confirmation','coexistence-not-effective-action','literature-review-not-full-rule-verification','related-names-not-equivalent']};
 return input.format==='full'?full:compact(full);
}
// Exact duplicate fields may be restored from the same envelope only.
function compact(full){
 const routeDictionary=[],index=new Map();
 const routeRef=r=>{const k=JSON.stringify(r);if(!index.has(k)){index.set(k,routeDictionary.length);routeDictionary.push(r);}return index.get(k);};
 const patterns=full.patterns.map(row=>{
  const analysis={...row.analysis},sharedFields=[];
  for(const [k,l] of Object.entries(shared))if(Object.hasOwn(analysis,k)&&equal(analysis[k],row.literature[l])){sharedFields.push(k);delete analysis[k];}
  if(row.family==='functional')analysis.witnesses=analysis.witnesses.map(({routeRefs,...w})=>({...w,routeRefIndices:routeRefs.map(routeRef)}));
  return {...row,analysis,sharedFields};
 });
 return {...full,format:'compact',patterns,routeDictionary};
}
export function expandClassicalPatterns(result){
 if(!result||result.version!==CLASSICAL_PATTERNS_VERSION||result.literatureVersion!==PATTERN_LITERATURE_VERSION||!['compact','full'].includes(result.format)||!Array.isArray(result.patterns))throw error();
 const out=structuredClone(result);
 if(out.format==='full')return out;
 if(!Array.isArray(out.routeDictionary))throw error();
 const {routeDictionary,...base}=out;
 const patterns=out.patterns.map(row=>{
  const {sharedFields,...rest}=row;
  if(!row.analysis||!row.literature||row.id!==row.literature.id||row.family!==row.literature.family||!Array.isArray(sharedFields)||new Set(sharedFields).size!==sharedFields.length)throw error();
  for(const k of sharedFields){
   if(!Object.hasOwn(shared,k)||Object.hasOwn(row.analysis,k)||!Object.hasOwn(row.literature,shared[k]))throw error();
   row.analysis[k]=structuredClone(row.literature[shared[k]]);
  }
  if(row.family==='functional'){
   if(!Array.isArray(row.analysis.witnesses))throw error();
   row.analysis.witnesses=row.analysis.witnesses.map(w=>{
    const {routeRefIndices,...r}=w;
    if(Object.hasOwn(w,'routeRefs')||!Array.isArray(routeRefIndices)||routeRefIndices.some(i=>!Number.isInteger(i)||i<0||i>=routeDictionary.length))throw error();
    return {...r,routeRefs:routeRefIndices.map(i=>structuredClone(routeDictionary[i]))};
   });
  }
  return rest;
 });
 return {...base,format:'full',patterns};
}
