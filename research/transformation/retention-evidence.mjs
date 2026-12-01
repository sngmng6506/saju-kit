import {stemInfo} from '../../src/core/elements.js';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const eq=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
const exists=(xs,complete)=>xs.length?'supported':complete?'opposed':'unresolved';
const absent=(xs,complete)=>xs.length?'opposed':complete?'supported':'unresolved';
const sort=xs=>[...new Set(xs)].sort();

// Audit the existing effective predicates rather than mint new assumptions.
// A literal slot, an uncontested substantial slot, and an enumerated route
// are different observations. None is proof of an effective root or retention.
export function reviewRetentionEvidence({competition,stages}={}){
 const base={version:'retention-evidence-v1',decisionAuthority:false,actualRetention:null,actualTransformation:null,coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,reviews:[]});
 const complete=competition?.coverage?.visibleStemPairsComplete,expected=complete?'diagnostic':'partial';
 const candidates=index(competition?.candidates,'id'),natal=stages?.natalActions,ret=natal?.context?.retention,shared=natal?.context?.shared,environment=stages?.branchEnvironment,access=stages?.environmentalRootAccess,formation=stages?.formationScenarios,quality=stages?.qualityScenarios;
 if(typeof complete!=='boolean'||competition.decisionAuthority!==false||!candidates||[natal,ret,shared,environment,access,formation,quality].some(x=>x?.status!==expected||x.decisionAuthority!==false)||[environment,access].some(x=>x.actualRetention!==null||x.coverageComplete!==false)||access.actualSupply!==null||access.allocation!==null||!Array.isArray(access.providedPremiseIds)||access.providedPremiseIds.length||!Array.isArray(formation.providedPremiseIds)||formation.providedPremiseIds.length||!Array.isArray(quality.providedPremiseIds)||quality.providedPremiseIds.length)return bad('scope');
 const maps=[ret,environment,access,formation,quality].map(x=>index(x.reviews,'candidateId'));
 const edges=index(shared.actions,'edgeId'),actors=index(shared.occurrences,'occurrenceId'),slots=index(shared.rootSlots,'id'),branches=index(environment.branches,'position');
 if(!edges||!actors||!slots||!branches||maps.some(m=>!m||!eq([...m.keys()],[...candidates.keys()])))return bad('inventory');
 const envSlots=index(environment.branches.flatMap(b=>b.slots.map(s=>({...s,position:b.position,branch:b.branch,earthMoistureClass:b.earthMoistureClass}))),'id');
 if(!envSlots||!eq([...envSlots.keys()],[...slots.keys()])||[...envSlots.values()].some(s=>s.actualAccess!==null||['position','element','role','state'].some(k=>s[k]!==slots.get(s.id)[k])))return bad('slot-replay');
 const reviews=[];
 for(const [id,c] of candidates){
  const [r,e,a,f,q]=maps.map(m=>m.get(id));
  const ps=index(r.participants,'occurrenceId'),es=index(e.participants,'occurrenceId'),as=index(a.participants,'occurrenceId');
  if(!ps||!es||!as||!eq([...ps.keys()],c.participants.map(p=>'visible:'+p))||!eq([...ps.keys()],[...es.keys()])||!eq([...ps.keys()],[...as.keys()])||[r,e,a,f,q].some(x=>x.target!==c.target||x.decisionAuthority!==false)||r.retentionStatus!=='unresolved'||a.actualRetention!==null||f.formationStatus!=='unresolved'||q.actualTransformation!==null||q.quality?.classification!==null)return bad('candidate-binding');
  const participants=[];
  for(const [occurrenceId,p] of ps){
   const b=es.get(occurrenceId),v=as.get(occurrenceId),actor=actors.get(occurrenceId),stem=c.stems[c.participants.indexOf(p.position)];
   if(!actor||actor.layer!=='visible'||actor.element!==stemInfo(stem).element||actor.rootEffect!==null||p.effectiveRetention!==null||b.actualRetention!==null||v.actualRetention!==null||v.actualAccess!==null||b.element!==actor.element||v.element!==actor.element||JSON.stringify(p.root)!==JSON.stringify(actor)||!Array.isArray(v.alternatives)||typeof v.pathCoverageComplete!=='boolean'||v.pathCoverageComplete!==access.pathCoverageComplete||v.conditionalAccessState!=='unresolved')return bad('participant-binding');
   const matching=[...envSlots.values()].filter(s=>s.element===actor.element);
   const exact=matching.filter(s=>s.stem===stem),substantial=matching.filter(s=>s.role!=='residual'),clean=substantial.filter(s=>s.state==='uncontested-substantial-observation'),disrupted=substantial.filter(s=>s.state!=='uncontested-substantial-observation');
   if(!eq(b.matchingSlots.map(s=>s.slotId),matching.map(s=>s.id))||!eq(actor.uncontestedRootIds,clean.map(s=>s.id))||!eq(actor.contestedRootIds,disrupted.map(s=>s.id)))return bad('root-coverage');
   const incoming=[...edges.values()].filter(x=>x.to===occurrenceId),outgoing=[...edges.values()].filter(x=>x.from===occurrenceId);
   if(!eq(p.generating.map(x=>x.edgeId),incoming.filter(x=>x.kind==='generate').map(x=>x.edgeId))||!eq(p.controlling.map(x=>x.edgeId),incoming.filter(x=>x.kind==='control').map(x=>x.edgeId))||!eq(p.outgoing.map(x=>x.edgeId),outgoing.map(x=>x.edgeId))||[...incoming,...outgoing].some(x=>x.effective!==null))return bad('action-coverage');
   const actions=xs=>xs.map(x=>({edgeId:x.edgeId,from:x.from,to:x.to,kind:x.kind,sourceLayer:actors.get(x.from)?.layer,targetLayer:actors.get(x.to)?.layer,actualEffect:null}));
   const direct=v.alternatives.filter(x=>!x.linkIds.length),indirect=v.alternatives.filter(x=>x.linkIds.length);
   if(v.alternatives.some(x=>x.actualAccess!==null||x.actualSupply!==null||x.conditionalPathState!=='unresolved'||!envSlots.has(x.root.id)))return bad('path-authority');
   const facts=[
    ['literal-exact-slot-absent',absent(exact,complete),exact.map(s=>s.id),'literal-exact-stem'],
    ['literal-element-slot-absent',absent(matching,complete),matching.map(s=>s.id),'literal-same-element'],
    ['substantial-element-slot-absent',absent(substantial,complete),substantial.map(s=>s.id),'non-residual-slot'],
    ['uncontested-substantial-slot-observed',exists(clean,complete),clean.map(s=>s.id),'native-root-screen'],
    ['disrupted-substantial-slot-observed',exists(disrupted,complete),disrupted.map(s=>s.id),'native-root-screen'],
    ['direct-root-path-observed',exists(direct,v.pathCoverageComplete),direct.map(x=>x.pathId),'native-enumerated-frontier'],
    ['indirect-supply-path-observed',exists(indirect,v.pathCoverageComplete),indirect.map(x=>x.pathId),'native-enumerated-frontier'],
    ['incoming-generation-observed',exists(p.generating,complete),p.generating.map(x=>x.edgeId),'natal-action-inventory'],
    ['incoming-control-observed',exists(p.controlling,complete),p.controlling.map(x=>x.edgeId),'natal-action-inventory'],
    ['outgoing-generation-observed',exists(outgoing.filter(x=>x.kind==='generate'),complete),outgoing.filter(x=>x.kind==='generate').map(x=>x.edgeId),'natal-action-inventory']
   ].map(([kind,state,refs,scope])=>({id:key(occurrenceId,kind),kind,state,refs:sort(refs),scope,actualEffect:null}));
   participants.push({occurrenceId,stem,element:actor.element,facts,matchingSlots:matching,rootDefinitionDivergence:complete&&matching.length>0&&substantial.length===0,
    incomingGeneration:actions(p.generating),incomingControl:actions(p.controlling),outgoingGeneration:actions(outgoing.filter(x=>x.kind==='generate')),outgoingControl:actions(outgoing.filter(x=>x.kind==='control')),
    nativePathRefs:v.alternatives.map(x=>x.pathId),effectiveRootAccess:'unresolved',effectiveSupport:'unresolved',effectiveInjury:'unresolved',effectiveDrain:'unresolved',actualRetention:null});
  }
  const audit=new Map();
  const add=(premise,owner,ruleId,kind,related)=>{
   if(!premise||!valid(premise.id)||premise.state!=='unresolved'||premise.verified!==false||premise.evidenceForFormation!==false)throw Error('promoted source premise');
   if(!audit.has(premise.id))audit.set(premise.id,{premiseId:premise.id,kind,owner,ruleIds:[],relatedObservationIds:[],automaticBinding:false,state:'unresolved',reason:kind==='adoption'?'interpretive-adoption-not-observation':kind==='ambiguous-rootlessness'?'literal-and-effective-rootlessness-not-equivalent':'effective-or-contextual-predicate-not-entailed'});
   const row=audit.get(premise.id);
   row.ruleIds.push(ruleId);row.relatedObservationIds=sort([...row.relatedObservationIds,...related]);
  };
  const allFacts=participants.flatMap(p=>p.facts);
  const refs=(...kinds)=>allFacts.filter(x=>kinds.includes(x.kind)).map(x=>x.id);
  if(f.reading)add(f.reading.adoption,'formationScenarios',f.reading.readingId,'adoption',[]);
  for(const x of f.exceptions)for(const premise of x.assumptions)add(premise,'formationScenarios',x.sourceId,'effective-or-contextual',refs('incoming-generation-observed','incoming-control-observed','indirect-supply-path-observed'));
  for(const x of q.arguments){
   add(x.adoption,'qualityScenarios',x.ruleId,'adoption',[]);
   for(const premise of x.assumptions){
    const isRen= x.ruleId==='ding-day-spring-ren-rootless'&&premise.id===key(id,x.sourceId,'predicate','ren-without-root');
    const related=isRen?participants.filter(p=>p.stem==='임').flatMap(p=>p.facts.filter(z=>z.kind.endsWith('slot-absent')).map(z=>z.id)):refs('incoming-generation-observed','incoming-control-observed','outgoing-generation-observed','direct-root-path-observed','indirect-supply-path-observed');
    add(premise,'qualityScenarios',x.ruleId,isRen?'ambiguous-rootlessness':'effective-or-contextual',related);
   }
  }
  reviews.push({candidateId:id,target:c.target,participants,sourcePremiseAudit:[...audit.values()],automaticallyBoundPremiseIds:[],actualRetention:null,actualTransformation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,reviews,limitations:['literal-absence-not-effective-rootlessness','uncontested-not-effective','path-coverage-not-physical-coverage','outgoing-generation-not-proven-drain','source-premises-not-auto-asserted','no-new-premises']};
}
