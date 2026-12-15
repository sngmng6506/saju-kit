import {SajuError} from '../../core/error.js';
import {projectUnifiedBodyUseTransition} from './unified-body-use-transition-v1.js';
export const UNIFIED_READING_PACKET_VERSION='unified-reading-packet-v1-preview';
const bad=()=>new SajuError('unified-reading-packet-input','종합 해설의 명식·시점·근거 범위를 확인해 주세요.');
const key=JSON.stringify,sorted=xs=>[...xs].sort(),sameSet=(a,b)=>key(sorted(a))===key(sorted(b));
const positions=['year','month','day','hour'],layers=['daeun','seun','wolun','ilun'];
const directed=k=>['generate','control'].includes(k);
const surfaceId=(slot,kind)=>positions.includes(slot)?(kind==='stem'?'visible:':'branch:')+slot:layers.includes(slot)?'transit:'+slot+':'+(kind==='stem'?'visible':'branch'):null;
const nodeId=id=>{const m=/^(year|month|day|hour):stem$/.exec(id);if(m)return 'visible:'+m[1];const t=/^transit:(daeun|seun|wolun|ilun):stem$/.exec(id);return t?'transit:'+t[1]+':visible':null;};
const resolve=(o,path)=>path.reduce((v,k)=>v!=null&&Object.hasOwn(v,k)?v[k]:undefined,o);
const instant=t=>t&&key([t.y,t.m,t.d,t.hh,t.mm,t.timeBasis]);
// Only internal, same-request projections may be combined by the public session.
// Exact physical occurrences, relation type and direction define a shared row.
export function buildUnifiedReadingPacket(formation,candidateIndex,stem,cross,transition=null){
 const summary=formation.primaryEvidence.summary,active=summary.activeLayers;
 const restricted=formation.status==='restricted'||summary.state==='restricted';
 if(!Array.isArray(active)||!sameSet(active,candidateIndex.activeLayers)||!sameSet(summary.missingLayers,candidateIndex.missingLayers)||instant(summary.target)!==instant(candidateIndex.target)||summary.completeHour!==candidateIndex.completeHour)throw bad();
 const base={version:UNIFIED_READING_PACKET_VERSION,status:formation.status,scope:{target:summary.target,activeLayers:active,missingLayers:summary.missingLayers,completeHour:summary.completeHour,candidateId:summary.candidateId},
  formation,candidateInventory:candidateIndex.candidates,selectionAuthority:false,empiricallyValidated:false,actualFormation:null,actualUsefulElement:null,actualOutcome:null,
  instructions:['Start with the native conditional formation model and required typed statements. The selected candidate is not automatically preferred.',
   'Shared surface observations are listed once. Source references are provenance, not votes or strength.',
   'Use root, month and palace context separately. Hidden participants required by the native formation remain conditional; optional latent inventory is not direct evidence.',
   'Other stem perspectives, body-use roles, imagery and flow are supplements, not alternative pattern selection or confirmed efficacy.',
   'Return the unchanged formation statement response plus optional supplemental claims referencing only the matching supplemental kind. No event prediction or confirmed transformation.',
   'Do not infer missing information, treat omission as absence, or infer causal effects from shared identity.'],
  limitations:['same-request-single-sampled-frame','exact-surface-relation-dedup-only','formation-route-identity-not-relation-identity','reference-validation-not-semantic-validation','no-automatic-useful-element-or-candidate-selection']};
 if(restricted){
  if(stem||cross||transition)throw bad();
  return structuredClone({...base,observations:[],supplement:null,references:[],latentEvidence:null});
 }
 if(!stem?.primaryEvidence||!cross?.natal||stem.completeHour!==summary.completeHour||cross.completeHour!==summary.completeHour)throw bad();
 const sf=stem.frames[0],cf=cross.frames[0];
 if(active.length){
  if(stem.frames.length!==1||cross.frames.length!==1||!sf?.primaryEvidence||!cf?.primaryEvidence||instant(sf.target)!==instant(summary.target)||instant(cf.target)!==instant(summary.target)||!sameSet(sf.availableLayers,active)||!sameSet(cf.layers.filter(l=>l.pillar).map(l=>l.id),active))throw bad();
 }else if(stem.frames.length||cross.frames.length)throw bad();
 const surface=new Map();
 const addOccurrence=(id,value)=>{if(!id||typeof value!=='string'||surface.has(id)&&surface.get(id)!==value)throw bad();surface.set(id,value);};
 for(const [p,q] of Object.entries(stem.primaryEvidence.pillars))if(q){addOccurrence(surfaceId(p,'stem'),q.stem);addOccurrence(surfaceId(p,'branch'),q.branch);}
 for(const a of cross.natal.primaryEvidence.actors)addOccurrence(a.id,a.stem);
 for(const b of cross.natal.primaryEvidence.branches)addOccurrence(b.id,b.branch);
 for(const l of sf?.primaryEvidence.pillars??[]){addOccurrence(surfaceId(l.id,'stem'),l.pillar.stem);addOccurrence(surfaceId(l.id,'branch'),l.pillar.branch);}
 for(const l of cf?.layers??[])if(l.pillar){addOccurrence(surfaceId(l.id,'stem'),l.pillar.stem);addOccurrence(surfaceId(l.id,'branch'),l.pillar.branch);}
 // Native formation actors can be hidden, virtual or contextual. Check only
 // the exposed identities, never infer equivalence for non-visible actors.
 for(const a of formation.structuralEvidence?.actors.visible??[])if(surface.get(a.id)!==a.stem)throw bad();
 const rows=new Map(),natalLinks=new Map(),temporalLinks=new Map(),contactLinks=new Map();
 function add(kind,ids,ref,detail=null){
  if(ids.some(id=>!surface.has(id)))throw bad();
  const participants=directed(kind)?ids:sorted(ids),scope=participants.some(id=>id.startsWith('transit:'))?'temporal':'natal';
  const k=key([scope,kind,participants]);
  if(!rows.has(k))rows.set(k,{id:'OBS'+(rows.size+1),scope,kind,participantIds:participants,sourceRefs:[],nativeObservation:null,independentEvidence:false,actualEffect:null});
  const row=rows.get(k);
  if(!row.sourceRefs.some(x=>key(x)===key(ref)))row.sourceRefs.push(ref);
  if(detail!==null&&row.nativeObservation===null)row.nativeObservation=detail;
  return row.id;
 }
 function pairs(list,scope){
  for(const [i,p] of list.entries()){
   const ref={module:'stem',scope,pairIndex:i,left:p.left,right:p.right};
   for(const [kind,r] of [['stem',p.stemRelation],['branch',p.branchRelation]]){
    if(!r)continue;
    let ids=[surfaceId(p.left,kind),surfaceId(p.right,kind)];
    if(r.direction==='right-to-left')ids.reverse();
    add(r.type,ids,ref,{...r,direction:directed(r.type)?'left-to-right':r.direction});
   }
   if(p.stemCombination)add(p.stemCombination.type,[surfaceId(p.left,'stem'),surfaceId(p.right,'stem')],ref,p.stemCombination);
   for(const r of p.branchSignals??[])add(r.type,[surfaceId(p.left,'branch'),surfaceId(p.right,'branch')],ref,r);
  }
 }
 pairs(stem.primaryEvidence.pairs,'natal');if(sf)pairs(sf.primaryEvidence.pairs,'temporal');
 for(const r of cross.natal.primaryEvidence.relations){
  const id=add(r.kind,r.participantIds,{module:'cross-school',scope:'natal',sourceId:r.id,provenance:r.sourceRefs});
  natalLinks.set(r.id,id);
 }
 for(const e of cf?.primaryEvidence.edges??[]){
  const ids=[nodeId(e.from),nodeId(e.to)];if(ids.some(x=>x===null))throw bad();
  temporalLinks.set(e.id,add(e.kind,ids,{module:'cross-school',scope:'temporal',sourceId:e.id,provenance:e.refs}));
 }
 const unmergedContacts=[];
 for(const c of cf?.primaryEvidence.contacts??[]){
  // Direction of a compound stem-control contact is not supplied by this
  // adapter. Preserve it separately rather than merging it with either edge.
  if(c.kind==='stem.control'){unmergedContacts.push(c);continue;}
  const layer=c.kind.startsWith('stem.')?'stem':c.kind.startsWith('branch.')?'branch':null;
  if(!layer){unmergedContacts.push(c);continue;}
  contactLinks.set(c.id,add(c.kind,c.slots.map(s=>surfaceId(s,layer)),{module:'cross-school',scope:'temporal',sourceId:c.id,provenance:c.refs}));
 }
 const link=(m,id)=>{if(!m.has(id))throw bad();return m.get(id);};
 const n=cross.natal;
 const bodyRecords=n.conditionalEvidence.records.map(({relationIds,...r})=>({...r,observationIds:relationIds.map(id=>link(natalLinks,id))}));
 const symbolic=n.structuralEvidence.symbolic.map(({relationId,...r})=>({...r,observationId:relationId===null?null:link(natalLinks,relationId)}));
 const temporalRecords=(cf?.conditionalEvidence.records??[]).map(({edgeRefs,contactId,...r})=>({...r,
  ...(edgeRefs?{observationIds:edgeRefs.map(e=>link(e.scope==='natal'?natalLinks:temporalLinks,e.id))}:{}),
  ...(contactId!==undefined?{observationId:contactLinks.get(contactId)??null,unmergedContactId:contactId&&!contactLinks.has(contactId)?contactId:null}:{})}));
 const supplement={surfaceOccurrences:[...surface].map(([id,value])=>({id,value})),
  structural:{pillars:stem.primaryEvidence.pillars,roots:stem.structuralEvidence,arrivalRoots:sf?.structuralEvidence??null,palaces:stem.primaryEvidence.palacePositions,
   imageryVocabulary:n.structuralEvidence.imageryVocabulary,branchGroups:cf?.structuralEvidence.branchGroups??[],unmergedContacts},
  conditional:{relativeStemViews:stem.primaryEvidence.views,arrivalViews:sf?.primaryEvidence.views??[],relativeMotifs:stem.conditionalEvidence,arrivalMotifs:sf?.conditionalEvidence??null,
   bodyUseScenarios:n.conditionalEvidence.bodyUseScenarios,records:bodyRecords,temporalRecords},
  symbolic,coverage:{stemStatus:stem.status,crossStatus:cross.status,natal:n.coverage,temporal:cf?.coverage??null}};
 const refs=[];
 const addRef=(kind,path,value)=>{if(value!==null&&value!==undefined&&(!Array.isArray(value)||value.length))refs.push({id:'S'+(refs.length+1),kind,path});};
 const observations=[...rows.values()];
 if(transition){
  supplement.conditional.bodyUseTransition=projectUnifiedBodyUseTransition(transition,stem,summary,observations);
  // Candidate rows now retain the same relative labels plus their
  // role and conditions. Do not repeat the legacy two relation lists.
  delete supplement.conditional.relativeStemViews;delete supplement.conditional.arrivalViews;
  base.instructions.push('Body-use transition views are conditional relative perspectives only. Their clues, screens and remedy paths do not establish strength, useful element, success, injury or effective recovery. Canonical formation judgments remain unchanged.');
 }
 observations.forEach((r,i)=>addRef(r.scope==='natal'?'structural':'temporal',['observations',i],r));
 for(const [k,v] of Object.entries(supplement.structural))addRef('structural',['supplement','structural',k],v);
 for(const [k,v] of Object.entries(supplement.conditional))addRef('conditional',['supplement','conditional',k],v);
 addRef('symbolic',['supplement','symbolic'],symbolic);addRef('limitation',['supplement','coverage'],supplement.coverage);
 const latentEvidence=stem.latentEvidence||sf?.latentEvidence||n.latentEvidence||cf?.latentEvidence?{stem:stem.latentEvidence,stemTransit:sf?.latentEvidence??null,cross:n.latentEvidence,crossTransit:cf?.latentEvidence??null}:null;
 const result={...base,observations,supplement,references:refs,latentEvidence};
 if(refs.some(r=>resolve(result,r.path)==null))throw bad();
 return structuredClone(result);
}
export function validateUnifiedReadingResponse(packet,response,validateFormation){
 const issues=[],fail=(code,index=null)=>issues.push({code,index});
 if(!response||typeof response!=='object'||Array.isArray(response)||Object.keys(response).some(k=>!['formation','supplementalClaims','limitationsAcknowledged'].includes(k))||!Array.isArray(response.supplementalClaims)||response.supplementalClaims.length>100){fail('invalid-response');return {valid:false,formation:null,issues,semanticValidation:false};}
 const native=validateFormation(response.formation);
 if(response.limitationsAcknowledged!==true)fail('limitations-not-acknowledged');
 const refs=new Map(packet.references.map(r=>[r.id,r]));
 for(const [i,c] of response.supplementalClaims.entries()){
  if(!c||typeof c!=='object'||Object.keys(c).some(k=>!['kind','text','evidenceIds'].includes(k))||typeof c.text!=='string'||!c.text.trim()||c.text.length>4000||!Array.isArray(c.evidenceIds)||!c.evidenceIds.length||c.evidenceIds.length>50){fail('invalid-supplemental-claim',i);continue;}
  if(new Set(c.evidenceIds).size!==c.evidenceIds.length)fail('duplicate-reference',i);
  if(c.evidenceIds.some(id=>!refs.has(id)))fail('unknown-supplemental-reference',i);
  else if(c.evidenceIds.some(id=>refs.get(id).kind!==c.kind))fail('supplemental-kind-mismatch',i);
 }
 return {valid:native.valid&&issues.length===0,formation:native,issues,semanticValidation:false};
}
