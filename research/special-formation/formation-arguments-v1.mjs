import {reviewFormationScope} from './formation-scope-v1.mjs';

// Observation predicates and classical sufficiency are separate domains.
// Both sides of a structural question can be observed without implying
// that either side has enough effective force.
export function reviewFormationArguments(input){
 const x=reviewFormationScope(input);
 const base={version:'formation-arguments-research-v1',status:x.status,completeHour:x.completeHour,selectedFamily:null,ordinaryOverride:false,decisionAuthority:false};
 if(x.status==='provisional')return {...base,evidence:x,arguments:[],qualityReviews:[]};
 const actors=new Map(x.actors.map(a=>[a.id,a]));
 const roles=(...rs)=>x.actors.filter(a=>rs.includes(a.role)).map(a=>a.id);
 const edges=(from,to,kind)=>x.actions.filter(e=>from.includes(actors.get(e.from).role)&&to.includes(actors.get(e.to).role)&&e.kind===kind).map(e=>e.id);
 const support=['peer','resource'],burden=['output','wealth','officer'];
 const roots=ids=>[...new Set(ids.flatMap(id=>actors.get(id).uncontestedRootIds))].sort();
 const contested=ids=>[...new Set(ids.flatMap(id=>actors.get(id).contestedRootIds))].sort();
 const refs=(actorIds=[],actionIds=[],rootIds=[],formationIds=[])=>({actorIds:[...new Set(actorIds)],actionIds:[...new Set(actionIds)],rootIds:[...new Set(rootIds)],formationIds:[...new Set(formationIds)]});
 const present=r=>Object.values(r).some(a=>a.length>0);
 const premise=(id,question,positive,negative=refs())=>{
  const p=present(positive),n=present(negative);
  return {id,question,observation:p&&n?'both-observed':p?'positive-observed':n?'negative-observed':x.completeHour?'neither-observed':'unknown',positive,negative,sufficiency:'unresolved',effectiveConclusion:null};
 };
 const supportIds=roles(...support),burdenIds=roles(...burden);
 const daySupply=edges(['resource'],['day'],'generate');
 const dayPressure=edges(['officer'],['day'],'control');
 const dayDrain=edges(['day'],['output'],'generate');
 const dayWealth=edges(['day'],['wealth'],'control');
 const rootEvidence=refs([],[],x.day.uncontestedRootIds);
 const uncertainRoots=refs([],[],x.day.contestedRootIds);
 const independence=()=>premise('day-support-context','Literal self-support versus pressure or disruption; no independence conclusion',
  refs(supportIds,daySupply,x.day.uncontestedRootIds),refs([],dayPressure,x.day.contestedRootIds));
 const dominance=(id,focus,opposing)=>premise(id,'Root-backed role observations on both sides; no magnitude comparison',
  refs([],[],roots(roles(...focus))),refs([],[],roots(roles(...opposing))));
 const flow=(id,from,to,opFrom,opTo)=>premise(id,'Literal generation versus directed control; no effective flow conclusion',
  refs([],edges(from,to,'generate')),refs([],edges(opFrom,opTo,'control')));
 const output=()=>[
  premise('day-root-context','Intact and contested day roots, not a following-output veto',rootEvidence,uncertainRoots),
  flow('output-led-flow',['day'],['output'],['resource'],['output']),
  flow('wealth-reception',['output'],['wealth'],['peer'],['wealth']),
  premise('output-support-context','Support and drainage may coexist',refs(supportIds,daySupply),refs([],dayDrain))
 ];
 const followQuality=family=>({family,axis:'genuine-false-following',status:'unresolved',value:null,premises:[
  independence(),premise('support-disruption','Observed attacks on supporting actors and contested root slots',
   refs([],edges(['wealth'],['resource'],'control').concat(edges(['officer'],['peer'],'control')),contested(supportIds)),
   refs([],[],roots(supportIds)))
 ],decisionAuthority:false});
 const map={
  ordinary:()=>[independence(),premise('exceptional-alternatives','Observed burden and day combination require separate review',refs(burdenIds,dayDrain.concat(dayWealth,dayPressure),[],x.h7.dayPairIds),refs(supportIds,daySupply))],
  'follow-wealth':()=>[independence(),dominance('wealth-dominance',['wealth'],support),flow('wealth-flow',['output'],['wealth'],['peer'],['wealth'])],
  'follow-officer-killing':()=>[independence(),dominance('officer-dominance',['officer'],support),flow('officer-flow',['wealth'],['officer'],['output'],['officer'])],
  'follow-output':output,
  'follow-prosperity':()=>[dominance('peer-dominance',['peer'],burden),premise('officer-opposition','Peer roots versus literal officer control',refs([],[],roots(roles('peer'))),refs([],edges(['officer'],['peer','day'],'control')))],
  'follow-strong':()=>[dominance('joint-support-dominance',support,burden),premise('support-versus-drain','Support generation versus drainage and control',refs([],daySupply),refs([],dayDrain.concat(dayPressure,dayWealth)))],
  'follow-qi':()=>[flow('output-to-wealth',['output'],['wealth'],['peer'],['wealth']),flow('wealth-to-officer',['wealth'],['officer'],['output'],['officer']),flow('officer-to-resource',['officer'],['resource'],['wealth'],['resource']),flow('resource-to-peer',['resource'],['peer','day'],['wealth'],['resource']),flow('peer-to-output',['peer','day'],['output'],['resource'],['output'])],
  'follow-mixed-tendency':()=>[independence(),dominance('burden-dominance',burden,support),flow('output-to-wealth',['output'],['wealth'],['peer'],['wealth']),flow('wealth-to-officer',['wealth'],['officer'],['output'],['officer'])],
  huaqi:()=>[premise('day-pair-observation','Day-involving stem pair versus retained literal roots; H7 efficacy not evaluated',refs([],[],[],x.h7.dayPairIds),rootEvidence),premise('target-context','Observed branch formations; neither transformation nor coherence inferred',refs([],[],[],x.formations.filter(f=>f.layer==='branch'&&f.structurallyComplete).map(f=>f.id)))]
 };
 // Context bindings are explicitly not discharges of the obligation.
 // Missing mappings are retained as unbound, never treated as satisfied.
 const bindings={
  'ordinary-applicability':['day-support-context'],
  'exceptional-alternatives':['exceptional-alternatives'],
  'independent-day-support':['day-support-context'],
  'wealth-dominance':['wealth-dominance','wealth-flow'],
  'officer-dominance':['officer-dominance','officer-flow'],
  'opposing-support-access':['day-support-context'],
  'output-led-flow':['output-led-flow'],
  'wealth-reception':['wealth-reception'],
  'support-compatibility':['day-root-context','output-support-context'],
  'peer-dominance':['peer-dominance'],
  'effective-officer-opposition':['officer-opposition'],
  'joint-support-dominance':['joint-support-dominance'],
  'effective-drain-or-control':['support-versus-drain'],
  'source-specific-coherence':['output-to-wealth','wealth-to-officer','officer-to-resource','resource-to-peer','peer-to-output'],
  'effective-opposition':['output-to-wealth','wealth-to-officer','officer-to-resource','resource-to-peer','peer-to-output'],
  'burden-flow-coherence':['burden-dominance','output-to-wealth','wealth-to-officer'],
  'day-pair-effective-transformation':['day-pair-observation'],
  'chart-wide-target-coherence':['target-context']
 };
 const arguments_=x.hypotheses.filter(h=>h.family!=='false-follow').map(h=>{
  const premises=map[h.family](),ids=new Set(premises.map(p=>p.id));
  return {family:h.family,formationStatus:'unresolved',decisionAuthority:false,premises,
   obligations:h.obligations.map(o=>{
    const premiseIds=(bindings[o.id]??[]).filter(id=>ids.has(id));
    return {id:o.id,premiseIds,binding:premiseIds.length?'context-only':'unbound',status:'unresolved'};
   })};
 });
 return {...base,evidence:x,arguments:arguments_,qualityReviews:arguments_.filter(a=>a.family.startsWith('follow-')).map(a=>followQuality(a.family)),
  limitations:['observation-polarity-not-classical-necessity','both-observed-not-logical-contradiction','root-ids-shared-not-force-budgets','no-effective-inference','no-source-label-fitting','no-h7-policy-invocation']};
}
