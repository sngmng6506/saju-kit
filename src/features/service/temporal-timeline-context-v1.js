import {snapshotTemporal,compareTemporalSnapshots} from './temporal-timeline-snapshot-v1.js';
const key=x=>JSON.stringify(x);
const modes=['appeared','disappeared','retained','modified'];
const index=(delta,a,b,labels)=>{
 const out={};
 for(const mode of modes)for(const id of delta[mode]){
  const before=a.get(id),after=b.get(id);
  for(const label of new Set([...labels(before),...labels(after)])){
   const entry=out[label]??={appeared:[],disappeared:[],retained:[],modified:[]};
   entry[mode].push(id);
  }
 }
 return out;
};
export function snapshotTemporalContext(result){
 const s=snapshotTemporal(result);
 if(s.status!=='diagnostic')return {...s,rescues:[]};
 const byRow=new Map(s.features.map(f=>[f.rowIndex,f]));
 const rescues=result.temporalContext.alternatives.filter(x=>x.kind==='rescue-threat').map(x=>{
  const f=byRow.get(x.rowIndex);
  if(!f||f.candidateId!==x.candidateId)throw Error('rescue identity mismatch');
  let threat=null;
  if(x.threat?.kind==='natal')threat={kind:'natal',id:x.threat.routeId};
  else if(x.threat?.kind==='temporal'){
   const t=byRow.get(x.threat.rowIndex);
   if(!t||t.candidateId!==x.candidateId)throw Error('threat identity mismatch');
   threat={kind:'temporal',id:t.id};
  }
  return {id:key([f.candidateId,f.id,threat]),candidateId:f.candidateId,rescueId:f.id,threat,domains:f.domains,actualImpact:null};
 });
 if(new Set(rescues.map(r=>r.id)).size!==rescues.length)throw Error('duplicate rescue identity');
 return {...s,rescues};
}
export function compareTemporalContexts(before,after){
 const d=compareTemporalSnapshots(before,after);
 if(d.status!=='diagnostic')return {...d,domains:{},layerSets:{},rescues:{status:'out-of-scope',appeared:[],disappeared:[],retained:[],modified:[],effectiveChange:null}};
 const a=new Map(before.features.map(f=>[f.id,f])),b=new Map(after.features.map(f=>[f.id,f]));
 // Exact layer sets, never split a joint route into independent layer claims.
 const layerLabels=f=>f?[key([...f.content.layers].sort())]:[];
 const rescueFrame=s=>({status:s.status,features:s.rescues.map(r=>({id:r.id,content:r}))});
 return {...d,domains:index(d,a,b,f=>f?.domains??[]),layerSets:index(d,a,b,layerLabels),rescues:compareTemporalSnapshots(rescueFrame(before),rescueFrame(after))};
}
