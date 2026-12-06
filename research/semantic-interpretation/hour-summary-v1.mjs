// Summary is deliberately lossy, not an alternative interpretation policy.
import {analyzeHourBundleResearch} from './hour-analysis-v1.mjs';
const names=['sensitivity','interpretation','witness','rescueCoverage','jointCoverage'];
const fail=()=>{throw new Error('Invalid hour bundle summary evidence');};
const group=(rows,field)=>{
 const counts={};for(const r of rows){const k=field(r);if(typeof k!=='string'||!k)fail();counts[k]=(Object.hasOwn(counts,k)?counts[k]:0)+1;}return counts;
};
function coverage(rows,partial,invariant){
 const out={rows:rows.length,partialObserved:0,allCompletions:0,someCompletions:0,partialOnly:0,invariantContext:0,varyingContext:0};
 for(const r of rows){
  if(partial(r))out.partialObserved++;
  if(r.presence==='all-completions'&&r.observedCount===12){out.allCompletions++;if(r[invariant]===true)out.invariantContext++;else if(r[invariant]===false)out.varyingContext++;else fail();}
  else if(r.presence==='some-completions'&&r.observedCount>0&&r.observedCount<12&&r[invariant]===null)out.someCompletions++;
  else if(r.presence==='partial-only'&&r.observedCount===0&&partial(r)&&r[invariant]===null)out.partialOnly++;
  else fail();
 }
 return out;
}
function grouped(rows,kind,partial,invariant){
 const groups=new Map();for(const r of rows){const k=kind(r);if(typeof k!=='string'||!k)fail();if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 return Object.fromEntries([...groups].map(([k,v])=>[k,coverage(v,partial,invariant)]));
}
const observed=r=>r.partialObserved===true;
const values=r=>r.partialValues!==null;
function joint(rows){return rows.map(c=>({candidateId:c.candidateId,status:c.status,threatCount:c.threatCount,coveredThreatCount:c.coveredThreatCount,supportCount:c.supportCount,allThreatsHaveObservedAlternative:c.allThreatsHaveObservedAlternative,
 modes:c.modes?Object.fromEntries(['observed','supportedOnly'].map(k=>{const m=c.modes[k];if(m.netEffectConfirmed!==null)fail();return [k,{status:m.status,allocationStatus:m.allocationStatus,exhaustive:m.exhaustive,stopReason:m.stopReason,sampleCount:m.sampleCount,multiRescueSharedSampleCount:m.multiRescueSharedSampleCount,supportRescueSharedSampleCount:m.supportRescueSharedSampleCount,multiRescueSharing:m.multiRescueSharing,netEffectConfirmed:null}];})):null,resolutionConfirmed:null}));}
// Internal projection of the trusted bundle; not a validation API for third-party payloads.
export function summarizeHourBundleResearch(bundle){
 if(bundle?.version!=='hour-analysis-research-v1'||bundle.scope!=='fixed-three-pillar-structural-completions'||bundle.selectionAuthority!==false||bundle.effective!==null||!bundle.results)fail();
 const results={},entries=Object.entries(bundle.results);
 if(!entries.length||entries.some(([k])=>!names.includes(k)))fail();
 let branches=null;
 for(const [k,r] of entries){
  const b=k==='jointCoverage'?r.completions.map(c=>c.branch):r.completionBranches;
  if(!Array.isArray(b)||b.length!==12||new Set(b).size!==12||branches&&JSON.stringify(branches)!==JSON.stringify(b)||r.selectionAuthority!==false)fail();branches=b;
  if(k==='sensitivity')results[k]={actions:coverage(r.actions,observed,'contextInvariant'),killingComparisons:coverage(r.killingComparisons,observed,'contextInvariant')};
  if(k==='interpretation')results[k]={coverage:coverage(r.rows,values,'typeStateInvariant'),byType:grouped(r.rows,x=>x.identity[0],values,'typeStateInvariant'),partial:structuredClone(r.partial),completions:structuredClone(r.completions),selectedPattern:null,usefulElement:null};
  if(k==='witness')results[k]={coverage:coverage(r.rows,observed,'contextInvariant'),byKind:grouped(r.rows,x=>x.identity[2],observed,'contextInvariant')};
  if(k==='rescueCoverage')results[k]={threats:r.threats.length,byCoverage:group(r.threats,x=>x.coverage),partialThreats:r.threats.filter(t=>t.partialThreatObserved).length,partialWithAlternative:r.threats.filter(t=>t.partialAlternativeObserved===true).length,resolutionConfirmed:null};
  if(k==='jointCoverage')results[k]={partial:joint(r.partial),completions:r.completions.map(c=>({branch:c.branch,candidates:joint(c.candidates)})),resolutionConfirmed:null};
 }
 return {version:'hour-analysis-summary-research-v1',scope:bundle.scope,detailLevel:'summary-only',completionBranches:[...branches],results,execution:{...bundle.execution},selectionAuthority:false,effective:null};
}
export function analyzeHourSummaryResearch(args){return summarizeHourBundleResearch(analyzeHourBundleResearch(args));}
