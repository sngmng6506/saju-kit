import {createElementObservation} from '../../src/core/element-structure.js';
import {observeInteractionContext} from '../../src/core/interaction-context.js';
import {observeFormationEvidence} from '../../src/core/formation-evidence.js';
import {observeRootDynamics} from '../../src/core/root-dynamics.js';
import {observeStemForce} from '../../src/core/stem-force.js';
import {observeRelativeForce} from '../../src/core/relative-force.js';

const owners=new WeakMap();
const slots=['year','month','day','hour'];
const signature=saju=>JSON.stringify(slots.map(k=>{
 const p=saju?.pillars?.[k];return p===null?null:[p?.stem,p?.branch,p?.text];
}));
function freezeTree(value,seen=new WeakSet()){
 if(value===null||typeof value!=='object'||seen.has(value))return value;
 seen.add(value);
 for(const child of Object.values(value))freezeTree(child,seen);
 return Object.freeze(value);
}
export function transformationObservation(saju,request){
 if(request!==undefined){
  const owner=request&&owners.get(request);
  if(!owner||owner.saju!==saju)throw TypeError('foreign observation request');
  if(owner.signature!==signature(saju))throw TypeError('changed natal input');
  return request;
 }
 const original=signature(saju);
 const snapshot={pillars:Object.fromEntries(slots.map(k=>{
  const p=saju?.pillars?.[k];return [k,p==null?p:{stem:p.stem,branch:p.branch,text:p.text}];
 }))};
 const core=createElementObservation(snapshot),pillars=core.pillars;
 let interaction,formation,force,relative;
 const structure=()=>freezeTree(core.structure());
 const interactions=()=>interaction??=freezeTree(observeInteractionContext(pillars,structure(),core.relations()));
 const stemForce=()=>force??=freezeTree(observeStemForce(pillars,observeRootDynamics(pillars,structure()),interactions()));
 const result=Object.freeze({structure,formation:()=>formation??=freezeTree(observeFormationEvidence(pillars,structure(),interactions())),stemForce,relativeForce:()=>relative??=freezeTree(observeRelativeForce(stemForce()))});
 owners.set(result,{saju,signature:original});
 return result;
}
