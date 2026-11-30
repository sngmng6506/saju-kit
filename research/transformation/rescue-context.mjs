import {reviewTransformationThreats} from './threat-context.mjs';
import {analyzeStemForceEvidence} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';

export function reviewTransformationRescues({saju}={}){
 const base=reviewTransformationThreats({saju});
 const force=analyzeStemForceEvidence({saju}),relative=observeRelativeForce(force);
 const occurrences=new Map(force.occurrences.map(o=>[o.id,o]));
 const slot=id=>{const o=occurrences.get(id);if(!o)throw Error('missing occurrence');return o.position+':'+(o.layer==='hidden'?'branch':'visible');};
 const edges=relative.edges;
 const distinct=(...ids)=>new Set(ids.map(slot)).size===ids.length;
 const reviews=base.reviews.map(r=>{
  const ctx=base.base.base.base.context.candidates.find(c=>c.candidateId===r.candidateId);
  if(!ctx)throw Error('missing candidate context');
  const rescues=[];
  const add=(t,kind,refs,resources,facts)=>{
   const id=JSON.stringify([t.id,kind,...refs]);
   if(rescues.some(x=>x.id===id))throw Error('duplicate rescue');
   rescues.push({id,candidateId:r.candidateId,threatId:t.id,kind,refs,resources:[...new Set(resources)].sort(),facts,effective:null,status:'unresolved'});
  };
  for(const t of r.threats){
   if(t.kind==='direct-control'||t.kind==='supply-interruption'){
    const e=t.kind==='direct-control'?t.facts.edge:t.facts.controller;
    for(const h of edges.filter(x=>x.kind==='control'&&x.to===e.from&&distinct(x.from,e.from,e.to)))
     add(t,'protection',[h.id],[slot(h.from)],{helper:h,threat:e});
    for(const a of edges.filter(x=>x.kind==='generate'&&x.from===e.from))
     for(const b of edges.filter(x=>x.kind==='generate'&&x.from===a.to&&x.to===e.to&&distinct(e.from,a.to,e.to)))
      add(t,'mediation',[a.id,b.id],[slot(a.to)],{first:a,second:b,threat:e});
    if(t.kind==='supply-interruption'){
     const g=t.facts.supply;
     for(const alt of edges.filter(x=>x.kind==='generate'&&x.to===g.to&&distinct(x.from,g.from,e.from,g.to)))
      add(t,'alternative-supply',[alt.id],[slot(alt.from)],{alternative:alt,original:g});
    }
   }
   if(t.kind==='root-clash'||t.kind==='element-root-clash'){
    const position=t.kind==='root-clash'?t.facts.position:t.facts.root.position;
    for(const root of ctx.targetRoots.filter(x=>x.position!==position&&!x.clashExposed&&x.role!=='residual'))
     add(t,'alternative-root',[root.position],[root.position+':branch'],{root,exposedPosition:position});
   }
  }
  const shared=[];
  for(let i=0;i<rescues.length;i++)for(let j=i+1;j<rescues.length;j++){
   const a=rescues[i],b=rescues[j],resources=a.resources.filter(x=>b.resources.includes(x));
   if(resources.length)shared.push({rescueIds:[a.id,b.id],resources,allocation:null});
  }
  return {candidateId:r.candidateId,rescues,shared,threatReviews:r.threats.map(t=>({threatId:t.id,rescueIds:rescues.filter(x=>x.threatId===t.id).map(x=>x.id),residualStatus:'unresolved'})),coverageComplete:false,decisionAuthority:false};
 });
 return {version:'transformation-rescue-context-v1',base,reviews,decisionAuthority:false};
}
