import {bindConditionalPremises} from './conditional-premise-contract.mjs';
import {evaluateRootAccessPolicy} from './root-access-policy.mjs';
import {reviewSupplyPathSharing} from './supply-path-sharing.mjs';
import {signedAll,signedAny} from './signed-logic.mjs';

const key=(...xs)=>JSON.stringify(xs);
const valid=x=>typeof x==='string'&&x.trim().length>0;
const index=(xs,k)=>Array.isArray(xs)&&Array.from(xs).every(x=>x&&valid(x[k]))&&new Set(xs.map(x=>x[k])).size===xs.length?new Map(xs.map(x=>[x[k],x])):null;
const eq=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&new Set(a).size===a.length&&new Set(b).size===b.length&&a.every(x=>b.includes(x));
const rootGate=id=>key('root-environment-compatible',id);
const linkGate=id=>key('link-environment-compatible',id);

// A stricter, explicitly assumed compatibility screen over the existing
// root-seeded paths. It is not a classical necessity or an efficacy rule.
// The same slot or link receives the same premise across all candidates.
export function reviewEnvironmentalRootAccess({context,environment,sourceId,premises=[]}={}){
 const base={version:'environmental-root-access-v1',decisionAuthority:false,actualAccess:null,actualSupply:null,actualRetention:null,allocation:null,coverageComplete:false};
 const bad=reason=>({...base,status:'invalid-evidence',reason,reviews:[]});
 const complete=environment?.completeHour,expected=complete?'diagnostic':'partial';
 if(typeof complete!=='boolean'||environment.status!==expected||environment.decisionAuthority!==false||environment.actualClimate!==null||environment.actualRetention!==null||environment.actualSupply!==null||environment.coverageComplete!==false||context?.status!==expected||context.decisionAuthority!==false)return bad('scope');
 const native=context.network,sharing=reviewSupplyPathSharing({replenishment:native});
 if(sharing.status!==expected||native.completeHour!==complete)return bad(sharing.reason??'network');
 const branches=index(environment.branches,'position'),nodes=index(native.nodes,'id'),links=index(native.links,'id'),vars=index(native.network.variables,'id'),cs=index(context.reviews,'candidateId'),es=index(environment.reviews,'candidateId');
 if(!branches||!nodes||!links||!vars||!cs||!es||!eq([...cs.keys()],[...es.keys()])||branches.size!==(complete?4:3))return bad('inventory');
 const slots=new Map();
 for(const b of branches.values()){
  if(!valid(b.branch)||![null,'wet-earth','dry-earth'].includes(b.earthMoistureClass)||b.actualMoisture!==null||b.actualThermalEffect!==null||!Array.isArray(b.slots))return bad('branch-scope');
  for(const s of b.slots){
   if(!s||!valid(s.id)||s.id!==('hidden:'+b.position+':'+s.stem)||slots.has(s.id)||s.actualAccess!==null||!['principal','middle','residual'].includes(s.role))return bad('slot-scope');
   slots.set(s.id,{...s,position:b.position,branch:b.branch,earthMoistureClass:b.earthMoistureClass});
  }
 }
 const branchRef=position=>{const b=branches.get(position);return {position,branch:b.branch,earthMoistureClass:b.earthMoistureClass};};
 for(const n of nodes.values()){
  if(!branches.has(n.position)||!Array.isArray(n.rootIds)||!Array.isArray(n.occurrenceIds)||new Set(n.occurrenceIds).size!==n.occurrenceIds.length||n.rootIds.some(id=>!slots.has(id)||slots.get(id).element!==n.element||slots.get(id).role==='residual'))return bad('node-root-binding');
  if(n.kind==='local-branch-constituents'&&n.occurrenceIds.some(id=>slots.get(id)?.position!==n.position||slots.get(id)?.element!==n.element))return bad('constituent-binding');
 }
 const targets=index(sharing.targets,'targetId'),prepared=[],environmentIds=new Set();
 for(const [id,c] of cs){
  const e=es.get(id),ps=index(e.participants,'occurrenceId'),cp=index(c.participants,'occurrenceId');
  if(!ps||!cp||cp.size!==2||!eq([...ps.keys()],[...cp.keys()])||e.actualTransformation!==null||e.decisionAuthority!==false||c.allocation!==null)return bad('candidate-binding');
  const participants=[];
  for(const a of cp.values()){
   const p=ps.get(a.occurrenceId),n=nodes.get(a.nodeId),row=targets.get(a.nodeId);
   if(!n||!n.occurrenceIds.includes(a.occurrenceId)||p.element!==n.element||p.ownBranch!==branches.get(n.position).branch||p.ownBranchMoistureClass!==branches.get(n.position).earthMoistureClass||p.actualRetention!==null||a.effectiveRootAccess!==null||a.effectiveRetention!==null||!Array.isArray(a.alternatives)||a.pathStatus!==sharing.pathStatus)return bad('participant-binding');
   if(sharing.pathCoverageComplete&&!row||!sharing.pathCoverageComplete&&a.alternatives.length)return bad('path-coverage');
   const paths=[];
   for(const x of row?.paths??[]){
    const s=slots.get(x.rootId),seed=nodes.get(x.seedNodeId);
    if(!s||!seed)return bad('seed-binding');
    const contextIds=[rootGate(x.rootId),...x.linkIds.map(linkGate)];
    contextIds.forEach(id=>environmentIds.add(id));
    const steps=x.linkIds.map(id=>{
     const l=links.get(id),from=nodes.get(l.from),to=nodes.get(l.to);
     return {linkId:id,kind:l.kind,fromNodeId:from.id,toNodeId:to.id,donorOccurrenceIds:[...from.occurrenceIds],recipientOccurrenceIds:[...to.occurrenceIds],donorEnvironment:branchRef(from.position),recipientEnvironment:branchRef(to.position),nativeContext:l.context??null,concerns:[...(l.concerns??[])],actualOperation:null};
    });
    paths.push({pathId:x.pathId,root:s,seedNodeId:seed.id,seedEnvironment:branchRef(seed.position),linkIds:x.linkIds,steps,contextIds});
   }
   participants.push({a,p,paths});
  }
  prepared.push({id,e,participants});
 }
 if([...environmentIds].some(id=>vars.has(id)))return bad('premise-collision');
 const bound=bindConditionalPremises({sourceId,premises,allowedIds:new Set([...vars.keys(),...environmentIds])});
 if(bound.status!=='bound')return bad(bound.reason);
 const policy=evaluateRootAccessPolicy({context,sourceId,premises:bound.providedIds.filter(id=>vars.has(id)).map(bound.read)});
 if(policy.status!==sharing.pathStatus||policy.decisionAuthority!==false)return bad(policy.reason??'native-policy');
 const evaluated=index(policy.reviews,'candidateId');
 if(!evaluated||!eq([...evaluated.keys()],[...cs.keys()]))return bad('policy-coverage');
 const reviews=[];
 for(const c of prepared){
  const prior=index(evaluated.get(c.id).participants,'occurrenceId'),participants=[];
  if(!prior)return bad('policy-participants');
  for(const {a,p,paths} of c.participants){
   const r=prior.get(a.occurrenceId);
   if(!r||r.alternatives.length!==paths.length)return bad('policy-path-coverage');
   const byPath=new Map(r.alternatives.map(x=>[key(a.nodeId,x.rootId,x.seedNodeId,x.linkIds),x]));
   if(byPath.size!==paths.length)return bad('policy-path-identity');
   const alternatives=[];
   for(const x of paths){
    const nativePath=byPath.get(x.pathId);if(!nativePath)return bad('policy-path-binding');
    const compatibility=x.contextIds.map(bound.read);
    const environmentState=signedAll(compatibility.map(p=>p.state));
    alternatives.push({...x,nativePremises:nativePath.conditions,compatibilityPremises:compatibility,nativeState:nativePath.status,environmentState,conditionalPathState:signedAll([nativePath.status,environmentState]),actualAccess:null,actualSupply:null});
   }
   const covered=sharing.pathCoverageComplete;
   participants.push({occurrenceId:a.occurrenceId,nodeId:a.nodeId,element:p.element,alternatives,nativeAccessState:r.status,conditionalAccessState:covered?signedAny(alternatives.map(x=>x.conditionalPathState),{complete:true}):'unresolved',pathCoverageComplete:covered,actualAccess:null,actualRetention:null});
  }
  reviews.push({candidateId:c.id,target:c.e.target,participants,allocation:null,actualRetention:null,actualTransformation:null,decisionAuthority:false});
 }
 return {...base,status:expected,completeHour:complete,sourceId,pathStatus:sharing.pathStatus,pathCoverageComplete:sharing.pathCoverageComplete,providedPremiseIds:bound.providedIds,reviews,limitations:['native-frontier-only','environment-compatibility-explicit-assumption','no-hidden-slot-promotions','no-universal-necessity','no-actual-access-or-retention']};
}
