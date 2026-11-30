import {evaluateTransformationQuality} from './transformation-quality.mjs';
const sourceId='ren-jiahua-six-motifs-v1';
const sourceUrl='https://guoxue3000.com/tw/books/378/chapters/53';
const rules=[
 ['partner-genuine-day-isolated',['partnerGenuine','dayIsolatedWeak']],
 ['target-abundant-day-rooted',['targetAbundant','dayRooted']],
 ['partner-not-genuine-day-rootless',['partnerNotGenuine','dayRootless']],
 ['target-insufficient-day-powerless',['targetInsufficient','dayPowerless']],
 ['transformed-day-supported',['transformationEstablished','dayEffectiveSupport']],
 ['transformed-target-injured',['transformationEstablished','targetEffectiveInjury']]
];
// Explicit conditional premises, not a chart-derived efficacy classifier.
// Unknown premises must remain unknown; no closed-world negation.
export function evaluateRenPartialConditions({candidateId,premises={}}={}){
 const keys=new Set(rules.flatMap(([,ks])=>ks));
 for(const [key,p] of Object.entries(premises)){
  if(!keys.has(key)||!p||![true,false,null].includes(p.value)||typeof p.ref!=='string'||!p.ref.trim())throw TypeError('invalid premise '+key);
 }
 const motifs=rules.map(([id,ks])=>{
  const conditions=ks.map(key=>({key,value:premises[key]?.value??null,ref:premises[key]?.ref??null}));
  const status=conditions.some(p=>p.value===false)?'not-matched':conditions.every(p=>p.value===true)?'matched':'unresolved';
  return {id,conditions,status};
 });
 const evidence=motifs.filter(m=>m.status==='matched').map(m=>({id:m.id,candidateId,sourceId,axis:'partial',sign:'support',clauseRef:sourceUrl+'#'+m.id,observationRef:JSON.stringify(m.conditions.map(p=>[p.key,p.ref]))}));
 return {version:'ren-partial-policy-v1',sourceId,sourceUrl,motifs,quality:evaluateTransformationQuality({candidateId,sourceId,evidence}),scope:'conditional-premises-not-chart-adjudicated',decisionAuthority:false};
}
