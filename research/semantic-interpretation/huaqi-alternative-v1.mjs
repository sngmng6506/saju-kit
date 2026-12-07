import {elementRelation,stemInfo} from '../../src/core/elements.js';

const elements=['wood','fire','earth','metal','water'];
// A counterfactual interpretation only. Neither a stem pair nor a
// textual H7 hypothesis establishes chart-wide transformation.
export function projectHuaqiAlternatives(scope,saju){
 if(scope.status!=='diagnostic')return [];
 const pairs=scope.formations.filter(f=>f.layer==='stem'&&f.dayParticipates&&elements.includes(f.target));
 return pairs.map(f=>{
  const target=f.target;
  const supportingElements=elements.filter(e=>{const r=elementRelation(e,target);return r.type==='generate'&&r.direction==='left-to-right';});
  const opposingElements=elements.filter(e=>{const r=elementRelation(e,target);return r.type==='control'&&r.direction==='left-to-right';});
  const participants=new Set(f.positions);
  const context=scope.actors.filter(a=>!(a.layer==='visible'&&participants.has(a.position))).map(a=>{
   const stem=a.layer==='visible'?saju.pillars[a.position].stem:a.id.split(':').at(-1);
   const element=stemInfo(stem).element;
   return {actorId:a.id,element,stance:element===target?'target':supportingElements.includes(element)?'support':opposingElements.includes(element)?'opposition':'conditional'};
  });
  return {formationId:f.id,target,status:'hypothetical-only',h7Status:'not-evaluated',patternStatus:'unresolved',actualTransformation:null,selectionAuthority:false,
   hypotheticalUseful:{element:target,reason:'if-huaqi-established'},
   supportingElements,opposingElements,conditionalElements:elements.filter(e=>e!==target&&!supportingElements.includes(e)&&!opposingElements.includes(e)),
   context,requirements:['pair-transformation','chart-wide-target-coherence','pattern-maintenance','ordinary-alternative']};
 });
}
