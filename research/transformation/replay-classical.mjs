import {readFileSync} from 'node:fs';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {reviewTransformationSpecialPattern} from './special-pattern.mjs';

const dataset=JSON.parse(readFileSync(new URL('./classical-development-v1.json',import.meta.url),'utf8'));
const rows=[],seen=new Set();
for(const entry of dataset.cases){
 if(seen.has(entry.id)||!dataset.sources[entry.sourceId]||entry.independentGold!==false||entry.split!=='development-exposed')throw Error('invalid development record');
 seen.add(entry.id);
 // Only the literal pillars enter the analysis. No labels, target or motifs.
 try{
  const result=reviewTransformationSpecialPattern({saju:chartFromReference(entry.pillars)});
  const residual=result.residual, rescue=residual.base, threat=rescue.base, screen=threat.base, source=screen.base.base;
  const c=rescue.context.candidates.find(x=>x.candidateId===entry.candidateId);
  const review=result.reviews.find(x=>x.candidateId===entry.candidateId);
  const candidateParity=Boolean(c&&review&&c.target===entry.target);
  const formation=residual.graph.propositions.find(p=>p.id===entry.candidateId+'/formation');
  const maintenance=residual.graph.propositions.find(p=>p.id===entry.candidateId+'/maintenance');
  const t=threat.reviews.find(x=>x.candidateId===entry.candidateId);
  const r=rescue.reviews.find(x=>x.candidateId===entry.candidateId);
  const m=screen.reviews.find(x=>x.candidateId===entry.candidateId);
  if(candidateParity&&(!formation||!maintenance||!t||!r||!m))throw Error('incomplete candidate replay');
  const authorityClosed=[result,residual,residual.graph,rescue,threat,screen,source].every(x=>x.decisionAuthority===false)&&result.selection===null&&result.ordinaryPatternOverride===false;
  rows.push({id:entry.id,sourceId:entry.sourceId,sourceLabel:entry.sourceLabel,sourceMotifs:entry.motifs,
   candidateParity,authorityClosed,target:c?.target??null,
   monthClauses:source.clauses.filter(x=>x.candidateId===entry.candidateId).map(x=>({sourceId:x.sourceId,status:x.status})),
   competitionCount:c?.competitionRefs.length??null,
   originalRootEvidence:m?.originalRetention.map(x=>({occurrenceId:x.occurrenceId,axes:x.axes}))??null,
   threatKinds:t?.threats.map(x=>x.kind)??null,
   rescueKinds:r?.rescues.map(x=>x.kind)??null,
   formation:formation?.status??null,maintenance:maintenance?.status??null,
   patternFormation:review?.patternFormation??null,patternMaintenance:review?.patternMaintenance??null,
   qualityAssessment:'not-modeled',comparison:'descriptive-only'});
 }catch(error){
  rows.push({id:entry.id,sourceLabel:entry.sourceLabel,error:String(error?.stack??error)});
 }
}
const summary={dataset:dataset.version,total:rows.length,runtimeErrors:rows.filter(x=>x.error).length,
 candidateMismatches:rows.filter(x=>!x.error&&!x.candidateParity).length,
 authorityViolations:rows.filter(x=>!x.error&&!x.authorityClosed).length,
 formationAbstentions:rows.filter(x=>x.formation==='unresolved').length,
 independentGold:0,accuracy:null};
const report={summary,rows};
console.log(JSON.stringify(report,null,2));
if(summary.runtimeErrors||summary.candidateMismatches||summary.authorityViolations)process.exitCode=1;
