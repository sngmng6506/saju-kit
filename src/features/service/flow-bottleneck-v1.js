import {analyzeFlowOrientation,FLOW_ORIENTATION_VERSION,FLOW_ORIENTATION_CONVENTION} from './flow-orientation-v1.js';
import {SajuError} from '../../core/error.js';

export const FLOW_BOTTLENECK_VERSION='flow-bottleneck-v1-preview';
const key=JSON.stringify;
const unique=xs=>[...new Set(xs)];
// Enumerate literal witnesses, never splice different intermediate stems.
export function collectFlowWitnesses(paths,edgeEvidence){
 const lookup=new Map(edgeEvidence.map(e=>[e.edgeId,e.alternatives]));
 return paths.map(p=>{
 let witnesses=[{actorIds:[],edgeIds:[],blockers:[],screenMet:true}];
 const gaps=p.edgeIds.filter(id=>!(lookup.get(id)??[]).length);
 let firstDisconnectedEdgeId=null;
 for(const id of p.edgeIds){
 const next=witnesses.flatMap(w=>(lookup.get(id)??[]).filter(e=>!w.actorIds.length||w.actorIds.at(-1)===e.from).map(e=>({
 actorIds:w.actorIds.length?[...w.actorIds,e.to]:[e.from,e.to],edgeIds:[...w.edgeIds,e.id],
 blockers:unique([...w.blockers,...e.blockers]).sort(),screenMet:w.screenMet&&e.screen==='root-and-locality-screen-met'
 })));
 if(witnesses.length&&!next.length&&firstDisconnectedEdgeId===null)firstDisconnectedEdgeId=id;
 witnesses=next;
 }
 return {pathId:p.id,witnesses:witnesses.map(w=>({...w,id:key([p.id,w.edgeIds])})),gaps,firstDisconnectedEdgeId,actualFlow:null};
 });
}
export function analyzeFlowBottleneck(input){
 if(!input||input.policy!==FLOW_BOTTLENECK_VERSION||input.convention!==FLOW_ORIENTATION_CONVENTION)throw new SajuError('flow-bottleneck-input','유통 병목 정책을 확인해 주세요.');
 const base=analyzeFlowOrientation({...input,policy:FLOW_ORIENTATION_VERSION});
 const paths=collectFlowWitnesses(base.paths,base.base.edgeEvidence);
 const families=new Map();
 for(const p of paths)for(const w of p.witnesses){
 const id=key([w.actorIds[0],w.actorIds.at(-1)]);
 if(!families.has(id))families.set(id,[]);
 families.get(id).push(w);
 }
 const endpoints=[...families].map(([id,ws])=>{
 const interior=unique(ws.flatMap(w=>w.actorIds.slice(1,-1)));
 const masks=interior.map(actorId=>{
 const lost=ws.filter(w=>w.actorIds.slice(1,-1).includes(actorId));
 const lostIds=new Set(lost.map(w=>w.id));
 return {actorId,lostWitnessIds:[...lostIds],remainingWitnessIds:ws.filter(w=>!lostIds.has(w.id)).map(w=>w.id),allObservedWitnessesLost:lost.length===ws.length,actualNecessity:null};
 });
 return {id,sourceActorId:ws[0].actorIds[0],targetActorId:ws[0].actorIds.at(-1),witnessIds:ws.map(w=>w.id),mandatoryInteriorActorIds:masks.filter(m=>m.allObservedWitnessesLost).map(m=>m.actorId),masks,alternativeObserved:ws.length>1,actualFlow:null};
 });
 const all=paths.flatMap(p=>p.witnesses);
 const actors=base.base.occurrences.map(o=>({
 actorId:o.id,incomingActorIds:unique(all.flatMap(w=>w.actorIds.flatMap((id,i)=>id===o.id&&i?[w.actorIds[i-1]]:[]))),
 outgoingActorIds:unique(all.flatMap(w=>w.actorIds.flatMap((id,i)=>id===o.id&&i<w.actorIds.length-1?[w.actorIds[i+1]]:[]))),
 mandatoryEndpointIds:endpoints.filter(e=>e.mandatoryInteriorActorIds.includes(o.id)).map(e=>e.id),actualFlow:null
 }));
 return {version:FLOW_BOTTLENECK_VERSION,convention:base.convention,status:base.status,base,paths,endpoints,actors,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['observed-bounded-paths-only','actor-mask-not-counterfactual-chart','shared-root-not-independent','missing-literal-path-not-confirmed-blockage','screen-not-effective-flow','partial-mandatory-only-among-observed-witnesses']};
}
