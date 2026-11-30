import {STEMS,BRANCHES} from '../../src/core/ganji.js';
import {inspectOppositionEnvelope} from './opposition-envelope.mjs';
export function auditOppositionChallenge(data,prior){
 if(data.independentAdjudication!==false||!data.sources||!Array.isArray(data.cases))throw Error('invalid corpus');
 const seen=new Set(prior.map(c=>c.pillars.join(' '))),ids=new Set();
 const rows=data.cases.map(c=>{
  if(!Array.isArray(c.pillars)||c.pillars.length!==4||c.pillars.some(p=>typeof p!=='string'||p.length!==2||!STEMS.includes(p[0])||!BRANCHES.includes(p[1])||STEMS.indexOf(p[0])%2!==BRANCHES.indexOf(p[1])%2))throw Error('invalid pillar '+c.id);
  if(seen.has(c.pillars.join(' '))||ids.has(c.id)||!data.sources[c.source]||c.independentAdjudication!==false)throw Error('invalid challenge '+c.id);
  seen.add(c.pillars.join(' '));ids.add(c.id);
  if(![null,'formed','not-formed'].includes(c.sourceFormation)||![null,'intact','damaged','rescued','rejected'].includes(c.sourceQuality))throw Error('invalid label');
  if(!Array.isArray(c.occurrenceIds)||!c.occurrenceIds.length||new Set(c.occurrenceIds).size!==c.occurrenceIds.length||c.labelScope!==(c.occurrenceIds.length===1?'exact-occurrence':'chart-existential'))throw Error('invalid label scope');
  const r=inspectOppositionEnvelope(c.pillars[2][0],c.pillars.map(p=>p[1]));
  if(r.target!==c.target||!c.occurrenceIds.length)throw Error('target mismatch '+c.id);
  for(const id of c.occurrenceIds){
   if(!/^stem\.combine:(year-day|month-day|day-hour)$/.test(id))throw Error('invalid occurrence '+id);
   const p=id.replace('stem.combine:','').split('-'),indices=p.map(x=>['year','month','day','hour'].indexOf(x));
   if(indices.length!==2||!indices.includes(2)||indices.some(i=>i<0)||!indices.some(i=>i!==2&&c.pillars[i][0]===r.partner))throw Error('invalid occurrence '+id);
  }
  return {id:c.id,sourceFormation:c.sourceFormation,sourceQuality:c.sourceQuality,envelope:r,
   frozenPrototype:!r.possible?'necessarily-unmatched':'full-route-check-required',
   outcome:c.sourceFormation==='not-formed'&&!r.possible?'negative-outside-scope':'unresolved'};
 });
 return {rows,authority:false,accuracy:null,independentAdjudication:false};
}
