import {analyzeTemporalWitnesses} from './temporal-witnesses-v1.mjs';
const id=(...xs)=>JSON.stringify(xs);
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const unique=xs=>[...new Set(xs)];
const stamp=t=>Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm);
function diff(a,b){
 const left=new Set(a),right=new Set(b);
 return {retained:a.filter(k=>right.has(k)),entered:b.filter(k=>!left.has(k)),exited:a.filter(k=>!right.has(k))};
}
function snapshot(r){
 const ledger=new Map(),actors=new Map(),contexts=[];
 for(const a of r.actors){
  const refs=[];
  const add=(layer,kind,evidence)=>{
   const key=id(a.id,layer.layerId,kind,evidence);
   need(!ledger.has(key),'duplicate actor contact identity');
   ledger.set(key,{id:key,actorId:a.id,layerId:layer.layerId,kind,evidence,effective:null});refs.push(key);
  };
  for(const l of a.layers){
   if(a.layer==='group'){
    for(const c of l.constituentContacts)add(l,'group-slot',c);
    if(l.sameMemberBranch)add(l,'group-member-branch',{sameMemberBranch:true});
   }else{
    for(const c of l.rootContacts)add(l,'root-or-local-slot',c);
    for(const c of l.stemCombinationContacts)add(l,'visible-combination',c);
    for(const c of l.arrivals)add(l,'arrival-relation',c);
   }
  }
  need(!actors.has(a.id),'duplicate actor');actors.set(a.id,refs);
 }
 const bind=(w,scope,scopeId,actorIds)=>{
  need(actorIds.every(k=>actors.has(k)),'unbound context actor');
  contexts.push({id:id(w.id,scope,scopeId),witnessId:w.id,candidateId:w.candidateId,scope,scopeId,actorIds,
   contactIds:unique(actorIds.flatMap(k=>actors.get(k)))});
 };
 for(const w of r.witnesses){
  bind(w,'mandatory',null,w.mandatoryActorIds);
  for(const a of w.alternatives)bind(w,'anchor-alternative',a.id,a.actorIds);
  if(w.exceptionContext)for(const kind of ['visibleHurtingActorIds','wealthActorIds','resourceActorIds'])
   bind(w,'exception-auxiliary',kind,w.exceptionContext[kind]);
 }
 return {ledger,contexts};
}
// Endpoints only. Shared physical observations remain one ledger entry;
// each witness scope keeps independent references, never a pooled route.
export function analyzeTemporalWitnessChanges({birth,birthBasis,gender,from,to}={}){
 const a=analyzeTemporalWitnesses({birth,birthBasis,gender,target:from}),b=analyzeTemporalWitnesses({birth,birthBasis,gender,target:to});
 const x=a.witnessReview,y=b.witnessReview;
 need(stamp(a.temporal.calendar.target)<=stamp(b.temporal.calendar.target),'reversed temporal interval');
 need(JSON.stringify(a.natal)===JSON.stringify(b.natal)&&JSON.stringify(x.witnesses)===JSON.stringify(y.witnesses)&&JSON.stringify(x.candidates)===JSON.stringify(y.candidates),'natal witness scope changed');
 const out={version:'temporal-witness-changes-research-v1',status:x.status==='partial'||y.status==='partial'?'partial':x.status,
  from:a.temporal.calendar.target,to:b.temporal.calendar.target,completeHour:x.completeHour,decadeScope:{from:x.decadeStatus,to:y.decadeStatus},
  decisionAuthority:false,actualOutcomeChange:null,actualForceChange:null,delta:null,
  limitations:['endpoint-only','missing-layer-not-absence','contact-not-effective-action','no-alternative-pooling','no-exception-activation']};
 if(!a.temporal.observations||!b.temporal.observations)return out;
 const left=snapshot(x),right=snapshot(y);
 need(left.contexts.length===right.contexts.length,'context count changed');
 const contexts=left.contexts.map((l,i)=>{
  const r=right.contexts[i];need(l.id===r.id&&JSON.stringify(l.actorIds)===JSON.stringify(r.actorIds),'context identity changed');
  return {id:l.id,witnessId:l.witnessId,candidateId:l.candidateId,scope:l.scope,scopeId:l.scopeId,actorIds:l.actorIds,contacts:diff(l.contactIds,r.contactIds),effectiveChange:null};
 });
 out.delta={physical:diff([...left.ledger.keys()],[...right.ledger.keys()]),fromContacts:[...left.ledger.values()],toContacts:[...right.ledger.values()],contexts};
 return out;
}
