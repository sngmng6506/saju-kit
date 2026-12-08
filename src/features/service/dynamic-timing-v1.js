import {analyzeDynamicPalace,DYNAMIC_PALACE_VERSION} from './dynamic-palace-v1.js';
import {DYNAMIC_CONTACT_CONVENTION} from './dynamic-contact-v1.js';
import {SajuError} from '../../core/error.js';

export const DYNAMIC_TIMING_VERSION='dynamic-timing-v1-preview';
const key=JSON.stringify;
// Identity describes a structural predicate, not the specific luck pillar.
function observations(base,i){
 const f=base.frames[i],pairs=base.base.frames[i],joint=base.base.base.frames[i],native=base.base.base.base.frames[i];
 const rows=[];
 const add=(family,identity,ids,sets,detail)=>rows.push({id:key([family,identity]),family,identity,evidenceIds:ids,minimalLayerSets:sets,detail});
 for(const g of joint.groups.filter(g=>g.newMembership))add('group',g.id,[g.id],g.minimalLayerSets,{type:g.type,members:g.members});
 for(const c of joint.contactFamilies)add('contact-family',c.id,c.linkIds,c.minimalLayerSets,{natalContactId:c.natalContactId,kind:c.kind,sharedPositions:c.sharedPositions});
 for(const c of joint.jointEndpointContacts)add('joint-endpoints',c.id,c.familyIds,c.minimalLayerSets,{natalContactId:c.natalContactId});
 for(const p of pairs.pairs)for(const signal of p.signals)add('pillar-pair',key([p.id,signal]),[p.id],[p.requiredTransitLayers],{scope:p.scope,signal,slots:[p.left.id,p.right.id]});
 for(const c of f.contacts)add('palace-contact',c.id,[c.id],[c.requiredTransitLayers],{palaceId:c.palaceId,kind:c.kind});
 return {target:f.target,status:f.status,missingLayers:native.missingLayers,layers:native.layers,rows:rows.map(r=>({...r,actualEffect:null}))};
}
function state(f,id,completeHour){
 const row=f.rows.find(r=>r.id===id);
 if(row)return 'observed';
 return f.status==='unavailable'||f.missingLayers.length||!completeHour?'unknown':'not-observed';
}
function signature(f,r){
 const sets=r.minimalLayerSets.map(s=>[...s].sort()).sort((a,b)=>key(a).localeCompare(key(b)));
 const used=new Set(sets.flat());
 return key([sets,f.layers.filter(l=>used.has(l.id)).map(l=>[l.id,l.pillar?.text]).sort((a,b)=>a[0].localeCompare(b[0]))]);
}
// Runs are consecutive samples, not proof of continuous presence.
function extract(id,frames,completeHour){
 const states=frames.map(f=>state(f,id,completeHour)),runs=[];
 let i=0;
 while(i<states.length){
 if(states[i]!=='observed'){i++;continue;}
 const first=i;while(i+1<states.length&&states[i+1]==='observed')i++;
 const last=i,segments=[];
 for(let j=first;j<=last;j++){
 const row=frames[j].rows.find(r=>r.id===id),sig=signature(frames[j],row),prev=segments.at(-1);
 if(prev?.signature===sig)prev.lastIndex=j;
 else segments.push({firstIndex:j,lastIndex:j,signature:sig,minimalLayerSets:row.minimalLayerSets});
 }
 runs.push({firstIndex:first,lastIndex:last,sampleCount:last-first+1,firstObserved:frames[first].target,lastObserved:frames[last].target,
 onset:{previousIndex:first?first-1:null,previousState:first?states[first-1]:null,kind:first===0?'left-censored':states[first-1]==='unknown'?'unknown-boundary':'sample-bracket'},
 end:{nextIndex:last+1<states.length?last+1:null,nextState:states[last+1]??null,kind:last===states.length-1?'right-censored':states[last+1]==='unknown'?'unknown-boundary':'sample-bracket'},
 segments:segments.map(({signature,...s})=>s),continuousConfirmed:null,actualEvent:null});
 i++;
 }
 const sample=frames.flatMap(f=>f.rows).find(r=>r.id===id);
 return {id,family:sample.family,identity:sample.identity,detail:sample.detail,states,runs,actualEvent:null};
}
export function analyzeDynamicTiming(input){
 if(!input||input.policy!==DYNAMIC_TIMING_VERSION||input.convention!==DYNAMIC_CONTACT_CONVENTION)throw new SajuError('dynamic-timing-input','응기 관측 정책을 확인해 주세요.');
 const base=analyzeDynamicPalace({...input,policy:DYNAMIC_PALACE_VERSION});
 const frames=base.frames.map((_,i)=>observations(base,i));
 const ids=[...new Set(frames.flatMap(f=>f.rows.map(r=>r.id)))];
 return {version:DYNAMIC_TIMING_VERSION,convention:base.convention,status:base.status,completeHour:base.completeHour,base,frames,
 series:ids.map(id=>extract(id,frames,base.completeHour)),selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,
 limitations:['sampled-runs-not-continuous-intervals','absence-under-missing-data-is-unknown','dependency-segments-not-effective-change','natal-existing-groups-excluded','observed-series-only','no-exact-event-date','no-event-prediction']};
}
