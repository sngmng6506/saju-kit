import {SajuError} from '../../core/error.js';
import {validateNatalPillars} from '../../core/natal.js';
import {analyzeHourBundleResearch} from './hour-analysis-v1.js';
import {summarizeHourBundleResearch} from './hour-summary-v1.js';
export const HOUR_ANALYSIS_VERSION='hour-analysis-v1';
const names=['sensitivity','interpretation','witness','rescueCoverage','jointCoverage'];
export function analyzeHourUncertainty(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new SajuError('hour-analysis-input','시주 분석 입력 객체가 필요합니다.');
 const {saju,birthBasis,policy,detail='summary',modules}=input;
 if(policy!==HOUR_ANALYSIS_VERSION)throw new SajuError('hour-analysis-policy','시주 분석 정책을 명시해야 합니다.');
 if(!['summary','detailed'].includes(detail))throw new SajuError('hour-analysis-detail','지원하지 않는 상세 수준입니다.');
 if(modules!==undefined&&(!Array.isArray(modules)||!modules.length||new Set(modules).size!==modules.length||[...modules].some(id=>!names.includes(id))))throw new SajuError('hour-analysis-modules','올바른 중복 없는 분석 모듈을 지정해야 합니다.');
 const pillars=validateNatalPillars(saju);
 if(pillars.hour!==null||birthBasis!=='verified-chart')throw new SajuError('hour-analysis-scope','확정된 연월일주와 미상 시주가 필요합니다.');
 const chart={pillars:Object.fromEntries(['year','month','day','hour'].map(p=>[p,pillars[p]===null?null:{stem:pillars[p].stem,branch:pillars[p].branch,text:pillars[p].text}]))};
 const bundle=analyzeHourBundleResearch({saju:chart,birthBasis,modules});
 return {version:HOUR_ANALYSIS_VERSION,detail,scope:bundle.scope,result:detail==='summary'?summarizeHourBundleResearch(bundle):bundle,selectionAuthority:false,effective:null,limitations:['fixed-three-pillar-structural-completions','not-civil-time-enumeration','no-inferred-hour-or-probability','no-final-selection-or-prediction']};
}
