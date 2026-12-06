// Research-only projection of the existing joint allocation owner.
import {hourPillar} from '../../src/core/calendar.js';
import {validateNatalPillars} from '../../src/core/natal.js';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';
const key=r=>JSON.stringify([r.ruleId,r.witnessId]);
const fail=()=>{throw new Error('Invalid joint allocation evidence');};
function summarizeSearch(search,threats,supports){
 const a=search.allocationReview;
 if(!a||a.selectionAuthority!==false||a.selectedPlan!==null||a.netEffectConfirmed!==null||a.feasibleCount!==a.samples.length)fail();
 const samples=a.samples.map(p=>{
  if(p.netEffectConfirmed!==null||!supports.some(s=>key(s)===key(p.support))||p.rescues.length!==threats.length)fail();
  const chosen=new Set(p.rescues.map(key)),support=key(p.support);
  if(chosen.size!==threats.length||threats.some(t=>t.alternatives.filter(r=>chosen.has(key(r))).length!==1))fail();
  const groups=p.sharedHelpers.map(h=>{
   const ids=h.refs.map(key),rescueCount=ids.filter(id=>chosen.has(id)).length,supportShared=ids.includes(support);
   if(h.independentSupplyConfirmed!==null||new Set(ids).size!==ids.length||ids.length<2||rescueCount+Number(supportShared)!==ids.length)fail();
   return {helperId:h.id,routeRefs:h.refs.map(r=>({ruleId:r.ruleId,witnessId:r.witnessId})),rescueCount,supportShared,independentSupplyConfirmed:null};
  });
  return {id:p.id,sharedHelpers:groups,sharedRelationCount:p.sharedRelations.length,contactCount:p.contacts.length,
   multiRescueHelperShared:groups.some(h=>h.rescueCount>=2),supportRescueHelperShared:groups.some(h=>h.supportShared&&h.rescueCount>=1),netEffectConfirmed:null};
 });
 const shared=samples.filter(p=>p.multiRescueHelperShared).length;
 return {status:search.status,allocationStatus:a.status,exhaustive:a.exhaustive,stopReason:a.stopReason??null,sampleCount:samples.length,
  multiRescueSharedSampleCount:shared,supportRescueSharedSampleCount:samples.filter(p=>p.supportRescueHelperShared).length,
  multiRescueSharing:!samples.length?'no-allocation-sample':shared===samples.length?(a.exhaustive?'all-enumerated-allocations':'all-observed-samples'):shared?'some-observed-samples':'not-observed-in-samples',
  samples,netEffectConfirmed:null};
}
export function summarizeJointCandidate(j){
 if(j.selectionAuthority!==false||[j.formed,j.broken,j.rescued].some(x=>x!==null)||!['diagnostic','partial','out-of-scope'].includes(j.status))fail();
 const threatCount=j.threats.length,coveredThreatCount=j.threats.filter(t=>t.alternatives.length).length;
 if(j.threats.some(t=>t.resolutionConfirmed!==null||t.residualThreatConfirmed!==null))fail();
 const modes=j.search?{observed:summarizeSearch(j.search.observed,j.threats,j.supports),supportedOnly:summarizeSearch(j.search.supportedOnly,j.threats,j.supports)}:null;
 if((j.status==='out-of-scope')!==(modes===null))fail();
 return {candidateId:j.candidateId,status:j.status,threatCount,coveredThreatCount,supportCount:j.supports.length,
  allThreatsHaveObservedAlternative:threatCount?coveredThreatCount===threatCount:null,modes,selectionAuthority:false,resolutionConfirmed:null};
}
export function analyzeHourJointCoverageResearch({saju,birthBasis}={}){
 const pillars=validateNatalPillars(saju);
 if(pillars.hour!==null||birthBasis!=='verified-chart')throw new Error('Verified fixed three pillars with missing hour required');
 const observe=hour=>{
  const r=analyzePatternOutcomeV10({saju:{pillars:{...pillars,hour}},birthBasis,policy:PATTERN_OUTCOME_V10_VERSION});
  if(r.selectionAuthority!==false||r.integrity?.status!=='consistent')fail();
  return r.efficacyReview.mechanismReview.candidates.map(c=>summarizeJointCandidate(c.joint));
 };
 const hours=Array.from({length:12},(_,i)=>hourPillar(pillars.day.stem,i*2));
 return {version:'hour-joint-coverage-research-v1',scope:'fixed-three-pillar-joint-allocation-samples',partial:observe(null),
  completions:hours.map(hour=>({branch:hour.branch,candidates:observe(hour)})),selectionAuthority:false,resolutionConfirmed:null};
}
