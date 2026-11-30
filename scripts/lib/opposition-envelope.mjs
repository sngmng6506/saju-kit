// Necessary structural envelope of the frozen H6-L prototype.
// No route efficacy, no source labels, no prediction.
import {STEMS,BRANCHES} from '../../src/core/ganji.js';
import {stemInfo,elementRelation} from '../../src/core/elements.js';
import {stemCombination} from '../../src/core/relations.js';
import {branchRelationsV2} from '../../src/core/extended-relations.js';
import {getHiddenStems} from '../../src/core/hidden-stems.js';
const positions=['year','month','day','hour'];
const punishment=new Set(['branch.punishmentCandidate','branch.mutualPunishment','branch.selfPunishment']);
const cache=new Map(BRANCHES.map(b=>[b,getHiddenStems(b)]));
const has=(b,e)=>cache.get(b).some(h=>h.element===e&&h.role!=='residual');
const support=(a,b)=>{const r=elementRelation(a,b);return r.type==='same'||r.type==='generate'&&r.direction==='left-to-right';};
const control=(a,b)=>{const r=elementRelation(a,b);return r.type==='control'&&r.direction==='left-to-right';};
const elements=['wood','fire','earth','metal','water'];
export function inspectOppositionEnvelope(dayStem,branches){
 if(!STEMS.includes(dayStem)||!Array.isArray(branches)||branches.length!==4||branches.some(b=>!BRANCHES.includes(b)))throw Error('invalid envelope input');
 const dayElement=stemInfo(dayStem).element;
 const partner=STEMS.find(s=>stemCombination(dayStem,s)!==null),target=stemCombination(dayStem,partner).associatedElement;
 const controller=elements.find(e=>control(e,target));
 const monthSupports=support(cache.get(branches[1]).find(h=>h.role==='principal').element,target);
 const targetRootObserved=branches.some(b=>has(b,target));
 const daySeatOriginalRootObserved=dayElement!==target&&has(branches[2],dayElement);
 const linkedPositions=positions.flatMap((p,i)=>i!==2&&has(branches[2],controller)&&has(branches[i],controller)&&branchRelationsV2(branches[2],branches[i]).some(s=>punishment.has(s.type))?[p]:[]);
 const premises={monthSupports,targetRootObserved,daySeatOriginalRootObserved,linkedBranchPressureObserved:linkedPositions.length>0};
 return {dayStem,partner,target,controller,premises,linkedPositions,possible:Object.values(premises).every(Boolean),authority:false};
}
export function auditOppositionEnvelope(){
 const counts={},examples={};
 let layouts=0,eligible=0;
 for(const stem of STEMS){
  const partner=STEMS.find(s=>stemCombination(stem,s)),target=stemCombination(stem,partner).associatedElement;
  const row=counts[target]??={layouts:0,eligible:0,dayStems:{},byPartnerPosition:{year:0,month:0,hour:0}};
  row.dayStems[stem]={layouts:0,eligible:0};
  for(const pi of [0,1,3]){
   for(const y of BRANCHES)for(const m of BRANCHES)for(const d of BRANCHES)for(const h of BRANCHES){
    const bs=[y,m,d,h];
    if(BRANCHES.indexOf(d)%2!==STEMS.indexOf(stem)%2||BRANCHES.indexOf(bs[pi])%2!==STEMS.indexOf(partner)%2)continue;
    layouts++;row.layouts++;row.dayStems[stem].layouts++;
    const r=inspectOppositionEnvelope(stem,bs);
    if(!r.possible)continue;
    eligible++;row.eligible++;row.dayStems[stem].eligible++;row.byPartnerPosition[positions[pi]]++;
    if(!examples[stem])examples[stem]={dayStem:stem,partner,partnerPosition:positions[pi],branches:bs,linkedPositions:r.linkedPositions};
   }
  }
 }
 return {version:'opposition-envelope-v1',layouts,eligible,counts,examples,scope:'day-stem/partner-position/branch-layout; parity only; other stems unspecified',routeGateEvaluated:false,authority:false};
}
