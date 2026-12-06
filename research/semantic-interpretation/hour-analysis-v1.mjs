// Research-only composition; the existing individual result contracts stay intact.
import {collectHourProjections} from './hour-scenarios-v1.mjs';
import {projectHourSensitivityScenario,finishHourSensitivity} from './hour-sensitivity-v1.mjs';
import {projectHourInterpretationScenario,finishHourInterpretation} from './hour-interpretation-v1.mjs';
import {projectHourWitnessScenario,finishHourWitness} from './hour-witness-v1.mjs';
import {finishHourRescueCoverage} from './hour-rescue-coverage-v1.mjs';
import {projectHourJointScenario,finishHourJointCoverage} from './hour-joint-coverage-v1.mjs';
const projectors={sensitivity:projectHourSensitivityScenario,interpretation:projectHourInterpretationScenario,witness:projectHourWitnessScenario,jointCoverage:projectHourJointScenario};
const finishers={sensitivity:finishHourSensitivity,interpretation:finishHourInterpretation,witness:finishHourWitness,jointCoverage:finishHourJointCoverage};
const names=['sensitivity','interpretation','witness','rescueCoverage','jointCoverage'];
export function analyzeHourBundleResearch({saju,birthBasis,modules=names}={}){
 if(!Array.isArray(modules)||!modules.length||new Set(modules).size!==modules.length||[...modules].some(id=>!names.includes(id)))throw new Error('Invalid hour research modules');
 const requested=new Set(modules),needed=id=>requested.has(id)||id==='witness'&&requested.has('rescueCoverage');
 const {projections,execution}=collectHourProjections({saju,birthBasis},Object.fromEntries(Object.entries(projectors).filter(([id])=>needed(id))),requested.has('interpretation'));
 const results={};
 const witness=needed('witness')?finishHourWitness(projections.witness):null;
 for(const id of names)if(requested.has(id)){
  // Rescue summary references witness identities; do not alias mutable results.
  results[id]=id==='rescueCoverage'?structuredClone(finishHourRescueCoverage(witness)):id==='witness'?witness:finishers[id](projections[id]);
 }
 return {version:'hour-analysis-research-v1',scope:'fixed-three-pillar-structural-completions',results,execution,selectionAuthority:false,effective:null};
}
