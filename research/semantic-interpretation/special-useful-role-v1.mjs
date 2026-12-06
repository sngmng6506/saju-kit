import {elementRelation} from '../../src/core/elements.js';

const elements=['wood','fire','earth','metal','water'];
const profiles={
 'follow-wealth':{useful:['wealth'],favorable:['output'],adverse:['peer','resource'],conditional:['officer']},
 'follow-officer-killing':{useful:['officer'],favorable:['wealth'],adverse:['output','resource','peer'],conditional:[]},
 'follow-output':{useful:['output'],favorable:['wealth'],adverse:['resource'],conditional:['peer','officer']},
 'follow-prosperity':{useful:['peer'],favorable:['resource'],adverse:['officer'],conditional:['output','wealth']},
 'follow-strong':{useful:['peer','resource'],favorable:[],adverse:['wealth','officer'],conditional:['output']}
};
const roles=['peer','output','wealth','officer','resource'];
// Conventional formation-maintenance direction, not actual efficacy.
export function interpretSpecialUsefulRole({family,dayElement,actors=[]}){
 const p=Object.hasOwn(profiles,family)?profiles[family]:null;
 if(!p)return null;
 const byRole=Object.fromEntries(elements.map(e=>{
  const r=elementRelation(dayElement,e);
  const role=r.type==='same'?'peer':r.type==='generate'?(r.direction==='left-to-right'?'output':'resource'):(r.direction==='left-to-right'?'wealth':'officer');
  return [role,e];
 }));
 const rows=roles.map(role=>({role,element:byRole[role],stance:Object.keys(p).find(k=>p[k].includes(role)),actorIds:actors.filter(a=>a.role===role).map(a=>a.id)}));
 const select=k=>rows.filter(a=>a.stance===k).map(a=>a.element);
 const candidates=select('useful');
 return {scope:'conditional-formation-maintenance',useful:{status:candidates.length===1?'preferred':'multiple-candidates',method:'special-formation',element:candidates.length===1?candidates[0]:null,candidateElements:candidates,reason:'preserve-selected-formation'},favorableElements:select('favorable'),unfavorableElements:select('adverse'),conditionalElements:select('conditional'),roles:rows,effectiveConfirmed:false};
}
