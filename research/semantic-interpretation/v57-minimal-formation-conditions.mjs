// Exact minimal certificates for the V57 enumerated disjoint-clause model.
// They concern hypothetical route effects, never physical realizability.
const key=JSON.stringify;
export function minimalFormationConditions(formula,assumptions,complete=true){
 const ids=new Set(formula.variables);
 for(const [id,v] of assumptions)if(!ids.has(id)||![true,false,null].includes(v))throw Error('invalid certificate assumption');
 const read=id=>assumptions.get(id)??null;
 const clauses=[{id:'support',kind:'support',missing:!formula.supports.length,literals:formula.supports.map(routeId=>({routeId,effective:true}))},...formula.threats.map(t=>({id:t.threatId,kind:'threat-response',missing:false,literals:[{routeId:t.threatId,effective:false},...t.rescueIds.map(routeId=>({routeId,effective:true}))]}))];
 // Independent *logical variables*, not independent physical effects.
 const used=clauses.flatMap(c=>c.literals.map(x=>x.routeId));
 if(new Set(used).size!==used.length||used.length!==ids.size||used.some(id=>!ids.has(id)))throw Error('certificate requires disjoint complete clauses');
 const rows=clauses.map(c=>{
 const truth=x=>read(x.routeId)===null?null:read(x.routeId)===x.effective;
 const unknown=c.literals.filter(x=>truth(x)===null);
 const state=c.missing?'unmodeled':c.literals.some(x=>truth(x)===true)?'satisfied':unknown.length?'open':'blocked';
 return {id:c.id,kind:c.kind,state,satisfyChoices:state==='open'?unknown:[],blockAssignments:state==='open'?unknown.map(x=>({...x,effective:!x.effective})):[]};
 });
 const open=rows.filter(c=>c.state==='open'),blocked=rows.filter(c=>c.state==='blocked'),missing=rows.some(c=>c.state==='unmodeled');
 const canSatisfy=complete&&!missing&&!blocked.length,canBlock=complete&&(blocked.length>0||open.length>0);
 const satisfyGroups=canSatisfy?open.map(c=>({clauseId:c.id,choices:c.satisfyChoices})):[];
 const blockAlternatives=canBlock?(blocked.length?[{clauseId:blocked[0].id,assignments:[]}]:open.map(c=>({clauseId:c.id,assignments:c.blockAssignments}))):[];
 const count=canSatisfy?satisfyGroups.reduce((n,g)=>n*BigInt(g.choices.length),1n):0n;
 return {clauses:rows,scopeComplete:complete,satisfaction:{possible:canSatisfy,minAdditionalAssignments:canSatisfy?satisfyGroups.length:null,certificateCount:count.toString(),groups:satisfyGroups},blocking:{possible:canBlock,minAdditionalAssignments:canBlock?Math.min(...blockAlternatives.map(x=>x.assignments.length)):null,alternatives:blockAlternatives},actualFormation:null};
}
// Existing grounded footprints are observations, not mutual exclusion
// constraints. Unknown footprints are never interpreted as safety.
export function reviewCertificateInteractions(interaction,assumptions,certificate){
 const trueIds=new Set([...assumptions].filter(([,v])=>v===true).map(([id])=>id));
 const possibleTrue=new Set(certificate.satisfaction.groups.flatMap(g=>g.choices.filter(x=>x.effective).map(x=>x.routeId)));
 const fp=new Set((interaction?.footprints??[]).map(f=>f.routeId));
 const relevant=new Set([...trueIds,...possibleTrue]);
 const pairs=(interaction?.interactions??[]).filter(p=>relevant.has(p.leftRouteId)&&relevant.has(p.rightRouteId)).map(p=>({leftRouteId:p.leftRouteId,rightRouteId:p.rightRouteId,bothAssumed:trueIds.has(p.leftRouteId)&&trueIds.has(p.rightRouteId),exactRescue:p.exactRescue,sharedPhysicalRootIds:p.sharedPhysicalRootIds,sharedDonorActorIds:p.sharedDonorActorIds,restrictionContactObserved:Boolean(p.leftContacts.length||p.rightContacts.length),actualConflict:null}));
 return {pairs,missingFootprintRouteIds:[...relevant].filter(id=>!fp.has(id)),actualJointFeasibility:null};
}
