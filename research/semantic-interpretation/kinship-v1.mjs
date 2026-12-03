import {analyzeNatalStructure,validateNatalPillars,tenGodForStem} from '../../src/core/natal.js';
import {analyzeNatalRelations} from '../../src/core/natal-relations.js';
import {analyzeNatalContext} from '../../src/core/natal-context.js';

export const KINSHIP_VERSION='kinship-research-v1';
const POSITIONS=['year','month','day','hour'];
const STEMS=['갑','을','병','정','무','기','경','신','임','계'];
const ROLES=['ancestor','father','mother','siblings','spouse','children'];
const POLICIES={
 'ziping-kinship-relative-v1':{source:'ziping-palace-kinship',palaces:{year:['ancestor'],month:['father','mother'],day:['spouse'],hour:['children']}},
 'sanming-kinship-absolute-v1':{source:'sanming-six-kin',palaces:{year:['ancestor'],month:['father','mother','siblings'],day:['spouse'],hour:['children']}}
};
const RELATIVE={father:['편재'],mother:['정인'],siblings:['비견'],spouse:['정재'],children:['정관','편관']};
// Source convention, not the user's sex, identity, actual family or
// relationship status. Only the principal explicitly stated male-chart
// clause is adopted; alternative clauses and fallback rules excluded.
function targets(day,role,policy){
 if(role==='ancestor')return [];
 if(policy==='ziping-kinship-relative-v1')return STEMS.filter(s=>RELATIVE[role].includes(tenGodForStem(day,s)));
 const absolute={father:['편재','정재',0],mother:['편인','정인',1],siblings:['비견','겁재',null],spouse:['편재','정재',1],children:['편관','정관',null]}[role];
 return STEMS.filter((s,i)=>absolute.slice(0,2).includes(tenGodForStem(day,s))&&(absolute[2]===null||i%2===absolute[2]));
}
const id=(...x)=>JSON.stringify(x);
export function observeKinshipInventory(saju){
 const n=analyzeNatalStructure({saju}),p=validateNatalPillars(saju),c=analyzeNatalContext({saju}),relations=analyzeNatalRelations({saju});
 const actors=POSITIONS.flatMap(position=>{
  if(!p[position])return [];
  return [{id:id(position,'visible',p[position].stem),position,layer:'visible',stem:p[position].stem,tenGod:n.pillars[position].stem.tenGod,isSelf:position==='day'},
    ...n.pillars[position].branch.hiddenStems.map(h=>({id:id(position,'hidden',h.stem,h.role),position,layer:'hidden',stem:h.stem,tenGod:h.tenGod,hiddenRole:h.role,isSelf:false}))];
 });
 return {n,p,c,relations,actors};
}
export function analyzeKinship({saju,birthBasis,policy,convention}={}){
 if(!Object.hasOwn(POLICIES,policy))throw Error('unsupported kinship source policy');
 if(convention!=='classical-male-chart')throw Error('explicit classical-male-chart convention required');
 if(!['verified-chart','provisional-chart'].includes(birthBasis))throw Error('invalid birth basis');
 const {n,p,c,relations,actors}=observeKinshipInventory(saju),completeHour=n.metadata.completeHour;
 const out={version:KINSHIP_VERSION,policy,source:POLICIES[policy].source,convention,birthBasis,completeHour,status:birthBasis==='provisional-chart'?'unavailable':completeHour?'diagnostic':'partial',
  decisionAuthority:false,actualFamily:null,relationshipQuality:null,palaces:null,actors:null,roles:null,
  limitations:['traditional-symbolic-assignment-not-person-identification','principal-male-chart-clause-only','no-substitute-star-or-fallback','presence-not-effective-support','no-life-event-or-family-outcome']};
 if(out.status==='unavailable')return out;
 out.actors=actors;
 out.palaces=POSITIONS.map(position=>({position,roleIds:[...POLICIES[policy].palaces[position]],available:p[position]!==null,
  branch:p[position]?.branch??null,actorIds:actors.filter(a=>a.position===position&&!a.isSelf).map(a=>a.id),
  contacts:p[position]?relations.pairs.filter(q=>q.left===position||q.right===position).map(q=>({left:q.left,right:q.right,stemSignals:q.stemSignals,branchSignals:q.branchSignals,effect:null})):null}));
 out.roles=ROLES.map(role=>{
  const stems=targets(n.dayMaster.stem,role,policy);
  const found=actors.filter(a=>!a.isSelf&&stems.includes(a.stem));
  const positions=POSITIONS.filter(k=>POLICIES[policy].palaces[k].includes(role));
  const samePalace=found.filter(a=>positions.includes(a.position));
  return {role,starPolicy:stems.length?'primary-source-mapping':'not-specified',targetStems:stems,targetTenGods:stems.map(s=>tenGodForStem(n.dayMaster.stem,s)),
   palacePositions:positions,visibleIds:found.filter(a=>a.layer==='visible').map(a=>a.id),hiddenIds:found.filter(a=>a.layer==='hidden').map(a=>a.id),
   samePalaceIds:samePalace.map(a=>a.id),observed:stems.length?(found.length?true:completeHour?false:null):null,
   roots:found.filter(a=>a.layer==='visible').map(a=>({actorId:a.id,matches:c.rootEvidence.find(x=>x.position===a.position).matches,effective:null})),
   actualPerson:null,effective:null,relationshipQuality:null};
 });
 return out;
}
