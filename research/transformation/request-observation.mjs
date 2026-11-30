import {createElementObservation} from '../../src/core/element-structure.js';
import {observeInteractionContext} from '../../src/core/interaction-context.js';
import {observeFormationEvidence} from '../../src/core/formation-evidence.js';
import {observeRootDynamics} from '../../src/core/root-dynamics.js';
import {observeStemForce} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';

const owners=new WeakMap();
export function transformationObservation(saju,request){
 if(request!==undefined){
  if(!request||owners.get(request)!==saju)throw TypeError('foreign observation request');
  return request;
 }
 const core=createElementObservation(saju),pillars=core.pillars;
 let interaction,formation,force,relative;
 const structure=()=>core.structure();
 const interactions=()=>interaction??=observeInteractionContext(pillars,structure(),core.relations());
 const stemForce=()=>force??=observeStemForce(pillars,observeRootDynamics(pillars,structure()),interactions());
 const result=Object.freeze({structure,formation:()=>formation??=observeFormationEvidence(pillars,structure(),interactions()),stemForce,relativeForce:()=>relative??=observeRelativeForce(stemForce())});
 owners.set(result,saju);
 return result;
}
