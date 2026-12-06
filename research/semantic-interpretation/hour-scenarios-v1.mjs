// Internal research provider: retain projections, not all 13 owner payloads.
import {hourPillar} from '../../src/core/calendar.js';
import {validateNatalPillars} from '../../src/core/natal.js';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
import {buildSynthesisBundle,USEFUL_ELEMENT_SYNTHESIS_VERSION} from '../../src/features/useful-element/synthesis.js';

export function collectHourProjections({saju,birthBasis}={},projectors,includeSynthesis=false){
 const pillars=validateNatalPillars(saju);
 if(pillars.hour!==null||birthBasis!=='verified-chart')throw new Error('Verified fixed three pillars with missing hour required');
 const hours=Array.from({length:12},(_,i)=>hourPillar(pillars.day.stem,i*2));
 const entries=Object.entries(projectors);
 const projections=Object.fromEntries(entries.map(([id])=>[id,{hours,partial:null,complete:[]}]));
 const execution={patternBuilds:0,synthesisBuilds:0};
 for(const hour of [null,...hours]){
  const chart={...pillars,hour},args={saju:{pillars:chart},birthBasis};
  const {pattern,result}=includeSynthesis?buildSynthesisBundle({...args,policy:USEFUL_ELEMENT_SYNTHESIS_VERSION}):
   {pattern:analyzePatternOutcomeV10({...args,policy:PATTERN_OUTCOME_V10_VERSION}),result:null};
  execution.patternBuilds++;
  if(includeSynthesis)execution.synthesisBuilds++;
  for(const [id,project] of entries){
   const row=project(chart,pattern,result),p=projections[id];
   if(hour===null)p.partial=row;else p.complete.push(row);
  }
 }
 return {projections,execution};
}
