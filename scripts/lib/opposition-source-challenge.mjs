import {inspectOppositionEnvelope} from './opposition-envelope.mjs';
export function auditOppositionChallenge(data,prior){
 const seen=new Set(prior.map(c=>c.pillars.join(' '))),ids=new Set();
 const rows=data.cases.map(c=>{
  if(seen.has(c.pillars.join(' '))||ids.has(c.id)||!data.sources[c.source]||c.independentAdjudication!==false)throw Error('invalid challenge '+c.id);
  seen.add(c.pillars.join(' '));ids.add(c.id);
  if(![null,'formed','not-formed'].includes(c.sourceFormation))throw Error('invalid label');
  const r=inspectOppositionEnvelope(c.pillars[2][0],c.pillars.map(p=>p[1]));
  if(r.target!==c.target||!c.occurrenceIds.length)throw Error('target mismatch '+c.id);
  for(const id of c.occurrenceIds){
   const p=id.replace('stem.combine:','').split('-'),indices=p.map(x=>['year','month','day','hour'].indexOf(x));
   if(indices.length!==2||!indices.includes(2)||indices.some(i=>i<0)||!indices.some(i=>i!==2&&c.pillars[i][0]===r.partner))throw Error('invalid occurrence '+id);
  }
  return {id:c.id,sourceFormation:c.sourceFormation,sourceQuality:c.sourceQuality,envelope:r,
   frozenPrototype:!r.possible?'necessarily-unmatched':'full-route-check-required',
   outcome:c.sourceFormation==='not-formed'&&!r.possible?'negative-outside-scope':'unresolved'};
 });
 return {rows,authority:false,accuracy:null,independentAdjudication:false};
}
