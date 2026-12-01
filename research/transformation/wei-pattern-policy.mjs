import {reviewIntegratedTransformation} from './integrated-review.mjs';
import {composeWeiFormation} from './wei-formation-policy.mjs';
import {elementRelation} from '../../src/core/elements.js';
const positions=['year','month','day','hour'];
const adjacent=(a,b)=>Math.abs(positions.indexOf(a)-positions.indexOf(b))===1;
const rel=(a,b,k)=>{const x=elementRelation(a,b);return x.type===k&&x.direction==='left-to-right';};
const uniq=xs=>[...new Set(xs)].sort();

// A source-specific, conditional pattern proxy, not actual control efficacy.
// Only visible external helpers and canonical adjacent external pairing are
// modeled. Branch pressure cannot be declared relieved by these routes.
export function composeWeiPattern(r){
 const formation=composeWeiFormation(r);
 const base={version:'wei-pattern-development-v1',status:formation.status,completeHour:formation.completeHour,decisionAuthority:false,actualTransformation:null,actualPattern:null};
 if(!['diagnostic','partial'].includes(r.status))return {...base,issues:formation.issues,reviews:[]};
 const shared=r.stages.natalActions.context.shared;
 const actors=new Map(shared.occurrences.filter(a=>a.layer==='visible').map(a=>[a.occurrenceId,a]));
 const reviews=formation.reviews.map(f=>{
  const c=r.competition.candidates.find(x=>x.id===f.candidateId);
  const external=[...actors.values()].filter(a=>!c.participants.includes(a.position));
  const extIds=new Set(external.map(a=>a.occurrenceId));
  const p=f.patternReview;
  const pressureRows=p.pressureIds.map(id=>{
   const controller=actors.get(id),routes=[];
   if(controller){
    if(!extIds.has(id))throw Error('controller scope');
    for(const helper of external.filter(a=>a.occurrenceId!==id&&adjacent(a.position,controller.position))){
     const pair=r.competition.candidates.find(q=>q.participants.includes(controller.position)&&q.participants.includes(helper.position));
     const sharedPair=pair&&r.competition.conflicts.some(e=>e.candidateIds.includes(pair.id));
     const add=(kind,refs)=>routes.push({kind,helperId:helper.occurrenceId,refs,actualRelief:null});
     if(pair&&!sharedPair)add('combination-tether',[pair.id]);
     if(rel(helper.element,controller.element,'control'))add('control-controller',[helper.occurrenceId,id]);
     if(rel(controller.element,helper.element,'generate')&&rel(helper.element,c.target,'generate'))add('drain-and-supply',[id,helper.occurrenceId]);
    }
   }
   return {pressureId:id,kind:controller?'visible-control':'branch-principal-control',routes,actualInjury:null,actualRelief:null};
  });
  const helpers=uniq(pressureRows.flatMap(x=>x.routes.map(y=>y.helperId)));
  const reused=helpers.filter(h=>pressureRows.filter(x=>x.routes.some(y=>y.helperId===h)).length>1);
  const hasUnmodeled=pressureRows.some(x=>x.kind==='branch-principal-control');
  const noRoute=pressureRows.filter(x=>!x.routes.length).map(x=>x.pressureId);
  // This is a bounded descriptive motif. No absence of actual injury
  // and no actual restoration is inferred from the route inventory.
  const conditionalPattern=!r.completeHour?'unresolved':!pressureRows.length?'no-restricted-pressure':
   noRoute.length?'unrelieved-in-restricted-model':reused.length?'shared-helper-unresolved':'relief-motif-observed';
  // A pattern prediction is intentionally NOT emitted: source mentions
  // further transformation of external pairs and efficacy constraints.
  return {candidateId:c.id,target:c.target,formation:f.prediction.formation,
   conditionalPattern,applicability:f.prediction.formation==='transformed'?'positive-formation-proxy':'conditional-on-formation',
   pressureRows,wetEarthExceptionIds:p.wetEarthExceptionIds,sharedHelperIds:reused,unmodeledBranchRelief:hasUnmodeled,
   crossPairTransformationUnresolved:r.competition.candidates.some(q=>q.id!==c.id&&q.participants.every(pos=>!c.participants.includes(pos))),
   patternPrediction:null,qualityPrediction:null,actualPattern:null,actualTransformation:null,decisionAuthority:false};
 });
 return {...base,issues:[],reviews,limitations:['wei-source-specific-structural-motifs','formation-independent-of-pattern','external-pair-tether-not-transformation','branch-relief-unmodeled','no-actual-injury-or-relief','no-categorical-pattern-prediction','not-v4']};
}
export function reviewWeiPattern({saju}={}){
 return composeWeiPattern(reviewIntegratedTransformation({saju}));
}
