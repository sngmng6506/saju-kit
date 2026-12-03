import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {analyzeMultiaxisStrengthV4} from '../../src/features/strength-multiaxis-v4/index.js';
import {analyzeStrengthDecision} from '../../src/features/strength-decision-v1/index.js';
import {reviewFormationScope} from './formation-scope-v1.mjs';

const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const summarize=rows=>({n:rows.length,strong:rows.filter(r=>r.direction==='strong').length,weak:rows.filter(r=>r.direction==='weak').length,unresolved:rows.filter(r=>r.direction===null).length});
const key=p=>p.join(' ');
function strength(saju,birthBasis='verified-chart'){
 const input={saju,birthBasis},before=JSON.stringify(input);
 const v4=analyzeMultiaxisStrengthV4({...input,policy:'strength-multiaxis-v4'});
 const separated=analyzeStrengthDecision({...input,policy:'strength-decision-v1'});
 for(const field of ['direction','status','decision','seasonRobustness','scope','specialPatternAssessment','completeHour'])
  assert.deepEqual(separated[field],v4[field],field);
 assert.equal(v4.scope,'ordinary-chart-assumption');
 assert.equal(v4.specialPatternAssessment,'not-assessed');
 assert.equal(JSON.stringify(input),before);
 if(birthBasis==='provisional-chart'||!saju.pillars.hour)assert.equal(v4.direction,null);
 return {direction:v4.direction,status:v4.status,scope:v4.scope,specialPatternAssessment:v4.specialPatternAssessment,grounds:v4.decision?.grounds??[],conflicts:v4.decision?.conflicts??[],seasonRobustness:v4.seasonRobustness};
}
export function auditOrdinaryApplicability(){
 const historical=read('../../docs/strength-separated-decision-results.json').rows;
 const ren=read('./following-intake-v1.json').cases;
 const cross=read('./cross-author-following-intake-v1.json').cases;
 const corpus=new Map(),ordinaryByChart=new Map(historical.map(c=>[key(c.pillars),c]));
 assert.equal(ordinaryByChart.size,historical.length);
 for(const c of [...ren,...cross]){
  const k=key(c.pillars);
  if(!corpus.has(k))corpus.set(k,{pillars:c.pillars,claims:[]});
  corpus.get(k).claims.push({id:c.id,source:c.source??'Ren',family:c.family??c.collectorFamily??null,
   formation:c.formation??null,alternateClaims:c.alternateClaims??[],independentGold:false});
 }
 const baseline=historical.map(c=>{
  const r=strength(chartFromReference(c.pillars));
  assert.equal(r.direction,c.fixed,c.id+' historical direction');
  return {id:c.id,reference:c.reference,...r};
 });
 const special=[];
 for(const [k,c] of corpus){
  for(const partial of [false,true]){
   const saju=chartFromReference(c.pillars);
   if(partial)saju.pillars.hour=null;
   const r=strength(saju),f=reviewFormationScope({saju,birthBasis:'verified-chart'});
   assert.equal(f.status,partial?'partial':'diagnostic');
   assert.equal(f.selectedFamily,null);assert.equal(f.decisionAuthority,false);assert.equal(f.ordinaryOverride,false);
   assert.equal(f.day.independentSupportConfirmed,null);
   assert.equal(r.status,partial?'partial':r.direction?'hypothesis':'unresolved');
   special.push({chart:k,partial,claims:c.claims,ordinaryReferenceId:ordinaryByChart.get(k)?.id??null,...r,
    ordinaryApplicability:'unresolved',actualDirection:null,
    formationReview:{status:f.status,hypotheses:f.hypotheses.map(h=>h.family),selectedFamily:null}});
  }
 }
 const provisional=strength(chartFromReference(ren[0].pillars),'provisional-chart');
 assert.equal(provisional.status,'provisional');
 const complete=special.filter(r=>!r.partial),partial=special.filter(r=>r.partial);
 const claimRows=complete.flatMap(r=>r.claims.map(c=>({id:c.id,source:c.source,formation:c.formation,direction:r.direction})));
 return {version:'ordinary-applicability-audit-v1',policy:'strength-multiaxis-v4',decisionAuthority:false,
  baseline:{...summarize(baseline),agree:baseline.filter(r=>r.direction===r.reference).length,disagree:baseline.filter(r=>r.direction!==null&&r.direction!==r.reference).length},
  special:{sourceClaims:ren.length+cross.length,uniqueCharts:corpus.size,complete:summarize(complete),partial:summarize(partial),
   overlapOrdinary:complete.filter(r=>r.ordinaryReferenceId!==null).map(r=>({chart:r.chart,id:r.ordinaryReferenceId})),
   byCrossAuthorClaim:Object.fromEntries(['formed','not-formed'].map(f=>[f,summarize(claimRows.filter(r=>r.formation===f))]))},
  rows:{baseline,special},provisional};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(auditOrdinaryApplicability(),null,2));
