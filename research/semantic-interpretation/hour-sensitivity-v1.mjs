// Research-only fixed-three-pillar completion sensitivity. Counts are not probabilities.
import {hourPillar} from '../../src/core/calendar.js';
import {validateNatalPillars} from '../../src/core/natal.js';
import {analyzePatternOutcomeV10,PATTERN_OUTCOME_V10_VERSION} from '../../src/index.js';

const hours=Array.from({length:12},(_,i)=>i*2);
const key=x=>JSON.stringify(x);
const fail=()=>{throw new Error('Incomplete or invalid hour sensitivity evidence');};
const fields=['foodStatus','mediationStatus','weakDayMediationStatus','interferenceStatus','simultaneousStatus','preferenceHypothesis'];

function inventory(pillars){
 const partial=pillars.hour===null;
 const r=analyzePatternOutcomeV10({saju:{pillars},birthBasis:'verified-chart',policy:PATTERN_OUTCOME_V10_VERSION});
 const e=r.efficacyReview,m=e?.mechanismReview;
 if(e?.status!==(partial?'partial':'diagnostic')||e.selectionAuthority!==false||e.effective!==null||m?.groundedSupply?.status!==e.status)fail();
 // Occurrence IDs alone are not cross-chart identities: visible:hour can
 // represent a different stem in each completion. Include its owning pillar.
 const actors=new Map(m.roleCapacity.occurrences.map(a=>[a.id,a]));
 const actor=id=>{
  const a=actors.get(id),p=pillars[a?.position];
  if(!a||!p)fail();
  return [id,p.stem,p.branch];
 };
 const actions=new Map(),comparisons=new Map();
 const put=(map,identity,context)=>{const id=key(identity);if(map.has(id))fail();map.set(id,{identity,context});};
 for(const a of m.groundedSupply.actions){
  if(a.effective!==null||a.selectionAuthority!==false||!Array.isArray(a.contextBlockers))fail();
  put(actions,[actor(a.from),actor(a.to),a.kind],{sourceBasis:a.sourceBasis,targetAccess:a.targetAccess,
   contextBlockers:[...a.contextBlockers].sort(),relativeProfile:a.relativeProfile,generationScreen:a.generationScreen});
 }
 for(const c of m.candidates){
  const s=c.rolePriority.killingStrategies;
  if(s.selectionAuthority!==false||s.effectConfirmed!==null||!['diagnostic','partial','out-of-scope'].includes(s.status))fail();
  const foods=new Map(s.food.map(f=>[key([f.route.ruleId,f.route.witnessId]),f]));
  const paths=new Map(s.mediation.map(p=>[p.id,p]));
  for(const x of s.comparisons){
   const f=foods.get(key([x.foodRoute.ruleId,x.foodRoute.witnessId])),p=paths.get(x.mediationContextId);
   if(!f||!p||x.effectConfirmed!==null||x.preferredStrategy!==null)fail();
   put(comparisons,[c.candidateId,actor(f.foodId),actor(p.resourceId),actor(x.killingId),actor(x.dayId)],
    {...Object.fromEntries(fields.map(k=>[k,x[k]])),crossContactStatus:x.crossContact?.status??null});
  }
 }
 return {actions,comparisons};
}

function summarize(partial,complete){
 const ids=new Set([...partial.keys(),...complete.flatMap(m=>[...m.keys()])]);
 return [...ids].map(id=>{
  const variants=new Map(),missingBranches=[];
  for(let i=0;i<complete.length;i++){
   const row=complete[i].get(id),branch=hours[i]/2;
   if(!row){missingBranches.push(branch);continue;}
   const k=key(row.context);
   if(!variants.has(k))variants.set(k,{context:row.context,branchIndices:[]});
   variants.get(k).branchIndices.push(branch);
  }
  const observedCount=12-missingBranches.length;
  return {identity:JSON.parse(id),partialObserved:partial.has(id),partialContext:partial.get(id)?.context??null,
   observedCount,missingBranchIndices:missingBranches,variants:[...variants.values()],
   presence:observedCount===12?'all-completions':observedCount===0?'partial-only':'some-completions',
   contextInvariant:observedCount===12?variants.size===1:null,effective:null,selectionAuthority:false};
 });
}

// Caller must establish the three pillars independently of the missing time.
// No date, civil time, calendar boundary, inferred birth time or real efficacy.
export function analyzeHourSensitivityResearch({saju,birthBasis}={}){
 const pillars=validateNatalPillars(saju);
 if(pillars.hour!==null||birthBasis!=='verified-chart')throw new Error('Verified fixed three pillars with missing hour required');
 const partial=inventory(pillars);
 const completions=hours.map(h=>hourPillar(pillars.day.stem,h));
 const complete=completions.map(hour=>inventory({...pillars,hour}));
 return {version:'hour-sensitivity-research-v1',scope:'fixed-three-pillar-structural-completions',
  completionBranches:completions.map(h=>h.branch),completionCount:12,
  actions:summarize(partial.actions,complete.map(x=>x.actions)),
  killingComparisons:summarize(partial.comparisons,complete.map(x=>x.comparisons)),
  effective:null,selectionAuthority:false};
}
