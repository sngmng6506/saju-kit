import {getSaju} from '../../core/calendar.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {elementRelation} from '../../core/elements.js';
import {compareForceProfiles} from '../../core/relative-force.js';
import {analyzePatternActionConditionsV2,PATTERN_ACTION_CONDITIONS_V2_VERSION} from './pattern-action-conditions-v2.js';
import {SajuError} from '../../core/error.js';
export const PATTERN_ACTION_CAPACITY_VERSION='pattern-action-capacity-v1-preview';
const key=JSON.stringify,unique=xs=>[...new Set(xs)],subset=(a,b)=>a.every(x=>b.includes(x));
const relation=(a,b,kind)=>{const r=elementRelation(a.element,b.element);return r.type===kind&&(kind==='same'||r.direction==='left-to-right');};
const observed=(xs,complete)=>xs.length?true:complete?false:null;
const seasonOf={인:'wood',묘:'wood',진:'wood',사:'fire',오:'fire',미:'fire',신:'metal',유:'metal',술:'metal',해:'water',자:'water',축:'water'};
function projectProfiles(frame,s,month,complete){
 const actors=frame.actors.filter(a=>subset(a.requiredTransitLayers,s.activeLayers)),rows=new Map(s.rows.map(r=>[r.actorId,r]));
 const rootIndex=new Map(frame.rootReviews.map(r=>[r.actorId,new Map(r.roots.map(x=>[x.id,x]))]));
 const contacts=frame.contacts.filter(c=>c.type==='stem.combine'&&subset(c.requiredTransitLayers,s.activeLayers));
 const byId=new Map(actors.map(a=>{
 const row=rows.get(a.id),roots=row.unclashedSubstantialRootIds.map(id=>rootIndex.get(a.id).get(id));
 const principalRelation=elementRelation(month.principalElement,a.element),seasonRelation=elementRelation(month.seasonElement,a.element);
 const positive=r=>r.type==='same'||r.type==='generate'&&r.direction==='left-to-right';
 const profile={actorId:a.id,stem:a.stem,element:a.element,scope:a.scope,slot:a.slot,rootIds:roots.map(r=>r.id),rootPositions:unique(roots.map(r=>r.slot)),exactRootIds:roots.filter(r=>r.match==='exact-stem').map(r=>r.id),combinationContactIds:contacts.filter(c=>c.slots.includes(a.slot)).map(c=>c.id),principalRelation,seasonRelation,
 axes:{exactSubstantial:observed(roots.filter(r=>r.match==='exact-stem'),complete),anySubstantial:row.unclashedRootObserved,ownPillarSubstantial:observed(roots.filter(r=>r.slot===a.slot),complete),monthSubstantial:observed(roots.filter(r=>r.slot==='month'),complete),principalSupport:positive(principalRelation),seasonSupport:positive(seasonRelation)},actualForce:null};
 return [a.id,profile];
 }));
 for(const a of actors){
 const profile=byId.get(a.id);
 const donors=actors.filter(b=>b.id!==a.id&&(relation(b,a,'generate')||relation(b,a,'same'))).map(b=>{
 const p=byId.get(b.id);
 return {actorId:b.id,kind:relation(b,a,'same')?'peer':'generation',rootIds:p.rootIds,combinationContactIds:p.combinationContactIds,sharedRootSlots:profile.rootPositions.filter(x=>p.rootPositions.includes(x)),actualSupply:null};
 });
 // Only literal roots can start a donor chain; never bootstrap mutual
 // supply or treat a seasonal relation as an actual force budget.
 const rooted=donors.filter(d=>d.rootIds.length>0&&!d.combinationContactIds.length);
 profile.donors=donors;
 profile.rootedGenerationIds=rooted.filter(d=>d.kind==='generation').map(d=>d.actorId);
 profile.rootedPeerIds=rooted.filter(d=>d.kind==='peer').map(d=>d.actorId);
 profile.axes.rootedVisibleGeneration=observed(profile.rootedGenerationIds,complete);
 profile.axes.rootedVisiblePeer=observed(profile.rootedPeerIds,complete);
 profile.basis=profile.rootIds.length?'direct-root-observed':profile.rootedGenerationIds.length?'rooted-generation-observed':profile.axes.principalSupport||profile.axes.seasonSupport?'seasonal-context-only':complete?'no-covered-supply-observed':'unresolved';
 profile.localGenerationNodes=profile.rootedGenerationIds;
 profile.localPeerNodes=profile.rootedPeerIds;
 }
 return {actors,profiles:[...byId.values()],byId};
}
export function analyzePatternActionCapacity(input){
 if(!input||input.policy!==PATTERN_ACTION_CAPACITY_VERSION||input.target!==undefined)throw new SajuError('pattern-action-capacity-input','작용 근거 고도화 정책과 시점을 확인해 주세요.');
 const v2=analyzePatternActionConditionsV2({...input,policy:PATTERN_ACTION_CONDITIONS_V2_VERSION});
 const chart=getSaju(input.birth),branch=chart.pillars.month.branch;
 const month=v2.status==='restricted'?null:{branch,principalElement:getHiddenStems(branch).find(h=>h.role==='principal').element,seasonElement:seasonOf[branch],commandResolved:false};
 const frames=v2.frames.map(f=>{
 const action=v2.review.action.frames[f.index],review=v2.review.frames[f.index];
 return {index:f.index,target:f.target,status:f.status,scenarios:f.scenarios.map((s,j)=>{
 const raw=action.scenarios[j],old=review.scenarios[j];
 if(key(raw.activeLayers)!==key(s.activeLayers)||key(old.activeLayers)!==key(s.activeLayers))throw Error('capacity scope mismatch');
 const {actors,profiles,byId}=projectProfiles(action,raw,month,s.completeScope);
 const edges=new Map(old.edges.map(e=>[e.id,e]));
 const candidates=s.candidates.map(c=>({candidateId:c.candidateId,witnesses:c.witnesses.map(w=>{
 const results=w.edges.map(e=>{
 const edge=edges.get(e.edgeId),from=byId.get(edge.fromActorId),to=byId.get(edge.toActorId);
 const relative=from&&to?compareForceProfiles(from,to,{completeHour:s.completeScope}):null;
 // This is a comparison of declared observation axes, not a strength ratio.
 const protections=e.pressure.filter(p=>p.kind==='external-control-contact').map(p=>{
 const threat=byId.get(p.actorId);
 const helpers=actors.filter(h=>h.id!==edge.fromActorId&&h.id!==p.actorId).flatMap(h=>{
 const helper=byId.get(h.id);
 const direct=from&&relation(h,threat,'control'),mediates=from&&relation(threat,h,'generate')&&relation(h,from,'generate');
 return direct||mediates?[{actorId:h.id,kind:direct?'protection':'mediation',rootIds:helper.rootIds,combinationContactIds:helper.combinationContactIds,actualProtection:null}]:[];
 });
 return {threatActorId:p.actorId,threatBasis:threat.basis,helpers,actualResolution:null};
 });
 const ready=s.completeScope&&from&&to;
 const state=!ready?'basis-unresolved':edge.kind==='combine'?e.state==='combination-contact-observed'?'combination-review':'basis-unresolved':from.basis==='direct-root-observed'?'direct-root-direction':from.basis==='rooted-generation-observed'?'indirect-supply-direction':'basis-unresolved';
 return {edgeId:e.edgeId,fromActorId:edge.fromActorId,toActorId:edge.toActorId,kind:edge.kind,state,previousState:e.state,sourceBasis:from?.basis??null,targetBasis:to?.basis??null,relative,protections,original:e,actualEffect:null};
 });
 const state=!s.completeScope?'scope-incomplete':!results.length?'co-presence-only':results.some(e=>e.state==='basis-unresolved')?'basis-unresolved':results.some(e=>e.kind==='combine')?'combination-review':results.some(e=>e.state==='indirect-supply-direction')?'route-with-indirect-supply':'direct-root-route';
 return {ruleId:w.ruleId,witnessId:w.witnessId,kind:w.kind,threatRuleId:w.threatRuleId,threatWitnessId:w.threatWitnessId,state,previousState:w.state,edges:results,unresolvedClassicalConditions:w.unresolvedClassicalConditions,actualEffect:null};
 }),actualOutcome:null}));
 return {activeLayers:s.activeLayers,completeScope:s.completeScope,profiles,candidates,actualOutcome:null};
 }),actualOutcome:null};
 });
 return {version:PATTERN_ACTION_CAPACITY_VERSION,status:v2.status,completeHour:v2.completeHour,month,v2,frames,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:['natal-month-fixed','seasonal-context-not-command-certification','rooted-visible-donor-not-effective-supply','no-recursive-supply-or-physical-locality-assumption','observation-axis-order-not-force-ranking','protection-candidate-not-threat-removal','combination-transformation-unresolved','hidden-access-unresolved','no-actual-effect-or-selection']};
}
