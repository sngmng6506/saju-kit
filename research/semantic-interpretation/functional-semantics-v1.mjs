// Research-only projection of existing occurrence-bound literal actions.
// Function labels describe topology, not necessity, efficacy or auspiciousness.
const groups={비견:'peer',겁재:'peer',식신:'output',상관:'output',편재:'wealth',정재:'wealth',편관:'officer',정관:'officer',편인:'resource',정인:'resource'};
const map={
 'resource:day:generate':'resource-support',
 'resource:peer:generate':'resource-peer-supply',
 'peer:output:generate':'peer-output-supply',
 'output:wealth:generate':'output-wealth-supply',
 'wealth:officer:generate':'wealth-officer-supply',
 'officer:resource:generate':'officer-resource-supply',
 'wealth:resource:control':'wealth-controls-resource',
 'resource:output:control':'resource-controls-output',
 'officer:peer:control':'officer-controls-peer',
 'officer:day:control':'officer-controls-day',
 'peer:wealth:control':'peer-controls-wealth',
 'day:output:generate':'day-output-drain',
 'day:wealth:control':'day-controls-wealth',
 'output:officer:control':'output-controls-officer'
};
const own=(o,k)=>Object.hasOwn(o,k);
const index=xs=>Array.isArray(xs)&&xs.every(x=>x&&typeof x.id==='string'&&x.id)&&new Set(xs.map(x=>x.id)).size===xs.length?new Map(xs.map(x=>[x.id,x])):null;
export function projectFunctionalSemantics(capacity,supply){
 const base={version:'functional-semantics-research-v1',selectionAuthority:false,effective:null};
 const bad=()=>({...base,status:'invalid-evidence',functions:[],unclassifiedActionIds:[]});
 if(!capacity||!supply||!['diagnostic','partial'].includes(capacity.status)||capacity.status!==supply.status||
 capacity.selectionAuthority!==false||supply.selectionAuthority!==false||supply.effectiveSupply!==null||
 supply.completeHour!==(supply.status==='diagnostic'))return bad();
 const actors=index(capacity.occurrences),observations=index(supply.occurrences);
 if(!actors||!observations||actors.size!==observations.size||!Array.isArray(supply.actions))return bad();
 for(const [id,a] of actors){
  const o=observations.get(id);
  if(!own(groups,a.tenGod)||!['visible','hidden'].includes(a.layer)||!o||o.layer!==a.layer||o.effectiveSupply!==null||
   (a.dayReference===true)!==(id==='visible:day')||(!supply.completeHour&&id.split(':')[1]==='hour'))return bad();
 }
 if(actors.get('visible:day')?.layer!=='visible')return bad();
 const category=a=>a.dayReference?'day':groups[a.tenGod];
 const seen=new Set(),functions=[],unclassifiedActionIds=[];
 for(const e of supply.actions){
  if(!e||!actors.has(e.from)||!actors.has(e.to)||e.from===e.to||e.edgeId!==e.from+'>'+e.to||
   !['generate','control'].includes(e.kind)||e.effective!==null||e.selectionAuthority!==false||seen.has(e.edgeId))return bad();
  seen.add(e.edgeId);
  const a=actors.get(e.from),b=actors.get(e.to);
  const k=[category(a),category(b),e.kind].join(':');
  if(!own(map,k)){unclassifiedActionIds.push(e.edgeId);continue;}
  const parent=map[k];
  const functionId=parent==='output-controls-officer'&&b.tenGod==='편관'?(a.tenGod==='식신'?'food-controls-killing':'hurting-controls-killing'):parent;
  functions.push({actionId:e.edgeId,actorId:e.from,targetId:e.to,actorTenGod:a.tenGod,targetTenGod:b.tenGod,
   relation:e.kind,functionId,parentFunctionId:parent===functionId?null:parent,
   sourceBasis:e.sourceBasis??null,targetAccess:e.targetAccess??null,
   necessityConfirmed:null,adequacyConfirmed:null,effective:null,selectionAuthority:false});
 }
 return {...base,status:supply.status,functions,unclassifiedActionIds};
}
