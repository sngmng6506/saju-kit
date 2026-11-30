// A source-specific equivalence check, not a new proof of transformation.
// The literal-quality policy defines solitaryPair as absence of shared-stem competition.
const sourceId='ditiansui-chanwei-original-note-literal-v2';
const kind='shared-participant-competition-observed';
const validScope=s=>['diagnostic','partial'].includes(s);
const index=rows=>{
 if(!Array.isArray(rows)||rows.some(r=>!r||typeof r.candidateId!=='string'||!r.candidateId||r.decisionAuthority!==false))return null;
 const m=new Map(rows.map(r=>[r.candidateId,r]));
 return m.size===rows.length?m:null;
};
export function reviewSourceObservationBindings({contract,natalEvidence}={}){
 const base={version:'source-observation-binding-v1',decisionAuthority:false};
 const invalid=reason=>({...base,status:'invalid-evidence',reason,reviews:[]});
 const expected=contract?.status;
 if(!validScope(expected)||natalEvidence?.status!==expected||contract.decisionAuthority!==false||natalEvidence.decisionAuthority!==false)return invalid('scope');
 const clauses=index(contract.reviews),observations=index(natalEvidence.reviews);
 if(!clauses||!observations||clauses.size!==observations.size||[...clauses.keys()].some(id=>!observations.has(id)))return invalid('candidate-inventory');
 const reviews=[];
 for(const [id,c] of clauses){
  const n=observations.get(id);
  if(!Array.isArray(c.clauses)||!Array.isArray(n.facts))return invalid('inventory');
  const source=c.clauses.filter(x=>x?.sourceId===sourceId&&x.kind==='literal-quality');
  const facts=n.facts.filter(x=>x?.kind===kind);
  if(source.length>1||facts.length!==1)return invalid('binding-cardinality');
  const f=facts[0];
  if(f.id!==JSON.stringify([id,kind,id])||f.candidateId!==id||f.subject!==id||f.owner!=='competition'||f.ref!==id||f.evidenceKind!=='natal-structural-observation'||f.decisionAuthority!==false||f.effective!==null||!['supported','opposed','unresolved'].includes(f.state)||(expected==='partial'&&f.state==='opposed'))return invalid('observation-contract');
  const bindings=[],unbound=[];
  if(source.length){
   const clause=source[0],value=clause.observations?.solitaryPair;
   if(clause.candidateId!==id||clause.id!==JSON.stringify([id,sourceId,'literal-quality'])||clause.decisionAuthority!==false||![true,false,null].includes(value))return invalid('source-contract');
   const state=f.state==='supported'?false:f.state==='opposed'?true:null;
   bindings.push({predicate:'solitaryPair',sourceClauseId:clause.id,observationId:f.id,relation:'negation',sourceValue:value,observationValue:state,status:state===value?'consistent':'mismatch',independentEvidence:false,actualEffect:null});
   for(const field of Object.keys(clause.observations).filter(k=>k!=='solitaryPair'))unbound.push({sourceClauseId:clause.id,predicate:field,reason:'no-approved-equivalence'});
  }
  reviews.push({candidateId:id,bindings,unbound,formationStatus:'unresolved',decisionAuthority:false});
 }
 const mismatch=reviews.some(r=>r.bindings.some(b=>b.status==='mismatch'));
 return {...base,status:mismatch?'invalid-evidence':expected,reason:mismatch?'source-observation-mismatch':null,reviews,limitations:['same-origin-consistency-not-independent-corroboration','no-effective-operation-binding','no-source-override']};
}
