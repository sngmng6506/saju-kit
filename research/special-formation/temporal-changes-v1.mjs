import {getSaju} from '../../src/core/calendar.js';
import {analyzeBranchGroupsV2} from '../../src/core/extended-relations.js';
import {observeTransitLayers} from '../../src/features/transit/evidence.js';
import {analyzeTemporalObjectives} from './temporal-objectives-v1.mjs';

const key=(...parts)=>JSON.stringify(parts);
const groupKey=g=>key(g.type,g.members);
const unique=xs=>[...new Set(xs)];
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
const positions=['year','month','day','hour'];
const layers=['daeun','seun','wolun','ilun'];
const index=(xs,id)=>{const m=new Map(xs.map(x=>[id(x),x]));need(m.size===xs.length,'duplicate identity');return m;};
const diff=(a,b)=>({retained:a.filter(x=>b.includes(x)),entered:b.filter(x=>!a.includes(x)),exited:a.filter(x=>!b.includes(x))});
const stamp=t=>Date.UTC(t.y,t.m-1,t.d,t.hh,t.mm);
const base=()=>({version:'temporal-changes-research-v1',decisionAuthority:false,effectsConfirmed:false,actualForceChange:null,actualOutcomeChange:null,score:null});

// Enumerate only the observed four-layer inventory (at most 16 subsets).
// Use the existing membership owner rather than a second group definition.
// Minimal means inclusion-minimal, not necessarily minimum cardinality.
export function observeMinimalGroupSupports({saju,transits}){
 need(Array.isArray(transits)&&transits.length<=4&&transits.every(t=>layers.includes(t.id))&&unique(transits.map(t=>t.id)).length===transits.length,'invalid temporal layer inventory');
 const observed=observeTransitLayers(saju,transits,{crossLayerRepetitionOnly:true});
 const natal=positions.flatMap(p=>saju.pillars[p]?[saju.pillars[p].branch]:[]);
 const table=Array.from({length:2**transits.length},(_,mask)=>{
  const selected=transits.filter((_,i)=>mask&(1<<i));
  return {mask,ids:selected.map(t=>t.id),groups:new Set(analyzeBranchGroupsV2([...natal,...selected.map(t=>t.pillar.branch)]).map(groupKey))};
 });
 return observed.groups.combined.map(g=>{
  const id=groupKey(g),hits=table.filter(x=>x.groups.has(id));
  const minimal=hits.filter(x=>!hits.some(y=>y.mask!==x.mask&&(y.mask&x.mask)===y.mask));
  need(minimal.length>0,'membership owner mismatch');
  const mandatory=transits.filter(t=>minimal.every(s=>s.ids.includes(t.id))).map(t=>t.id);
  need(JSON.stringify(mandatory)===JSON.stringify(g.requiredTransitLayers),'leave-one-out parity');
  return {id,type:g.type,members:g.members,occurrences:g.occurrences,
   newMembership:g.newMembership,minimalLayerSets:minimal.map(x=>x.ids),mandatoryLayers:mandatory,
   alternativesObserved:minimal.length>1,scope:'observed-layer-inventory-only',effective:null};
 });
}
function snapshot(saju,b){
 const r=b.review,o=b.temporal.observations;
 const byLayer=index(r.layers,x=>x.layer),byArrival=index(r.arrivals,x=>x.id);
 const ref=p=>positions.includes(p)?key('natal-position',p):byLayer.get(p)?.id;
 const pairs=o.pairs.map(p=>{need(ref(p.left)&&ref(p.right),'unknown pair endpoint');return {id:key(ref(p.left),ref(p.right)),left:ref(p.left),right:ref(p.right)};});
 const groups=observeMinimalGroupSupports({saju,transits:o.layers.map(l=>({id:l.id,pillar:l.pillar}))}).map(g=>({...g,
  occurrenceIds:g.occurrences.map(x=>ref(x.id)),minimalSupportIds:g.minimalLayerSets.map(xs=>xs.map(x=>ref(x)))}));
 const contacts=[];
 for(const x of r.roleContacts)for(const l of x.layers){
  for(const c of l.rootContacts)contacts.push({id:key('role-root',x.natalActorId,l.layerId,c.position,c.rootIds,c.signals),kind:'role-root'});
  for(const c of l.stemCombinationContacts)contacts.push({id:key('role-combination',x.natalActorId,l.layerId,c.position,c.combination),kind:'role-combination'});
 }
 for(const l of r.dayContext.layers)for(const c of l.rootContacts)contacts.push({id:key('day-root',r.dayContext.natalActorId,l.layerId,c.position,c.rootIds,c.signals),kind:'day-root'});
 const refs=[];
 for(const x of r.objectiveContexts){
  const add=(a,kind,stem=null)=>{need(byArrival.has(a),'unbound arrival');refs.push({id:key(x.objectiveId,kind,stem,a),kind});};
  if(x.kind==='exact-stem-arrivals')for(const l of x.layers)for(const q of l.requirements){
   for(const a of q.exactIds)add(a,'exact-stem',q.stem);
   for(const a of q.sameElementOtherStemIds)add(a,'other-stem',q.stem);
  }else if(x.kind==='element-membership-only')for(const a of x.arrivalIds)add(a,'element-membership');
 }
 // A physical role contact is shared by its candidate refs, not copied
 // into multiple independently counted actions.
 return {layers:r.layers.map(x=>x.id),arrivals:r.arrivals.map(x=>x.id),
  pairs:[...index(pairs,x=>x.id).keys()],contacts:[...index(contacts,x=>x.id).keys()],
  objectiveArrivalRefs:[...index(refs,x=>x.id).keys()],groups};
}
// Only compute endpoints from a common birth, never trust caller evidence.
// Endpoint comparison does not imply continuity at intermediate times.
export function analyzeTemporalChanges({birth,birthBasis,gender,from,to}={}){
 const a=analyzeTemporalObjectives({birth,birthBasis,gender,target:from});
 const b=analyzeTemporalObjectives({birth,birthBasis,gender,target:to});
 need(stamp(a.temporal.calendar.target)<=stamp(b.temporal.calendar.target),'reversed temporal interval');
 need(JSON.stringify(a.natal)===JSON.stringify(b.natal),'natal scope changed');
 const out={...base(),status:a.review.status,from:a.temporal.calendar.target,to:b.temporal.calendar.target,
  scope:{completeHour:a.review.completeHour,fromDecade:a.review.decadeStatus,toDecade:b.review.decadeStatus},delta:null,
  limitations:['endpoint-difference-not-continuous-history','missing-layer-not-absence','observed-membership-not-transformation','minimal-layer-set-not-effective-supply','no-effect-or-fortune-inference']};
 if(!a.temporal.observations||!b.temporal.observations)return out;
 out.status=a.review.status==='partial'||b.review.status==='partial'?'partial':'diagnostic';
 const saju=getSaju(birth),x=snapshot(saju,a),y=snapshot(saju,b);
 const left=index(x.groups,g=>g.id),right=index(y.groups,g=>g.id);
 const membership=diff([...left.keys()],[...right.keys()]);
 const retained=membership.retained.map(id=>{
  const l=left.get(id),r=right.get(id);
  return {id,occurrenceDelta:diff(l.occurrenceIds,r.occurrenceIds),
   minimalSupportDelta:diff(l.minimalSupportIds.map(xs=>key(...xs)),r.minimalSupportIds.map(xs=>key(...xs))),effectiveChange:null};
 });
 out.delta={...Object.fromEntries(['layers','arrivals','pairs','contacts','objectiveArrivalRefs'].map(k=>[k,diff(x[k],y[k])])),
  groups:{membership,retained,from:x.groups,to:y.groups,effectiveChange:null}};
 return out;
}
