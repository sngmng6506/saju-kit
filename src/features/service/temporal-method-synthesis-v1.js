import {stemInfo} from '../../core/elements.js';
import {projectSpecialTemporalObservations} from './special-formation-temporal-v1.js';

export const TEMPORAL_METHOD_SYNTHESIS_VERSION='temporal-method-synthesis-v1-preview';
const N='/modules/unified/natal/packet',M=N+'/methodReview',F='/modules/unified/temporal/frames/';
const B='/modules/bodyUseTransition/frames/',L=['daeun','seun','wolun','ilun'];
const copy=structuredClone;
const positive=new Set(['maintenance-candidate','recovery-candidate','pressure-relief-candidate']);
const adverse=new Set(['injury-candidate','pressure-increase-candidate']);
const layerKey=ls=>L.filter(l=>ls.includes(l)).join(',');
function climateMatches(method,a){
 return ['baselineGroups','alternatives'].flatMap(k=>(method?.[k]??[]).flatMap((g,i)=>{
  const stems=g.stems.filter(s=>stemInfo(s).element===a.element);
  return stems.length?[{groupId:g.id,groupKind:k==='alternatives'?'conditional-alternative':'baseline',match:stems.includes(a.stem)?'exact-stem':'same-element-other-stem',matchingElementStems:stems,requiredStems:copy(g.stems),when:g.when??null,conditionResolved:g.conditionResolved??null,sourcePointer:M+'/methods/climate/'+k+'/'+i,activated:null}]:[];
 }));
}
function bodyContext(f,a,i){
 if(a.layer!=='visible')return {status:'hidden-arrival-not-modeled',views:[]};
 const b=f?.arrivals.find(x=>x.id===a.id&&x.stem===a.stem&&x.element===a.element&&x.transitLayer===a.transitLayer&&x.layer==='visible');
 if(!b)return {status:'unavailable',views:[]};
 const views=f.views.flatMap((v,j)=>v.arrivalRoles.flatMap((r,k)=>{
  if(r.actorId!==a.id)return [];
  const root=B+i+'/views/'+j;
  return [{referencePosition:v.position,body:copy(v.body),relativeTenGod:r.relativeTenGod,role:r.role,sourcePointer:root+'/arrivalRoles/'+k,requiredTransitLayers:copy(r.requiredTransitLayers),
   useScenarios:v.useScenarios.flatMap((s,si)=>s.candidates.flatMap((c,ci)=>c.actorId===a.id&&c.relationId===r.relationId?[{assumption:s.assumption,assumptionSatisfied:s.assumptionSatisfied,sourcePointer:root+'/useScenarios/'+si+'/candidates/'+ci}]:[])),
   pressurePaths:v.pressureReviews.flatMap((p,pi)=>p.paths.flatMap((q,qi)=>p.threatActorId===a.id||q.helperActorId===a.id?[{role:p.threatActorId===a.id?'threat':'helper',kind:q.kind,requiredTransitLayers:copy(q.requiredTransitLayers),sourcePointer:root+'/pressureReviews/'+pi+'/paths/'+qi}]:[])),actualUse:null}];
 }));
 return {status:views.length?'relative-roles':'unavailable',views};
}
function patternContacts(p,context,arrivals,i){
 if(context?.status!=='diagnostic')return [];
 const natal=new Map((p.routes??[]).map((r,j)=>[r.id,{r,j}]));
 return (context.rows??[]).flatMap((row,j)=>{
  const e=row.evidence,existing=row.kind==='existing',n=existing?natal.get(row.natalRouteId):null;
  if(existing&&(!n||n.r.candidateId!==e.candidateId||n.r.ruleId!==e.ruleId||n.r.witnessId!==e.witnessId))throw Error('temporal synthesis route mismatch');
  const required=e.requiredTransitLayers??row.layers;
  const links=arrivals.flatMap(a=>{
   if(!required.includes(a.transitLayer))return [];
   if(existing){
    if(row.layers.length!==1||row.layers[0]!==a.transitLayer)return [];
    const signals=(e.signals??[]).flatMap((s,k)=>s.arrival?.location===(a.layer==='visible'?'stem':'hidden-stem')&&s.arrival.stem===a.stem&&s.arrival.element===a.element&&(s.arrival.role??null)===a.hiddenRole&&n.r.participants?.[s.participantRole]?.id===s.actorId?[{signalIndex:k,direction:s.direction,participantRole:s.participantRole}]:[]);
    return signals.length?[{arrivalId:a.id,signals,participantRoles:[],support:signals.some(s=>positive.has(s.direction)),damage:signals.some(s=>adverse.has(s.direction))}]:[];
   }
   if(a.layer!=='visible')return [];// native new-route rules only admit visible arrivals
   const roles=(e.participants??[]).filter(x=>x.actorId==='transit:'+a.transitLayer+':stem'&&x.stem===a.stem&&x.element===a.element).map(x=>x.role);
   if(!roles.length)return [];
   // A route participant is not necessarily the damaging or helpful actor.
   return [{arrivalId:a.id,signals:[],participantRoles:roles,support:(e.kind==='support'&&roles.some(k=>['helper','controller','wealth'].includes(k)))||(e.kind==='rescue'&&roles.includes('helper')),damage:e.kind==='damage'&&roles.includes('obstacle')}];
  });
  return links.length?[{candidateId:e.candidateId,ruleId:e.ruleId,rowIndex:j,kind:existing?n.r.kind:e.kind,routeType:existing?'existing-contact':'new-structural-witness',nativeStatus:e.status,requiredTransitLayers:copy(required),sourcePointer:F+i+'/temporalContext/rows/'+j,natalRoutePointer:n?N+'/routes/'+n.j:null,links,actualEffect:null}]:[];
 });
}
function layerReviews(routes,candidateId,a,balanceMembership,climate){
 const groups=new Map();
 routes.forEach((r,i)=>{
  if(r.candidateId!==candidateId)return;
  const l=r.links.find(x=>x.arrivalId===a.id);if(!l)return;
  const k=layerKey(r.requiredTransitLayers);
  if(!groups.has(k))groups.set(k,{requiredTransitLayers:k.split(','),routeIndices:[],supportIndices:[],damageIndices:[]});
  const g=groups.get(k);g.routeIndices.push(i);if(l.support)g.supportIndices.push(i);if(l.damage)g.damageIndices.push(i);
 });
 return [...groups.values()].map(g=>{
  const support=g.supportIndices.length>0,damage=g.damageIndices.length>0;
  const exact=climate.filter(c=>c.match==='exact-stem');
  const reviewReasons=[
   ...(support&&damage?['pattern-support-and-damage-contact']:[]),
   ...(damage&&balanceMembership==='candidate'?['pattern-damage-vs-conditional-balance-candidate']:[]),
   ...(damage&&exact.some(c=>c.groupKind==='baseline')?['pattern-damage-vs-climate-baseline-stem']:[]),
   ...(damage&&exact.some(c=>c.groupKind==='conditional-alternative')?['pattern-damage-vs-conditional-climate-stem']:[])
  ];
  return {...g,patternState:support&&damage?'mixed-conditional-review':damage?'damage-review':support?'support-review':'participation-only',reviewReasons,actualConflict:null,actualEffect:null};
 });
}
export function projectTemporalMethodSynthesis(result){
 const u=result.modules.unified,p=u.natal.packet,m=p.methodReview;
 const base={version:TEMPORAL_METHOD_SYNTHESIS_VERSION,scope:m?.scope??null,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,selectedMethod:null,selectedElement:null,
  limitations:['natal-method-memberships-not-transit-recalculation','exact-climate-stem-not-same-element','hidden-membership-not-projection','native-candidate-local-not-alternative-rebase','joint-required-layers-not-independent-effects','outside-candidates-not-adverse','role-or-contact-not-confirmed-effect','body-reference-not-rebased-pattern','no-voting-or-event-prediction']};
 if(result.birthBasis==='provisional-chart'||p.status==='restricted')return {...base,status:'restricted',scenarios:[],frames:[]};
 if(!u.temporal?.frames.length)return {...base,status:'no-targets',scenarios:[],frames:[]};
 const scenarios=(m?.scenarios??[]).map((s,i)=>({candidateId:s.candidateId,family:s.family,assumedDirection:s.assumedDirection,selectedCandidate:s.selectedCandidate,sourcePointer:M+'/scenarios/'+i}));
 const frames=u.temporal.frames.map((f,i)=>{
  const o=projectSpecialTemporalObservations(u,i),b=result.modules.bodyUseTransition?.frames[i],ctx=f.temporalContext;
  if(b&&JSON.stringify(b.target)!==JSON.stringify(f.target))throw Error('temporal synthesis target mismatch');
  const routes=patternContacts(p,ctx,o.arrivals,i);
  const arrivals=o.arrivals.map(a=>({arrivalId:a.id,stem:a.stem,element:a.element,transitLayer:a.transitLayer,layer:a.layer,hiddenRole:a.hiddenRole,sourcePointer:a.sourcePointer,
   balance:(m?.methods.balance.branches??[]).map((r,j)=>({assumedDirection:r.assumedDirection,membership:r.candidateElements.includes(a.element)?'candidate':'outside-candidates',sourcePointer:M+'/methods/balance/branches/'+j})),
   climate:climateMatches(m?.methods.climate,a),
   mediationPointers:(m?.methods.mediation.pairs??[]).flatMap((r,j)=>r.via===a.element?[M+'/methods/mediation/pairs/'+j]:[]),
   remedyPointers:(m?.methods.remedy.motifs??[]).flatMap((r,j)=>r.remedyElement===a.element?[M+'/methods/remedy/motifs/'+j]:[]),
   bodyUse:bodyContext(b,a,i),actualEffect:null}));
  const scenarioReviews=scenarios.map((s,j)=>{
   const covered=ctx?.status==='diagnostic'&&(p.units??[]).some(x=>x.candidateId===s.candidateId)&&m.scope==='ordinary-context';
   return {scenarioIndex:j,patternCoverage:covered?'native-selected-ordinary-scope':'candidate-native-temporal-coverage-unavailable',
    arrivalReviews:arrivals.map(a=>{
     const k=m.scenarios[j].elements.findIndex(e=>e.element===a.element),e=m.scenarios[j].elements[k],membership=e?.balanceMembership??null;
     const layers=covered?layerReviews(routes,s.candidateId,{...a,id:a.arrivalId},membership,a.climate):[];
     return {arrivalId:a.arrivalId,elementContextPointer:k<0?null:s.sourcePointer+'/elements/'+k,balanceMembership:membership,layerSetReviews:layers,actualAgreement:null};
    })};
  });
  return {target:copy(f.target),status:o.status!=='diagnostic'?'unavailable':!m||o.missingLayers.length||ctx?.status!=='diagnostic'||!b?.views.length?'partial':'diagnostic',missingLayers:copy(o.missingLayers),methodScope:m?.scope??null,patternStatus:ctx?.status??null,arrivals,routeReviews:routes,scenarioReviews,actualImpact:null};
 });
 return {...base,status:frames.every(f=>f.status==='diagnostic')?'diagnostic':'partial',scenarios,frames};
}
