import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {chartFromReference} from '../../scripts/strength-reference.mjs';
import {evaluateAbstentions} from '../../scripts/evaluate-strength-abstentions.mjs';
import {collectStrengthEvidence,resolveStrengthEvidence} from '../../src/features/strength-decision-v1/index.js';
import {analyzeMultiaxisStrength} from '../../src/features/strength-multiaxis-v1/index.js';
import {reviewFormationScope} from './formation-scope-v1.mjs';

const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const range=xs=>({min:Math.min(...xs)/1e6,max:Math.max(...xs)/1e6});
const histogram=xs=>Object.fromEntries([...new Set(xs)].sort().map(k=>[k,xs.filter(x=>x===k).length]));
const burdens=['output','wealth','officer'];
const margin=rows=>Object.fromEntries(burdens.map(k=>[k,range(rows.map(r=>r.support-r.burden[k]))]));
const strata=rows=>({n:rows.length,strong:rows.filter(r=>r.reference==='strong').length,weak:rows.filter(r=>r.reference==='weak').length});
export async function auditStrengthDirections(){
 const corpus=read('../../docs/strength-separated-decision-results.json').rows;
 const previous=read('../../docs/strength-abstention-results.json').rows;
 const live=await evaluateAbstentions();
 assert.deepEqual(live.rows,previous,'historical abstention evidence parity');
 const old=new Map(live.rows.map(r=>[r.id,r]));
 const rows=corpus.map(c=>{
  const saju=chartFromReference(c.pillars),args={saju,birthBasis:'verified-chart'};
  const e=collectStrengthEvidence(args),before=JSON.stringify(e),r=resolveStrengthEvidence(e);
  assert.equal(r.direction,c.fixed,c.id);
  assert.equal(JSON.stringify(e),before,c.id+' mutation');
  const v1=analyzeMultiaxisStrength({...args,policy:'strength-multiaxis-v1'});
  const nominal=v1.detail.environment.scenarios.map(s=>({support:s.support,burden:s.mass}));
  const conditional=e.interaction.rows;
  const f=reviewFormationScope(args);
  assert.equal(f.decisionAuthority,false);assert.equal(f.day.independentSupportConfirmed,null);
  assert.equal(f.selectedFamily,null);
  const support=f.actors.filter(a=>['peer','resource'].includes(a.role));
  const rootRefs=[...new Set(support.flatMap(a=>a.uncontestedRootIds))].sort();
  const visibleRooted=support.filter(a=>a.layer==='visible'&&a.uncontestedRootIds.length).map(a=>a.id);
  const peerRootRefs=[...new Set(support.filter(a=>a.role==='peer').flatMap(a=>a.uncontestedRootIds))].sort();
  const resourceRootRefs=[...new Set(support.filter(a=>a.role==='resource').flatMap(a=>a.uncontestedRootIds))].sort();
  const dayRoots=f.day.uncontestedRootIds;
  const overlappingDayRoots=rootRefs.filter(id=>dayRoots.includes(id));
  const sharedPeerResource=peerRootRefs.filter(id=>resourceRootRefs.includes(id));
  return {id:c.id,pillars:c.pillars,reference:c.reference,group:c.group,direction:r.direction,bucket:old.get(c.id)?.bucket??null,
   grounds:r.decision.grounds,conflicts:r.decision.conflicts,rootCapacity:e.structure.capacity,rootPositions:e.structure.observations,
   centralPrincipal:e.structure.centralPrincipal,peripheralPrincipal:e.structure.peripheralPrincipal,
   dayRoots,contestedDayRoots:f.day.contestedRootIds,visibleRootedSupport:visibleRooted,rootRefs,peerRootRefs,resourceRootRefs,overlappingDayRoots,sharedPeerResource,
   localResources:e.environment.localAnchoredResources,unchallengedResources:e.environment.unchallengedResources,
   dominant:e.environment.dominantBurdenCategories,concentrated:e.environment.concentratedBurdenCategories,
   nominalMargin:margin(nominal),conditionalMargin:margin(conditional),
   nominalScenarioCount:nominal.length,conditionalScenarioCount:conditional.length,
   seasonRobustness:r.seasonRobustness,ordinaryApplicability:'unresolved',actualForce:null};
 });
 const unanswered=rows.filter(r=>r.direction===null);
 const pressure=unanswered.filter(r=>r.bucket==='no-ground-pressure-all');
 const contrast=Object.fromEntries(['strong','weak'].map(ref=>{
  const x=pressure.filter(r=>r.reference===ref);
  return [ref,{n:x.length,anyVisibleRootedSupport:x.filter(r=>r.visibleRootedSupport.length).length,
   sharedDayRoot:x.filter(r=>r.overlappingDayRoots.length).length,
   anyDistinctSupportRoot:x.filter(r=>r.rootRefs.some(id=>!r.dayRoots.includes(id))).length,
   unchallengedLocalResource:x.filter(r=>r.unchallengedResources.length).length,
   anyContestedDayRoot:x.filter(r=>r.contestedDayRoots.length).length}];
 }));
 return {version:'strength-direction-diagnostics-v1',decisionAuthority:false,scope:'retrospective-exposed-conditional-strength',
  n:rows.length,abstentions:unanswered.length,buckets:Object.fromEntries([...new Set(unanswered.map(r=>r.bucket))].sort().map(k=>[k,strata(unanswered.filter(r=>r.bucket===k))])),
  conflicts:histogram(unanswered.flatMap(r=>r.conflicts)),mismatches:rows.filter(r=>r.direction!==null&&r.direction!==r.reference),pressureContrast:contrast,
  pressureRows:pressure.map(r=>({id:r.id,reference:r.reference,rootCapacity:r.rootCapacity,visibleRootedSupport:r.visibleRootedSupport,dayRoots:r.dayRoots,rootRefs:r.rootRefs,localResources:r.unchallengedResources,dominant:r.dominant})),rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(await auditStrengthDirections(),null,2));
