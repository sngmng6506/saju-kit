import {getSaju,instantKey} from '../../core/calendar.js';
import {getTemporalPillars} from '../../core/temporal-calendar.js';
import {SajuError} from '../../core/error.js';
import {elementRelation,branchElement} from '../../core/elements.js';
import {getHiddenStems} from '../../core/hidden-stems.js';
import {stemCombination} from '../../core/relations.js';
import {branchRelationsV2} from '../../core/extended-relations.js';
import {tenGodForStem} from '../../core/natal.js';
import {analyzeRootDynamics} from '../../core/root-dynamics.js';
import {analyzeReferenceMatrix,REFERENCE_MATRIX_VERSION} from '../reference/reference-matrix-v1.js';
import {projectReferenceTransit} from '../reference/reference-transit-v1.js';
import {observeTransitLayers} from '../transit/evidence.js';
import {listFunctionalPatterns} from '../auxiliary/functional-patterns-v1.js';
import {projectPalaceStarChart} from './palace-stars-v1.js';

export const STEM_READING_EVIDENCE_VERSION='stem-reading-evidence-v1-preview';
const positions=['year','month','day','hour'],layers=['daeun','seun','wolun','ilun'];
const bad=()=>new SajuError('stem-reading-evidence-input','천간 해설 근거 정책과 분석 범위를 확인해 주세요.');
const validList=(xs,allowed)=>Array.isArray(xs)&&xs.length>0&&new Set(xs).size===xs.length&&xs.every(x=>allowed.includes(x));
const visible=a=>a.layer==='visible';
const stamp=t=>instantKey(t.y,t.m,t.d,t.hh,t.mm);
const policyNotes=['observed-contact-not-effective-action','hidden-stems-root-context-not-independent-actors','non-day-reference-is-relative-analogue','no-classical-formation-or-fortune-prediction','omitted-latent-evidence-not-absence','no-witness-count-as-strength','selected-transit-layers-only'];
const guidance={
 primary:'Describe directly observed visible-stem relations and branch contacts first. Do not assert their effectiveness.',
 structural:'Use month, root and branch-group evidence as context. A root or group is not an independently acting stem or confirmed transformation.',
 conditional:'Visible-only motif tuples are structural candidates, not established formations, even if every participant is exposed.',
 latent:'Hidden-stem relative labels are optional inventory, not direct actors or confirmed actions. Do not infer a motif from their mere presence.'
};
function referenceViews(matrix,selected,actorSet){
 return matrix.references.filter(r=>selected.includes(r.position)).map(r=>({
  position:r.position,available:r.available,anchorId:r.anchorId,
  relations:r.relations.filter(x=>!x.self&&actorSet.has(x.targetId))
 }));
}
// Exact visible tuples only. Reuse catalog edge directions; no strength or efficacy inference.
function visibleMotifs(actors,views,catalog){
 return views.filter(v=>v.available).flatMap(v=>{
  const anchor=actors.find(a=>a.id===v.anchorId);
  return catalog.flatMap(m=>{
   const roles=m.roles.map(g=>actors.filter(a=>a.id!==anchor.id&&g.includes(tenGodForStem(anchor.stem,a.stem))));
   const witnesses=[];
   function visit(tuple){
    if(tuple.length===roles.length){
     witnesses.push({participantIds:tuple.map(a=>a.id),requiredTransitLayers:[...new Set(tuple.map(a=>a.transitLayer).filter(Boolean))].sort(),actualEffect:null});
     return;
    }
    for(const a of roles[tuple.length]){
     if(tuple.includes(a))continue;
     const next=[...tuple,a];
     if(m.edges.some(([i,j,kind])=>{
      if(i>=next.length||j>=next.length)return false;
      const r=elementRelation(next[i].element,next[j].element);
      return r.type!==kind||r.direction!=='left-to-right';
     }))continue;
     visit(next);
    }
   }
   visit([]);
   return witnesses.length?[{position:v.position,anchorId:v.anchorId,patternId:m.id,label:m.name,scope:'visible-relative-role-analogue',unresolved:m.unresolved,witnesses,actualFormation:null}]:[];
  });
 });
}
function natalPairs(pillars,actors){
 return actors.flatMap((a,i)=>actors.slice(i+1).map(b=>({
  left:a.position,right:b.position,stemRelation:elementRelation(a.element,b.element),
  stemCombination:stemCombination(a.stem,b.stem),branchRelation:elementRelation(branchElement(pillars[a.position].branch),branchElement(pillars[b.position].branch)),branchSignals:branchRelationsV2(pillars[a.position].branch,pillars[b.position].branch),effectsConfirmed:false
 })));
}
// Local branch inventory for arriving visible stems; not recalculated strength.
function arrivalRootContext(pillars,selectedPillars,arrivals,pairs,natalContacts){
 const slots=[...positions.filter(id=>pillars[id]).map(id=>({id,scope:'natal',pillar:pillars[id]})),
  ...selectedPillars.map(p=>({...p,scope:'transit'}))];
 const exposed=new Set([...natalContacts,...pairs].filter(p=>p.branchSignals.some(s=>s.type==='branch.clash')).flatMap(p=>[p.left,p.right]));
 return arrivals.map(a=>({actorId:a.id,stem:a.stem,roots:slots.flatMap(s=>{
  const matches=getHiddenStems(s.pillar.branch).filter(h=>h.element===a.element).map(h=>({stem:h.stem,role:h.role,match:h.stem===a.stem?'exact-stem':'same-element'}));
  return matches.length?[{slotId:s.id,scope:s.scope,branch:s.pillar.branch,matches,clashExposed:exposed.has(s.id),actualRootEffect:null}]:[];
 }),actualStrength:null}));
}
export function analyzeStemReadingEvidence(input){
 if(!input||input.policy!==STEM_READING_EVIDENCE_VERSION||!input.birth||
 !['verified-chart','provisional-chart'].includes(input.birthBasis)||input.target!==undefined||
 input.targets!==undefined&&(!Array.isArray(input.targets)||input.targets.length>120)||
 input.gender!=null&&!['남','여'].includes(input.gender)||
 ['includeConditional','includeLatent'].some(k=>input[k]!==undefined&&typeof input[k]!=='boolean'))throw bad();
 const selected=input.referencePositions??positions,requested=input.transitLayers??['daeun','seun'];
 if(!validList(selected,positions)||!validList(requested,layers))throw bad();
 const targets=(input.targets??[]).map(t=>getTemporalPillars(t).target);
 if(targets.some((t,i)=>i>0&&stamp(t)<=stamp(targets[i-1])))throw bad();
 const chart=getSaju(input.birth),completeHour=chart.pillars.hour!==null;
 const base={version:STEM_READING_EVIDENCE_VERSION,canonicalReference:'day',completeHour,referencePositions:[...selected],transitLayers:[...requested],
  guidance,selectionAuthority:false,empiricallyValidated:false,actualOutcome:null,limitations:policyNotes};
 const empty={...base,status:'restricted',primaryEvidence:null,structuralEvidence:null,conditionalEvidence:null,latentEvidence:null,frames:[]};
 if(input.birthBasis==='provisional-chart')return structuredClone(empty);
 const matrix=analyzeReferenceMatrix({saju:chart,policy:REFERENCE_MATRIX_VERSION});
 const actors=matrix.actors.filter(visible),hidden=matrix.actors.filter(a=>!visible(a));
 const views=referenceViews(matrix,selected,new Set(actors.map(a=>a.id)));
 const root=analyzeRootDynamics({saju:chart});
 const palaces=projectPalaceStarChart(chart,input.birthBasis).palaces;
 const catalog=input.includeConditional?listFunctionalPatterns():[];
 const primaryEvidence={pillars:chart.pillars,actors,views,pairs:natalPairs(chart.pillars,actors),
  palacePositions:palaces.map(p=>({id:p.id,position:p.position,layer:p.layer,name:p.name,focus:p.focus,available:p.available,
   symbol:p.available?chart.pillars[p.position][p.layer]:null,visibleOccupants:p.layer==='stem'?p.occupants:[],actualImpact:null}))};
 const structuralEvidence={season:root.season,roots:root.roots,vertical:root.vertical,branchGroups:observeTransitLayers(chart,[]).groups.natal,effectsConfirmed:false};
 const conditionalEvidence=input.includeConditional?{motifs:visibleMotifs(actors,views,catalog),actualFormation:null}:null;
 const latentEvidence=input.includeLatent?{actors:hidden,views:referenceViews(matrix,selected,new Set(hidden.map(a=>a.id))),
  palaceHiddenOccupants:palaces.filter(p=>p.layer==='branch').map(p=>({palaceId:p.id,occupants:p.occupants})),actualEffect:null}:null;
 const frames=targets.map(target=>{
  const r=projectReferenceTransit(chart,{birth:input.birth,birthBasis:input.birthBasis,gender:input.gender,target});
  const selectedPillars=requested.flatMap(id=>{
   const pillar=id==='daeun'?r.daeun.band:r.calendar[id]?.pillar;
   return pillar?[{id,pillar}]:[];
  });
  const availableLayers=selectedPillars.map(x=>x.id),missingLayers=requested.filter(x=>!availableLayers.includes(x));
  const f={target,status:r.status==='unavailable'?'unavailable':!completeHour||missingLayers.length?'partial':'diagnostic',availableLayers,missingLayers,actualImpact:null};
  if(r.status==='unavailable')return {...f,availableLayers:[],missingLayers:[...requested],primaryEvidence:null,structuralEvidence:null,conditionalEvidence:null,latentEvidence:null};
  const native=observeTransitLayers(chart,selectedPillars,{crossLayerRepetitionOnly:true});
  const arrivals=r.arrivals.filter(a=>availableLayers.includes(a.transitLayer)),direct=arrivals.filter(visible),latent=arrivals.filter(a=>!visible(a));
  const scopedViews=xs=>{const ids=new Set(xs.map(a=>a.id));return r.references.filter(v=>selected.includes(v.position)).map(v=>({
   position:v.position,available:v.available,anchorId:v.anchorId,relations:v.relations.filter(x=>ids.has(x.arrivalId))
  }));};
  const directViews=scopedViews(direct);
  return {...f,primaryEvidence:{pillars:selectedPillars.map(x=>({id:x.id,pillar:x.pillar})),arrivals:direct,views:directViews,pairs:native.pairs},
   structuralEvidence:{branchGroups:native.groups.combined,arrivalRootContext:arrivalRootContext(chart.pillars,selectedPillars,direct,native.pairs,primaryEvidence.pairs),effectsConfirmed:false},
   conditionalEvidence:input.includeConditional?{motifs:visibleMotifs([...actors,...direct],directViews,catalog).map(m=>({...m,witnesses:m.witnesses.filter(w=>w.requiredTransitLayers.length)})).filter(m=>m.witnesses.length),actualFormation:null}:null,
   latentEvidence:input.includeLatent?{arrivals:latent,views:scopedViews(latent),actualEffect:null}:null};
 });
 return structuredClone({...base,status:!completeHour||frames.some(f=>f.status!=='diagnostic')?'partial':'diagnostic',
  primaryEvidence,structuralEvidence,conditionalEvidence,latentEvidence,frames});
}
