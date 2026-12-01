import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {signedAll,signedStates} from './signed-logic.mjs';
import {evaluateTransformationQuality} from './transformation-quality.mjs';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const equalIds=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
const ORIGINAL='ditiansui-chanwei-original-note-literal-v2';
const REN='ren-jiahua-restricted-motifs-v1';
const CASE='ren-jiahua-ding-ren-case-v1';
const URL='https://zh.wikisource.org/wiki/滴天髓闡微#十五、假化';
const rules=[
 {id:'deficient-target-day-no-qi',axis:'partial',predicates:['target-deficient','day-without-qi']},
 {id:'day-supported-after-combination',axis:'partial',predicates:['combined-transformed-context','day-peer-resource-effective-support']},
 {id:'external-injury-after-combination',axis:'partial',predicates:['combined-transformed-context','external-effective-target-injury']}
];

// Source-specific arguments, not truth labels. "partial" is the legacy
// quality-axis name for jiahua, not a measured fraction of transformation.
export function reviewQualityScenarios({competition,stages,sourceId,premises=[]}={}){
 const base={version:'quality-scenarios-v1',decisionAuthority:false,actualTransformation:null,classification:null,coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,reviews:[]});
 const complete=competition?.coverage?.visibleStemPairsComplete,expected=complete?'diagnostic':'partial';
 const candidates=index(competition?.candidates,'id'),formation=stages?.formationScenarios,ledger=stages?.compoundObligations;
 if(typeof complete!=='boolean'||competition.decisionAuthority!==false||!candidates||[formation,ledger].some(x=>x?.status!==expected||x.decisionAuthority!==false||x.actualTransformation!==null||x.coverageComplete!==false))return bad('scope');
 const fs=index(formation.reviews,'candidateId'),ls=index(ledger.reviews,'candidateId');
 if(!fs||!ls||!equalIds([...candidates.keys()],[...fs.keys()])||!equalIds([...candidates.keys()],[...ls.keys()]))return bad('inventory');
 const allowed=new Set(),prepared=[];
 for(const [id,c] of candidates){
  const f=fs.get(id),l=ls.get(id);
  if(f.target!==c.target||l.target!==c.target||[f,l].some(r=>r.decisionAuthority!==false||r.actualTransformation!==null||r.formationStatus!=='unresolved')||f.nonTransformationState!=='unresolved'||l.counterfactual?.evidenceForFormation!==false||!Array.isArray(c.participants)||!Array.isArray(c.stems)||c.participants.length!==2||c.stems.length!==2||c.includesDay!==c.participants.includes('day'))return bad('candidate-binding');
  const definitions=[];
  const add=(d)=>{
   const adoptionId=key(id,d.sourceId,d.id,'adopt-quality-argument');
   const predicateIds=d.predicates.map(k=>key(id,d.sourceId,'predicate',k));
   allowed.add(adoptionId);predicateIds.forEach(p=>allowed.add(p));
   definitions.push({...d,adoptionId,predicateIds});
  };
  const literalRefs=l.sourceReview?.clauseRefs?.filter(a=>a.kind==='literal-quality')??[];
  if(f.reading){
   const r=f.reading;
   if(literalRefs.length!==1||literalRefs[0].clauseId!==r.clauseId||r.sourceId!==ORIGINAL||r.actualFormation!==null||r.universalNecessity!==false||!Array.isArray(r.predicates)||r.predicates.some(p=>!signedStates.includes(p.state))||signedAll(r.predicates.map(p=>p.state))!==r.conjunction)return bad('literal-binding');
   add({id:r.readingId,sourceId:ORIGINAL,axis:'genuine',predicates:[],observationState:r.conjunction,clauseRef:r.clauseId,kind:'restricted-original-note'});
  }else if(literalRefs.length)return bad('literal-coverage');
  if(c.includesDay){
   for(const rule of rules)add({...rule,sourceId:REN,observationState:'supported',clauseRef:URL,kind:'restricted-commentary-motif'});
   // This is a particular source case, not a generic failed-formation rule.
   if(c.target==='wood'&&c.stems[c.participants.indexOf('day')]==='정'){
    const month=f.monthClauses?.find(x=>x.sourceId==='ditiansui-conghua-zhen-month');
    if(!month||!signedStates.includes(month.monthMatchState)||month.formationState!=='unresolved')return bad('case-season');
    add({id:'ding-day-spring-ren-rootless',sourceId:CASE,axis:'non-transformation',predicates:['ren-without-root','wood-effectively-supports-ding'],observationState:month.monthMatchState,clauseRef:URL,kind:'case-specific-nontransformation-motif'});
   }
  }
  prepared.push({id,c,definitions});
 }
 const binding=bindConditionalPremises({sourceId,premises,allowedIds:allowed});
 if(binding.status!=='bound')return bad(binding.reason);
 const reviews=[];
 for(const p of prepared){
  const argumentsBySource=new Map(),argumentsList=[];
  for(const d of p.definitions){
   const adoption=binding.read(d.adoptionId),assumptions=d.predicateIds.map(binding.read);
   const conditionState=complete?signedAll([d.observationState,...assumptions.map(a=>a.state)]):'unresolved';
   const argumentState=complete?signedAll([conditionState,adoption.state]):'unresolved';
   const argument={id:key(p.id,d.sourceId,d.id),sourceId:d.sourceId,ruleId:d.id,axis:d.axis,kind:d.kind,clauseRef:d.clauseRef,observationState:d.observationState,adoption,assumptions,conditionState,argumentState,actualQuality:null};
   argumentsList.push(argument);
   if(!argumentsBySource.has(d.sourceId))argumentsBySource.set(d.sourceId,[]);
   argumentsBySource.get(d.sourceId).push(argument);
  }
  const sourceReviews=[...argumentsBySource].map(([sid,args])=>{
   // Opposition to a sufficient route does not oppose the quality axis.
   // Conflicting premises stay visible in arguments, not clean support.
   const evidence=args.filter(a=>a.argumentState==='supported').map(a=>({id:a.id,candidateId:p.id,sourceId:sid,axis:a.axis,sign:'support',clauseRef:a.clauseRef,observationRef:a.id}));
   return {...evaluateTransformationQuality({candidateId:p.id,sourceId:sid,evidence}),argumentIds:args.map(a=>a.id)};
  });
  const supportedAxes=[...new Set(argumentsList.filter(a=>a.argumentState==='supported').map(a=>a.axis))];
  reviews.push({candidateId:p.id,target:p.c.target,arguments:argumentsList,sourceReviews,supportedAxes,
   crossReadingTension:supportedAxes.length>1,conflictingArgumentIds:argumentsList.filter(a=>a.argumentState==='conflicting').map(a=>a.id),
   quality:{genuine:'unresolved',partial:'unresolved',nonTransformation:'unresolved',classification:null},actualTransformation:null,formationStatus:'unresolved',maintenanceStatus:'unresolved',coverageComplete:false,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,providedPremiseIds:binding.providedIds,reviews,limitations:['jiahua-not-fractional-transformation','selected-motifs-not-exhaustive','case-not-universal-rule','adoption-explicit-unverified','failed-route-not-axis-opposition','maintenance-not-quality-evidence','no-cross-source-priority','no-classification']};
}
