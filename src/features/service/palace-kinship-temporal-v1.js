import {analyzePalaceKinshipFunctional} from './palace-kinship-functional-v1.js';
import {restoreUnifiedTemporal} from './unified-explanation-v1.js';
export function analyzePalaceKinshipTemporal(input,prepared=null){
 const natal=analyzePalaceKinshipFunctional(input,prepared),u=natal.relations.functional.unified,t=restoreUnifiedTemporal(u);
 const base={version:'palace-kinship-temporal-v1-research',status:natal.status,natal,selectionAuthority:false,actualImpact:null,limitations:['exact-natal-actor-contact-not-family-event','joint-layers-retained','alternative-not-activated','sampled-difference-not-continuous-change','ordinary-route-context-only']};
 if(natal.status==='restricted'||!t)return {...base,frames:[],transitions:[]};
 const frames=t.frames.map((f,frameIndex)=>{
  const rows=f.temporalContext.rows,featureByRow=new Map(f.features.map(x=>[x.rowIndex,x.id]));
  const sources=natal.sources.map(s=>{
   const project=q=>{
    const ids=new Set(q.actorIds??[]),contacts=rows.flatMap((r,rowIndex)=>{
     const signalIndices=(r.evidence.signals??[]).flatMap((x,i)=>ids.has(x.actorId)?[i]:[]);
     const contactIndices=(r.evidence.contacts??[]).flatMap((x,i)=>ids.has(x.actorId)?[i]:[]);
     const participantIndices=(r.evidence.participants??[]).flatMap((x,i)=>ids.has(x.actorId)?[i]:[]);
     return signalIndices.length||contactIndices.length||participantIndices.length?[{featureId:featureByRow.get(rowIndex),rowIndex,kind:r.kind,layers:[...r.layers],signalIndices,contactIndices,participantIndices,directions:[...new Set(signalIndices.map(i=>r.evidence.signals[i].direction))],actualImpact:null}]:[];
    });
    const featureIds=new Set(contacts.map(c=>c.featureId));
    return {roleId:q.roleId,role:q.role,scope:q.scope,contacts,palaceContacts:natal.relations.functional.frames[frameIndex].palaces.filter(p=>q.palacePositions.includes(p.position)).flatMap(p=>p.contacts.map(c=>({position:p.position,rowIndex:c.rowIndex}))),rescueIds:f.rescues.filter(x=>featureIds.has(x.rescueId)||(x.threat?.kind==='temporal'&&featureIds.has(x.threat.id))).map(x=>x.id),selected:null,actualImpact:null};
   };
   return {sourceId:s.sourceId,primary:s.primary.map(project),alternatives:s.alternatives.map(project)};
  });
  return {frameIndex,status:f.status,sources,actualImpact:null};
 });
 const transitions=t.transitions.map(d=>{
  const before=frames[d.fromIndex],after=frames[d.toIndex];
  const sources=before.sources.map((s,i)=>{
   const project=(q,k,j)=>{
    const a=new Map(q.contacts.map(c=>[c.featureId,c])),b=new Map(after.sources[i][k][j].contacts.map(c=>[c.featureId,c]));
    if(d.status!=='diagnostic')return {roleId:q.roleId,status:'out-of-scope',appeared:[],disappeared:[],retained:[],modified:[],actualImpact:null};
    return {roleId:q.roleId,status:'diagnostic',appeared:[...b.keys()].filter(id=>!a.has(id)),disappeared:[...a.keys()].filter(id=>!b.has(id)),retained:[...a.keys()].filter(id=>b.has(id)),modified:[...a.keys()].filter(id=>b.has(id)&&JSON.stringify({...a.get(id),rowIndex:null})!==JSON.stringify({...b.get(id),rowIndex:null})),actualImpact:null};
   };
   return {sourceId:s.sourceId,primary:s.primary.map((q,j)=>project(q,'primary',j)),alternatives:s.alternatives.map((q,j)=>project(q,'alternatives',j))};
  });
  return {fromIndex:d.fromIndex,toIndex:d.toIndex,status:d.status,sources,actualImpact:null};
 });
 return {...base,frames,transitions};
}
