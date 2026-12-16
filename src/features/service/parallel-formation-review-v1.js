import {interpretSpecialUsefulRole} from '../interpretation/special-useful-role-v1.js';
import {projectNativeFormationEvidence} from './parallel-formation-native-evidence-v1.js';
import {solveDirectionalCoexistence} from './parallel-formation-direction-model-v1.js';
import {stemInfo} from '../../core/elements.js';

export const PARALLEL_FORMATION_REVIEW_VERSION='parallel-formation-review-v1-preview';
const copy=x=>structuredClone(x);
const uniq=xs=>[...new Set(xs)].sort();
const groups={'비견':'peer','겁재':'peer','식신':'output','상관':'output','편재':'wealth','정재':'wealth','편관':'officer','정관':'officer','편인':'resource','정인':'resource'};
const directions=(positive=[],negative=[],mixed=[])=>({
 support:uniq(positive.filter(e=>!negative.includes(e)&&!mixed.includes(e))),
 opposition:uniq(negative.filter(e=>!positive.includes(e)&&!mixed.includes(e))),
 mixed:uniq([...mixed,...positive.filter(e=>negative.includes(e))])
});
function compare(a,b){
 const conflicts=uniq([...a.directions.support.filter(e=>b.directions.opposition.includes(e)),...b.directions.support.filter(e=>a.directions.opposition.includes(e))]);
 const differentModel=a.kind!==b.kind;
 return {left:a.id,right:b.id,structuralCoexistence:'co-observed-candidates',
  jointAdoption:conflicts.length?'conditional-role-tension':'unresolved',
  conditionalConflicts:conflicts,modelReviewRequired:differentModel,
  confirmedIncompatible:false,actualCompatibility:null,
  limitations:['candidate-local-directions-not-global-useful-element','absence-of-conflict-not-proof-of-compatibility']};
}
// The existing whole-chart preference remains untouched. No source rows are
// promoted to effective formation, final use or confirmed compatibility.
export function projectParallelFormationReview(prepared,unified,classicalPatterns,{birthBasis}){
 const base={version:PARALLEL_FORMATION_REVIEW_VERSION,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
  limitations:['parallel-hypotheses-not-final-adoption','native-readings-not-effective-formation','direction-comparison-not-joint-efficacy','transit-element-match-not-effective-transition']};
 if(birthBasis!=='verified-chart'||!unified.chart.completeHour)return {...base,status:birthBasis!=='verified-chart'?'restricted':'partial',candidates:[],pairs:[],classicalObservations:[],frames:[],commonDirections:null,directionalCoexistence:null,nativeFormationEvidence:null,selectedCandidateId:null};
 const b=prepared.bundle,j=b.result.packet;
 const classification=j.ordinaryClassification,preferredIds=classification?.hypothesis?.candidateIds??[];
 const functional=new Map(b.functionalReadings.map(x=>[x.candidateId,x]));
 const candidates=b.routes.map(r=>{
  const f=functional.get(r.candidateId),e=r.elementReading;
  return {id:'ordinary:'+r.candidateId,kind:'ordinary',family:r.family,nativeCandidateId:r.candidateId,
   status:'conditional',ordinaryPriority:preferredIds.length?(preferredIds.includes(r.candidateId)?'preferred':'alternative'):'unresolved',assumptions:['ordinary-model-applicable'],nativeReading:r.reading,nativeReadingBasis:r.readingBasis,
   functionalReading:copy(f??null),anchors:copy(r.patternAnchors),formationRoutes:copy(r.support),damageRoutes:copy(r.damage),
   rescueRoutes:copy(r.rescue),regulationRoutes:copy(r.regulation),exceptionRoutes:copy(r.exceptions),jointPlan:r.jointPlan,
   usefulRoleCandidates:copy(e),directions:directions(e.favorableCandidates,e.unfavorableCandidates,e.mixedCandidates),
   actualFormation:null,selectedUse:null};
 });
 const actors=b.roles.map(a=>({...a,role:groups[a.tenGod]}));
 for(const c of j.formation.candidates.filter(c=>c.family!=='huaqi')){
  const role=interpretSpecialUsefulRole({family:c.family,dayElement:stemInfo(prepared.saju.pillars.day.stem).element,actors});
  candidates.push({id:'special:'+c.family,kind:'special',family:c.family,status:'conditional',assumptions:['special-formation-established'],
   nativeScreen:copy(c),followingQuality:copy(j.followingQuality.filter(q=>q.family===c.family)),usefulRoleCandidates:copy(role),
   directions:directions([...(role?.useful.candidateElements??[]),...(role?.favorableElements??[])],role?.unfavorableElements??[]),actualFormation:null,selectedUse:null});
 }
 for(const h of j.huaqiAlternatives)candidates.push({id:'special:huaqi:'+h.formationId,kind:'special',family:'huaqi',status:'conditional',
  assumptions:copy(h.requirements),nativeScreen:copy(h),usefulRoleCandidates:copy(h.hypotheticalUseful),
  directions:directions([h.target,...h.supportingElements],h.opposingElements),actualFormation:null,selectedUse:null});
 const pairs=candidates.flatMap((a,i)=>candidates.slice(i+1).map(b=>compare(a,b)));
 const classicalObservations=classicalPatterns.patterns.filter(r=>r.status!=='not-matched').map(r=>({id:r.id,family:r.family,status:r.status,
  name:r.literature.name,scope:'independent-observation-not-final-pattern',actualFormation:null}));
 const commonDirections=candidates.length?Object.fromEntries(['support','opposition','mixed'].map(k=>[k,candidates[0].directions[k].filter(e=>candidates.every(c=>c.directions[k].includes(e)))])):null;
 const t=unified.temporal;
 const frames=t?.frames.map(f=>{
  const temporal=f.packet.temporal??t.shared.packet.temporal??null;
  const arrivals=temporal?.arrivals??[];
  return {target:copy(f.target),status:temporal?.status??'unavailable',candidates:candidates.map(c=>({id:c.id,
   arrivals:arrivals.map(a=>({id:a.id,transitLayer:a.transitLayer,element:a.element,
    conditionalDirection:c.directions.support.includes(a.element)?'support':c.directions.opposition.includes(a.element)?'opposition':c.directions.mixed.includes(a.element)?'mixed':'unassigned',effective:null})),
   actualTransition:null})),actualImpact:null};
 })??[];
 return {...base,status:'diagnostic',candidates,pairs,classicalObservations,frames,commonDirections,directionalCoexistence:solveDirectionalCoexistence(candidates),nativeFormationEvidence:projectNativeFormationEvidence(candidates,b),selectedCandidateId:null,
  ordinaryContext:{strength:j.strength,applicability:j.formation.ordinaryApplicability,classificationPolicy:classification?.policy??null,classificationStatus:classification?.status??null,preferredCandidateIds:candidates.filter(c=>c.ordinaryPriority==='preferred').map(c=>c.id),methodReview:copy(unified.natal.packet.methodReview)}};
}

