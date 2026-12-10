// Research-only conditional logic over the existing canonical rule graph.
// Variables mean ASSUMED effective route, not observed structure or truth.
const key=JSON.stringify,unique=xs=>[...new Set(xs)],inc=(o,k)=>o[k]=(o[k]??0)+1;
const or=xs=>xs.includes(true)?true:xs.includes(null)?null:false;
const and=xs=>xs.includes(false)?false:xs.includes(null)?null:true;
const not=x=>x===null?null:!x;
export function buildConditionalFormation(c){
 const routes=new Map(c.routes.map(r=>[r.id,r]));
 if(routes.size!==c.routes.length)throw Error('duplicate canonical route');
 const supports=c.routes.filter(r=>r.kind==='support').map(r=>r.id);
 const threats=c.routes.filter(r=>r.kind==='damage').map(r=>({
 threatId:r.id,rescueIds:c.routes.filter(x=>x.kind==='rescue'&&x.threatRouteIds.includes(r.id)).map(x=>x.id)
 }));
 for(const r of c.routes.filter(r=>r.kind==='rescue')){
 if(r.threatRouteIds.length!==1||routes.get(r.threatRouteIds[0])?.kind!=='damage')throw Error('inexact rescue target');
 if(!Object.entries(routes.get(r.threatRouteIds[0]).roles).every(([role,id])=>r.roles[role]===id))throw Error('rescue inherited role mismatch');
 }
 if(c.threats&&key(threats.map(t=>[t.threatId,t.rescueIds]))!==key(c.threats.map(t=>[t.threatRouteId,t.rescueRouteIds])))throw Error('threat graph mismatch');
 return {candidateId:c.candidateId,supports,threats,variables:[...routes.keys()],actualFormation:null};
}
export function evaluateConditionalFormation(formula,assumptions,complete=true){
 const ids=new Set(formula.variables);
 for(const [id,v] of assumptions)if(!ids.has(id)||![true,false,null].includes(v))throw Error('invalid effect assumption');
 const read=id=>assumptions.get(id)??null;
 // No enumerated support is NOT proof that a pattern cannot form.
 const support=formula.supports.length?or(formula.supports.map(read)):null;
 const clauses=formula.threats.map(t=>{
 const threat=read(t.threatId),rescue=or(t.rescueIds.map(read));
 return {...t,threat,rescue,condition:or([not(threat),rescue])};
 });
 const modeled=and([support,...clauses.map(c=>c.condition)]);
 const unresolvedIds=unique([
 ...(support===null?formula.supports.filter(id=>read(id)===null):[]),
 ...clauses.filter(c=>c.condition===null).flatMap(c=>[
 ...(c.threat===null?[c.threatId]:[]),
 ...(c.rescue===null?c.rescueIds.filter(id=>read(id)===null):[])
 ])
 ]);
 return {support,clauses,modeled:complete?modeled:null,state:!complete?'scope-incomplete':modeled===true?'modeled-conditions-satisfied':modeled===false?'modeled-condition-blocked':'modeled-conditions-unresolved',
 unresolvedIds,uncoveredActiveThreatIds:clauses.filter(c=>c.condition===false).map(c=>c.threatId),noEnumeratedSupport:formula.supports.length===0,actualFormation:null};
}
