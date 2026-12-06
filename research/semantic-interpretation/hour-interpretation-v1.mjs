// Research only: type-level coverage, not occurrence identity or effectiveness.
import {hourPillar} from '../../src/core/calendar.js';
import {validateNatalPillars} from '../../src/core/natal.js';
import {buildSynthesisBundle,USEFUL_ELEMENT_SYNTHESIS_VERSION} from '../../src/features/useful-element/synthesis.js';
const key=x=>JSON.stringify(x);
const sorted=xs=>[...new Set(xs)].sort();
const fail=()=>{throw new Error('Invalid or unavailable interpretation evidence');};
function observe(pillars){
 const {pattern,result}=buildSynthesisBundle({saju:{pillars},birthBasis:'verified-chart',policy:USEFUL_ELEMENT_SYNTHESIS_VERSION});
 const p=pattern.decisionReview.conditionalInterpretation,s=result.selectionReview.conditionalInterpretation;
 const status=pillars.hour===null?'partial':'conditional';
 if(p.status!==status||s.status!==status||p.selectionAuthority!==false||s.selectionAuthority!==false||p.selectedPattern!==null||p.formed!==null||p.broken!==null||p.rescued!==null||s.usefulElement!==null||s.selectedMethod!==null||s.favorableElements!==null||s.unfavorableElements!==null)fail();
 const rows=new Map();
 const add=(identity,value)=>{const k=key(identity);if(!rows.has(k))rows.set(k,[]);rows.get(k).push(key(value));};
 for(const c of p.candidates){
  add(['pattern-candidate',c.candidateId,c.family],c.status);
  for(const [kind,list] of [['formation',c.formationRoutes],['breakage',c.breakageRoutes],['regulation',c.regulationRoutes],['exception',c.exceptionRoutes]]){
   for(const w of list){if(w.effective!==null)fail();add([kind,c.candidateId,c.family,w.ruleId],w.hypothesis);}
  }
  for(const t of c.rescueRoutes){
   if(t.resolutionConfirmed!==null)fail();
   add(['threat',c.candidateId,c.family,t.threat.ruleId],[t.threatHypothesis,t.coverage,t.reviewState]);
   for(const w of t.alternatives){if(w.effective!==null)fail();add(['rescue',c.candidateId,c.family,t.threat.ruleId,w.ruleId],w.hypothesis);}
  }
 }
 // Keep each method/role and assumed direction separate; no votes.
 for(const q of s.scenarios){
  if(q.selectedElement!==null||q.precedenceConfirmed!==null)fail();
  for(const e of q.elements){
   if(e.usefulnessConfirmed!==null)fail();
   for(const c of e.contexts)add(['element-context',q.candidateId,q.family,q.assumedDirection,e.element,c.method,c.role],true);
  }
 }
 // Chart-level balance and climate are available even without a pattern scenario.
 for(const b of s.methods.balance.branches)for(const e of b.candidateElements)add(['balance-candidate',b.assumedDirection,e],true);
 for(const g of s.methods.climate.baselineGroups)add(['climate-baseline',sorted(g.stems)],true);
 for(const g of s.methods.climate.alternatives)add(['climate-alternative',g.when,sorted(g.stems)],g.conditionResolved);
 return {rows,patternStatus:p.status,synthesisStatus:s.status,familyHypothesis:p.familyHypothesis?.family??null,
  balanceStatus:s.methods.balance.status,climateStatus:s.methods.climate.status};
}
function summarize(partial,complete){
 const ids=new Set([...partial.rows.keys(),...complete.flatMap(c=>[...c.rows.keys()])]);
 return [...ids].sort().map(id=>{
  const variants=new Map();
  for(let i=0;i<complete.length;i++){
   const v=complete[i].rows.get(id);if(!v)continue;
   const k=key([...v].sort());if(!variants.has(k))variants.set(k,[]);variants.get(k).push(i);
  }
  const observedCount=[...variants.values()].reduce((n,a)=>n+a.length,0);
  return {identity:JSON.parse(id),partialValues:partial.rows.has(id)?partial.rows.get(id).sort().map(x=>JSON.parse(x)):null,
   observedCount,variants:[...variants].map(([v,branchIndices])=>({values:JSON.parse(v).map(x=>JSON.parse(x)),branchIndices})),
   presence:observedCount===12?'all-completions':observedCount===0?'partial-only':'some-completions',
   typeStateInvariant:observedCount===12?variants.size===1:null};
 });
}
export function analyzeHourInterpretationResearch({saju,birthBasis}={}){
 const pillars=validateNatalPillars(saju);
 if(pillars.hour!==null||birthBasis!=='verified-chart')throw new Error('Verified fixed three pillars with missing hour required');
 const partial=observe(pillars),hours=Array.from({length:12},(_,i)=>hourPillar(pillars.day.stem,i*2));
 const complete=hours.map(hour=>observe({...pillars,hour}));
 const meta=({rows,...rest})=>rest;
 return {version:'hour-interpretation-research-v1',scope:'fixed-three-pillar-type-coverage',
  completionBranches:hours.map(h=>h.branch),partial:meta(partial),completions:complete.map(meta),
  rows:summarize(partial,complete),selectionAuthority:false,selectedPattern:null,usefulElement:null,effective:null};
}
