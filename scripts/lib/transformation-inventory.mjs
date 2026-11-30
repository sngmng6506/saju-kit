// Shared raw occurrence inventory for transformation research; no doctrine.
import {validateNatalPillars} from '../../src/core/natal.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
import {stemInfo,elementRelation} from '../../src/core/elements.js';
const order=['year','month','day','hour'];
export function transformationInventory(saju){
 const pillars=validateNatalPillars(saju),positions=order.filter(p=>pillars[p]!==null);
 return {pillars,visible:positions.map(position=>({position,stem:pillars[position].stem,...stemInfo(pillars[position].stem)})),
 hidden:positions.flatMap(position=>getHiddenStems(pillars[position].branch).map(h=>({position,branch:pillars[position].branch,...h})))};
}
export function targetContacts(inventory,target){
 if(target===null)return null;
 const {visible,hidden}=inventory;
 const roots=hidden.filter(h=>h.element===target);
 const substantialRoots=roots.filter(h=>h.role!=='residual');
 const projections=visible.filter(v=>v.element===target).map(v=>({...v,roots:roots.filter(h=>h.stem===v.stem)}));
 const generators=visible.filter(v=>{const r=elementRelation(v.element,target);return r.type==='generate'&&r.direction==='left-to-right';});
 const controllers=visible.filter(v=>{const r=elementRelation(v.element,target);return r.type==='control'&&r.direction==='left-to-right';});
 return {roots,substantialRoots,projections,generators,controllers};
}
