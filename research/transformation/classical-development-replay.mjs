import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewIntegratedTransformation} from './integrated-review.mjs';

const valid=x=>typeof x==='string'&&x.trim().length>0;
const slots=['year','month','day','hour'];
const axes=['earth','metal','water','wood','fire'];
const hanja='甲乙丙丁戊己庚辛壬癸',branches='子丑寅卯辰巳午未申酉戌亥';
const sameIds=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));

export function loadClassicalDevelopment(){
 return JSON.parse(readFileSync(new URL('./classical-development-v2.json',import.meta.url),'utf8'));
}
export function validateClassicalDevelopment(dataset){
 if(dataset?.version!=='transformation-classical-development-v2'||!dataset.sources||!Array.isArray(dataset.cases)||!dataset.cases.length)throw Error('dataset scope');
 const ids=new Set(),charts=new Set();
 for(const entry of dataset.cases){
  const r=entry?.sourceReading,s=dataset.sources[entry?.sourceId];
  if(!valid(entry?.id)||ids.has(entry.id)||!s||!valid(s.chapter)||!Array.isArray(s.witnesses)||new Set(s.witnesses).size!==s.witnesses.length||s.witnesses.length<2||s.witnesses.some(u=>!valid(u)||!u.startsWith('https://'))||entry.independentGold!==false||entry.split!=='development-exposed')throw Error('case scope');
  if(!Array.isArray(entry.pillars)||entry.pillars.length!==4||entry.pillars.some(p=>typeof p!=='string'||p.length!==2||!hanja.includes(p[0])||!branches.includes(p[1])||hanja.indexOf(p[0])%2!==branches.indexOf(p[1])%2)||charts.has(entry.pillars.join(' ')))throw Error('chart identity');
  if(!axes.includes(entry.target)||!Array.isArray(entry.candidateIds)||!entry.candidateIds.length||new Set(entry.candidateIds).size!==entry.candidateIds.length||entry.candidateIds.some(id=>!slots.some((a,i)=>slots.slice(i+1).some(b=>id===a+':'+b))))throw Error('candidate scope');
  if(!r||![null,'transformed','not-transformed'].includes(r.formation)||![null,'genuine','jiahua'].includes(r.quality)||!['explicit','contextual','ambiguous'].includes(r.certainty)||!['candidate','chart','pair-group'].includes(r.scope)||!valid(r.anchor)||r.scope==='candidate'!== (entry.candidateIds.length===1)||r.certainty==='ambiguous'&&(r.formation!==null||r.quality!==null)||r.formation==='not-transformed'&&r.quality!==null||!Array.isArray(entry.annotations)||entry.annotations.some(x=>!valid(x)))throw Error('source reading');
  ids.add(entry.id);charts.add(entry.pillars.join(' '));
 }
 return dataset;
}
// Only pillars are passed into the native analysis. No label, target,
// candidate identity, contrast group or annotation becomes a premise.
export function replayClassicalCase(entry){
 const result=reviewIntegratedTransformation({saju:chartFromReference(entry.pillars)});
 if(result.status!=='diagnostic'||result.issues.length)throw Error('native review blocked: '+JSON.stringify(result.issues));
 const rows=entry.candidateIds.map(id=>{
  const c=result.competition.candidates.find(x=>x.id===id),review=result.reviews.find(x=>x.candidateId===id),formation=result.stages.formationScenarios.reviews.find(x=>x.candidateId===id),quality=result.stages.qualityScenarios.reviews.find(x=>x.candidateId===id),maintenance=result.stages.maintenanceScenarios.reviews.find(x=>x.candidateId===id);
  if(!c||c.target!==entry.target||!review||!formation||!quality||!maintenance)throw Error('candidate mismatch '+entry.id+' '+id);
  if([result,review,formation,quality,maintenance].some(x=>x.decisionAuthority!==false)||review.actualTransformation!==null||formation.actualTransformation!==null||quality.quality.classification!==null||maintenance.actualMaintenance!==null||review.quality.classification!==null||review.formationStatus!=='unresolved'||review.maintenanceStatus!=='unresolved'||quality.supportedAxes.length)throw Error('authority promotion');
  return {candidateId:id,includesDay:c.includesDay,formationStatus:review.formationStatus,qualityClassification:review.quality.classification,literalReading:formation.reading?.conjunction??'out-of-scope',literalPredicates:formation.reading?.predicates.map(p=>({predicate:p.predicate,state:p.state}))??[],exceptionMotifs:formation.exceptions.map(e=>({sourceId:e.sourceId,state:e.motifState})),maintenanceStatus:review.maintenanceStatus,openQualityAssumptions:quality.arguments.map(a=>({ruleId:a.ruleId,adoptionId:a.adoption.id,predicateIds:a.assumptions.map(p=>p.id)}))};
 });
 if(entry.sourceReading.scope!=='candidate'&&!sameIds(entry.candidateIds,result.competition.candidates.filter(c=>c.target===entry.target).map(c=>c.id)))throw Error('group scope mismatch');
 return {id:entry.id,sourceId:entry.sourceId,sourceReading:{...entry.sourceReading},contrastGroup:entry.contrastGroup,candidates:rows,comparison:'descriptive-only'};
}
export function replayClassicalDevelopment(dataset=loadClassicalDevelopment()){
 validateClassicalDevelopment(dataset);
 const rows=dataset.cases.map(replayClassicalCase);
 const count=(f)=>rows.filter(f).length;
 const summary={total:rows.length,candidateRefs:rows.reduce((n,r)=>n+r.candidates.length,0),explicitReadings:count(r=>r.sourceReading.certainty==='explicit'),contextualReadings:count(r=>r.sourceReading.certainty==='contextual'),ambiguousReadings:count(r=>r.sourceReading.certainty==='ambiguous'),groupScoped:count(r=>r.sourceReading.scope!=='candidate'),explicitCandidateNonTransformation:count(r=>r.sourceReading.certainty==='explicit'&&r.sourceReading.scope==='candidate'&&r.sourceReading.formation==='not-transformed'),allFormationAbstained:count(r=>r.candidates.every(c=>c.formationStatus==='unresolved')),allQualityAbstained:count(r=>r.candidates.every(c=>c.qualityClassification===null)),genuineWithLiteralMismatch:count(r=>r.sourceReading.quality==='genuine'&&r.candidates.some(c=>c.literalReading==='opposed')),independentGold:0,accuracy:null};
 return {version:dataset.version,summary,rows};
}
