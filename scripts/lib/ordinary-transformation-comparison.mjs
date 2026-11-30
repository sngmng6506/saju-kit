// H6-B: actual ordinary policies run only on original chart. No overlay injection.
import {reviewTransformationInterpretation} from './transformation-interpretation.mjs';
import {analyzeMultiaxisStrengthV4,MULTIAXIS_V4_VERSION} from '../../src/features/strength/season-robustness.js';
import {buildSynthesisBundle,USEFUL_ELEMENT_SYNTHESIS_VERSION} from '../../src/features/useful-element/synthesis.js';
export function compareOrdinaryAndTransformation({saju,birthBasis,maxScenarios}={}){
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw Error('explicit birthBasis required');
 const research=reviewTransformationInterpretation(saju,{maxScenarios});
 const original={pillars:research.views.original.pillars};
 const args={saju:original,birthBasis};
 const strength=analyzeMultiaxisStrengthV4({...args,policy:MULTIAXIS_V4_VERSION});
 // Chart-only baseline: birth-dependent climate/command details unavailable.
 const bundle=buildSynthesisBundle({...args,policy:USEFUL_ELEMENT_SYNTHESIS_VERSION});
 return {version:'ordinary-transformation-comparison-v1',birthBasis,baselineScope:'original-chart-only-no-birth-time-policy',
  ordinary:{strength,pattern:bundle.pattern,usefulElement:bundle.result},research,
  overlayPolicyRecomputed:false,selectedScenario:null,selectionAuthority:false};
}
