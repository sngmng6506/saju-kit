import {buildSourceArguments} from './source-arguments.mjs';

// An observed route is not an effective route. No synthetic evidence of efficacy.
export function reviewMechanismObligations({saju,request}={}){
 const base=buildSourceArguments({saju,request});
 const reviews=base.context.candidates.map(c=>{
  const witnesses=[];
  const add=(kind,identity,facts)=>{
   const id=JSON.stringify([c.candidateId,kind,...identity]);
   if(witnesses.some(w=>w.id===id))throw new Error('duplicate mechanism witness');
   witnesses.push({id,kind,candidateId:c.candidateId,facts,effect:null});
  };
  for(const p of c.participantRoots)for(const position of p.rootPositions)
   add('original-root',[p.position,position],{participant:p.position,element:p.element,rootPosition:position});
  for(const r of c.targetRoots)add('target-root',[r.position],r);
  for(const v of c.targetVisible)add('target-projection',[v.position],v);
  for(const [kind,profiles] of [['generation',c.generatingProfiles],['control',c.controllingProfiles]])
   for(const p of profiles){
    for(const v of p.visible)add(kind+'-visible',[v.position],{element:p.element,...v});
    for(const r of p.roots)add(kind+'-hidden',[r.position],{element:p.element,...r});
   }
  for(const pair of c.competitionRefs)add('competition',pair,{candidateIds:pair});
  const obligation=(id,kinds,question)=>({
   id:c.candidateId+'/'+id,question,witnessIds:witnesses.filter(w=>kinds.includes(w.kind)).map(w=>w.id),
   status:'unresolved',absenceEstablished:false
  });
  const obligations=[
   obligation('original-retention',['original-root'],'Whether original participant nature remains effective'),
   obligation('target-establishment',['target-root','target-projection','generation-visible','generation-hidden'],'Whether target has sufficient independent effective support'),
   obligation('target-control',['control-visible','control-hidden'],'Whether control effectively damages target formation'),
   obligation('competition-resolution',['competition'],'Whether shared participant competition is resolved'),
   obligation('month-command',[],'Whether effective month command supports transformation'),
   obligation('source-sufficiency',[],'Whether a source-scoped complete condition and exceptions are established')
  ];
  return {candidateId:c.candidateId,target:c.target,witnesses,obligations,
   sourceClauseIds:base.clauses.filter(r=>r.candidateId===c.candidateId).map(r=>r.id),
   formationStatus:'unresolved',decisionAuthority:false};
 });
 return {version:'transformation-mechanism-obligations-v1',base,reviews,decisionAuthority:false};
}
