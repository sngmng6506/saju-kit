import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedStates} from './signed-logic.mjs';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const sameIds=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&a.every(id=>b.includes(id));
const state=v=>v===true?'supported':v===false?'opposed':'unresolved';
const original='ditiansui-chanwei-original-note-literal-v2';
const readingFor=t=>t==='earth'?'jia-ji-emended-visible-original-note-v1':'four-pairs-season-solitary-dragon-reading-v1';
const literalKeys=t=>['seasonMatch','solitaryPair','chenPresent',...(t==='earth'?['monthOrHourPartner','uniqueJi','excludedVisibleStemsAbsent']:[])];
const exceptionKeys={
 'ren-heavenly-stems-wugui-visible-fire-v1':['effective-fire-support','competition-resolution','source-exception-applicability'],
 'ren-huaxiang-controlled-competition-v1':['effective-rival-control','remaining-competition-resolution','source-exception-applicability']
};

// Source-scoped arguments only. A literal reading can support a conditional
// formation hypothesis under an explicit adoption premise, never actual
// formation. Exception applicability alone is not a sufficiency rule.
export function reviewFormationScenarios({competition,stages,sourceId,premises=[]}={}){
 const base={version:'formation-scenarios-v1',decisionAuthority:false,actualTransformation:null,coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,reviews:[]});
 const complete=competition?.coverage?.visibleStemPairsComplete,expected=complete?'diagnostic':'partial';
 const candidates=index(competition?.candidates,'id'),ledger=stages?.compoundObligations,sources=stages?.sources,exceptionOwner=sources?.base,sufficiencyOwner=exceptionOwner?.base,clauseOwner=sufficiencyOwner?.base;
 if(typeof complete!=='boolean'||competition.decisionAuthority!==false||!candidates||[ledger,sources,exceptionOwner,sufficiencyOwner,clauseOwner].some(x=>x?.status!==expected||x.decisionAuthority!==false)||ledger.actualTransformation!==null||ledger.coverageComplete!==false)return bad('scope');
 const owners=[ledger,clauseOwner,sufficiencyOwner,exceptionOwner],maps=owners.map(x=>index(x.reviews,'candidateId'));
 if(maps.some(m=>!m||!sameIds([...m.keys()],[...candidates.keys()])||[...m.values()].some(x=>x.decisionAuthority!==false)))return bad('candidate-inventory');
 const allowed=new Set(),prepared=[];
 for(const [id,c] of candidates){
  const [l,sc,sf,ex]=maps.map(m=>m.get(id));
  const clauses=index(sc.clauses,'id'),refs=index(l.sourceReview?.clauseRefs,'clauseId'),exceptions=index(ex.exceptions,'clauseId');
  if(!clauses||!refs||!exceptions||!sameIds([...clauses.keys()],[...refs.keys()])||sc.target!==c.target||l.target!==c.target||l.formationStatus!=='unresolved'||l.actualTransformation!==null||sc.formationStatus!=='unresolved'||sf.formationStatus!=='unresolved'||ex.formationStatus!=='unresolved'||l.counterfactual?.evidenceForFormation!==false)return bad('candidate-binding');
  for(const [cid,a] of clauses){
   const r=refs.get(cid);
   if(a.candidateId!==id||a.id!==key(id,a.sourceId,a.kind)||a.decisionAuthority!==false||a.formationStatus!=='unresolved'||a.necessity!=='not-established'||a.sufficiency!=='not-established'||!['matched','not-matched','unresolved'].includes(a.predicateState)||r.sourceId!==a.sourceId||r.kind!==a.kind||r.predicateState!==a.predicateState)return bad('clause-binding');
  }
  const literal=[...clauses.values()].filter(a=>a.kind==='literal-quality'),motifs=[...clauses.values()].filter(a=>a.kind==='exception-motif');
  if(literal.length>1||!sameIds(motifs.map(x=>x.id),[...exceptions.keys()])||!literal.length&&sf.status!=='out-of-scope')return bad('reading-inventory');
  let reading=null;
  if(literal.length){
   const a=literal[0],keys=literalKeys(c.target),readingId=readingFor(c.target),conclusion=key(id,readingId,'reading-matched');
   if(a.sourceId!==original||sf.status!==expected||sf.sourceId!==original||sf.reading!==readingId||sf.actualSufficiency!==null||!sameIds(Object.keys(a.observations),keys)||keys.some(k=>![true,false,null].includes(a.observations[k])))return bad('literal-scope');
   const predicates=keys.map(k=>({predicate:k,state:state(a.observations[k]),ref:{clauseId:a.id,field:k}}));
   const conjunction=signedAll(predicates.map(p=>p.state)),observed=conjunction==='supported'?'matched':conjunction==='opposed'?'not-matched':'unresolved';
   const proof=evaluateArguments({scope:complete?'complete':'partial',propositions:sf.propositions,evidence:sf.evidence,rules:sf.rules});
   const judgment=proof.judgments.find(j=>j.id===conclusion);
   if(a.predicateState!==observed||proof.status!==expected||judgment?.state!==sf.textualSufficiencyState||sf.textualSufficiencyState!== (complete&&conjunction==='supported'?'supported':'unresolved')||sf.textualMismatch!==(conjunction==='opposed')||l.sourceReview.textualSufficiencyState!==sf.textualSufficiencyState)return bad('literal-replay');
   const adoptionId=key(id,readingId,'adopt-restricted-reading-as-sufficient');
   allowed.add(adoptionId);reading={clauseId:a.id,sourceId:a.sourceId,readingId,predicates,conjunction,textualSufficiencyState:sf.textualSufficiencyState,adoptionId};
  }
  const pending=[];
  for(const a of motifs){
   const e=exceptions.get(a.id),keys=exceptionKeys[a.sourceId];
   if(!keys||e.sourceId!==a.sourceId||e.actualException!==null||e.overridesOriginalRule!==false||e.formationStatus!=='unresolved'||!Array.isArray(e.open)||!sameIds(e.open.map(p=>p.kind),keys)||e.open.some(p=>p.id!==key(id,a.sourceId,p.kind)||p.state!=='unresolved')||e.motifState!== (a.predicateState==='matched'?'supported':a.predicateState==='not-matched'?'opposed':'unresolved')||e.applicabilityState!=='unresolved')return bad('exception-binding');
   if(e.open.some(p=>allowed.has(p.id)))return bad('premise-collision');
   e.open.forEach(p=>allowed.add(p.id));pending.push({clause:a,report:e});
  }
  prepared.push({id,c,l,reading,pending,months:[...clauses.values()].filter(a=>a.kind==='literal-month').map(a=>({clauseId:a.id,sourceId:a.sourceId,monthMatchState:a.predicateState==='matched'?'supported':a.predicateState==='not-matched'?'opposed':'unresolved',formationState:'unresolved'}))});
 }
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:allowed});
 if(bound.status!=='bound')return bad(bound.reason);
 const reviews=[];
 for(const p of prepared){
  const reading=p.reading?(()=>{const {adoptionId,...r}=p.reading,adoption=bound.read(adoptionId);
   return {...r,adoption,conditionalArgumentState:complete?signedAll([r.conjunction,adoption.state]):'unresolved',scope:'restricted-source-reading-under-explicit-adoption',actualFormation:null,universalNecessity:false};})():null;
  const exceptions=[];
  for(const {clause,report:e} of p.pending){
   const assumptions=e.open.map(q=>bound.read(q.id));
   const evidence=[...e.evidence];
   for(const a of assumptions)for(const sign of ['for','against'])if(a.state===(sign==='for'?'supported':'opposed')||a.state==='conflicting')evidence.push({id:key(a.id,'assumed',sign),propositionId:a.id,sign,applicability:'complete-only',refs:[{owner:sourceId,id:a.id,field:'conditional-assumption'}]});
   const proof=evaluateArguments({scope:complete?'complete':'partial',propositions:e.propositions,evidence,rules:e.rules});
   const gate=signedAll([e.motifState,...assumptions.map(a=>a.state)]);
   const conclusion=proof.judgments.find(j=>j.id===key(p.id,clause.sourceId,'conditional-exception-applicability'));
   if(proof.status!==expected||!conclusion||conclusion.state!==(complete&&['supported','conflicting'].includes(gate)?'supported':'unresolved'))return bad('exception-replay');
   exceptions.push({clauseId:clause.id,sourceId:clause.sourceId,motifState:e.motifState,assumptions,conditionalApplicabilityState:complete?gate:'unresolved',proof,formationState:'unresolved',actualException:null,overridesOriginalRule:false});
  }
  reviews.push({candidateId:p.id,target:p.c.target,reading,monthClauses:p.months,exceptions,comparisons:p.l.sourceReview.comparisons,formationStatus:'unresolved',maintenanceStatus:'unresolved',nonTransformationState:'unresolved',actualTransformation:null,decisionAuthority:false,coverageComplete:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:bound.providedIds,reviews,limitations:['restricted-reading-adoption-is-assumed','opposition-to-argument-not-nonformation','exception-applicability-not-sufficiency','month-clause-not-formation-rule','no-cross-source-override','no-counterfactual-formation-evidence']};
}
