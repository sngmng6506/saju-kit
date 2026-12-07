// Separate purity from family selection. A literal control edge alone
// cannot establish that independent support has been removed.
const opposingRoles={
 'follow-wealth':['peer','resource'],
 'follow-officer-killing':['peer','resource','output'],
 'follow-output':['resource'],
 'follow-prosperity':['officer'],
 'follow-strong':['wealth','officer']
};
export function reviewFollowingQuality(scope,formation){
 if(scope.status!=='diagnostic')return [];
 const actors=new Map(scope.actors.map(a=>[a.id,a]));
 return formation.candidates.filter(c=>Object.hasOwn(opposingRoles,c.family)).map(c=>{
  const opposition=scope.actors.filter(a=>opposingRoles[c.family].includes(a.role));
  const includeDay=['follow-wealth','follow-officer-killing'].includes(c.family);
  if(includeDay&&(scope.day.uncontestedRootIds.length||scope.day.contestedRootIds.length))opposition.push(actors.get(scope.day.id));
  const evidence=opposition.map(a=>{
   const controls=scope.actions.filter(e=>e.to===a.id&&e.kind==='control'&&['direct-root-observed','grounded-indirect-path-observed'].includes(e.sourceBasis)&&e.relativeProfile==='left-evidence-dominates'&&!e.blockers.length&&actors.get(e.from)?.role!=='day'&&!opposingRoles[c.family].includes(actors.get(e.from)?.role));
   const intact=a.uncontestedRootIds.length>0;
   const disputed=a.contestedRootIds.length>0||a.contacts.length>0;
   const state=intact?'retained-root':controls.length?'opposition-under-control-review':disputed?'contested':'unrooted-observation';
   return {actorId:a.id,state,rootIds:[...a.uncontestedRootIds],contestedRootIds:[...a.contestedRootIds],controlIds:controls.map(e=>e.id)};
  });
  const retained=evidence.some(e=>e.state==='retained-root');
  const allConstrained=evidence.length>0&&evidence.every(e=>e.state==='opposition-under-control-review');
  const clean=c.status==='preferred-candidate'&&!evidence.length;
  const qualityHypothesis=clean?'genuine-candidate':allConstrained?'false-follow-candidate':null;
  return {family:c.family,qualityHypothesis,status:clean?'clean-structure':retained?'retained-opposition':allConstrained?'constrained-opposition-review':'unresolved',evidence,actualQuality:null,selectionAuthority:false,selectedFamily:formation.family===c.family};
 });
}
