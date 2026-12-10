import {joinProjectionDomain} from './v57-projection-domain.mjs';
import {reviewHiddenEndpointWitness} from '../../src/features/pattern/hidden-endpoint-conditions.js';
export {reviewHiddenEndpointWitness};
const key=JSON.stringify,inc=(o,k)=>o[k]=(o[k]??0)+1;
function bucket(){return {originalWitnesses:0,hiddenEndpointWitnesses:0,states:{},blockers:{},novelContexts:0,novelByKind:{},novelByFamily:{},novelByRule:{},novelSourcePressure:0,novelOtherTargetContacts:0};}
function add(b,w,row,family){
 b.originalWitnesses++;if(!row)return;
 b.hiddenEndpointWitnesses++;inc(b.states,row.state);for(const x of row.blockers)inc(b.blockers,x);
 if(row.novelContext){b.novelContexts++;inc(b.novelByKind,w.kind);inc(b.novelByFamily,family);inc(b.novelByRule,w.ruleId);
 if(row.edges.some(e=>e.sourcePressureActorIds.length))b.novelSourcePressure++;
 if(row.edges.some(e=>e.targetBranchContactIds.length))b.novelOtherTargetContacts++;
 }
}
export function createHiddenEndpointAudit(){
 const all=bucket(),current=bucket(),chartPresence={hiddenEndpoint:0,novelContext:0};let charts=0;
 return {observeChart(result){
 const classical=result.transit.base.base.base,can=classical.resource.base.synthesis.comparison.interaction.synthesis,v3=can.base,access=v3.hidden.transit.access,cap=access.capacity;
 let seen=false,novel=false;
 for(const f of cap.frames){
 const raw=cap.v2.review.pattern.frames[f.index];
 for(const [j,s] of f.scenarios.entries()){
 const h=access.frames[f.index].scenarios[j],p=v3.hidden.frames[f.index].scenarios[j];
 if(key(s.activeLayers)!==key(h.activeLayers)||key(s.activeLayers)!==key(p.activeLayers))throw Error('hidden endpoint audit scope mismatch');
 const scope={complete:s.completeScope,profiles:s.profiles,hidden:h.hidden};
 for(const c of s.candidates){
 const rc=raw.candidates.find(x=>x.candidateId===c.candidateId),pc=p.candidates.find(x=>x.candidateId===c.candidateId);
 if(!rc||!pc)throw Error('hidden endpoint candidate missing');
 for(const {original:w,projected} of joinProjectionDomain(c,pc,rc,h.hidden)){
 const row=reviewHiddenEndpointWitness(w,projected,scope);
 add(all,w,row,rc.family);if(j===f.scenarios.length-1)add(current,w,row,rc.family);
 if(row)seen=true;if(row?.novelContext)novel=true;
 }
 }
 }
 }
 if(seen)chartPresence.hiddenEndpoint++;if(novel)chartPresence.novelContext++;charts++;
 },summary(){return {charts,all,current,chartPresence,scope:'directional-physical-hidden-target-context-not-access-or-effective-action',actualSelection:null};}};
}
