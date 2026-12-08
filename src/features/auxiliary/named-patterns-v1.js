import {getSaju} from '../../core/calendar.js';
import {validateNatalPillars} from '../../core/natal.js';
import {stemInfo,branchElement} from '../../core/elements.js';
import {SajuError} from '../../core/error.js';
import {NAMED_PATTERNS_VERSION,listNamedPatterns} from './named-pattern-catalog-v1.js';

const positions=['year','month','day','hour'];
// Surface occurrences are evidence, not effective strength or formation.
function evaluate(c,p){
 const scope=c.position?[c.position]:positions;
 const witnesses=scope.flatMap(position=>{
  const q=p[position];if(!q)return [];
  const layers=c.kind==='element'?[['stem',stemInfo(q.stem).element],['branch',branchElement(q.branch)]]:
   [[c.kind,q[c.kind==='pillar'?'text':c.kind]]];
  return layers.filter(([,value])=>c.values.includes(value)).map(([field,value])=>({position,field,value}));
 });
 return {id:c.id,...(c.expect?{expect:c.expect}:{}),state:witnesses.length?'observed':scope.some(position=>!p[position])?'unknown':'absent',witnesses};
}
export function analyzeNamedPatterns(input){
 if(!input||input.policy!==NAMED_PATTERNS_VERSION||!input.birth||
 !['verified-chart','provisional-chart'].includes(input.birthBasis)||
 (input.includeNonMatches!==undefined&&typeof input.includeNonMatches!=='boolean'))
  throw new SajuError('named-pattern-input','명리 조합 정책 및 출생 근거를 확인해 주세요.');
 const chart=getSaju(input.birth);
 return projectNamedPatterns(chart,input);
}
// Internal only: caller owns the request-local chart.
export function projectNamedPatterns(chart,input){
 return projectNamedPatternCatalog(chart,input,listNamedPatterns(),NAMED_PATTERNS_VERSION);
}
// Shared internal screen; policies own independent catalogs.
export function projectNamedPatternCatalog(chart,input,catalog,version){
 const p=validateNatalPillars(chart);
 const base={version,completeHour:!!p.hour,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['surface-occurrence-screen-only','source-variants-incomplete','editorial-labels-not-classical-headings','context-presence-not-effective-obstruction','no-formation-or-auspiciousness-confirmation']};
 if(input.birthBasis==='provisional-chart')return {...base,status:'restricted',patterns:[],catalogSize:catalog.length};
 const patterns=catalog.map(r=>{
  const variants=r.variants.map(v=>{
   const required=v.required.map(c=>evaluate(c,p)),context=v.context.map(c=>evaluate(c,p));
   const status=required.some(c=>c.state!=='unknown'&&c.state!==(c.expect??'observed'))?'not-matched':required.some(c=>c.state==='unknown')?'undetermined':'structural-match';
   return {id:v.id,status,required,context,unresolved:[...v.unresolved],actualFormation:null};
  });
  const status=variants.some(v=>v.status==='structural-match')?'structural-match':variants.some(v=>v.status==='undetermined')?'undetermined':'not-matched';
  return {...r,variants,status,actualFormation:null};
 });
 return {...base,status:p.hour?'diagnostic':'partial',catalogSize:catalog.length,patterns:input.includeNonMatches?patterns:patterns.filter(r=>r.status!=='not-matched')};
}
