// Refine only the selected family's name using its actual bound anchors.
const names={wealth:{'정재':'정재격','편재':'편재격'},resource:{'정인':'정인격','편인':'편인격'}};
const peerNames={'peer:established-lu':'건록격','peer:month-rob-wealth':'월겁격','peer:yang-blade':'양인격'};
export function projectPatternSubtype(pattern,routes=[]){
 const empty={status:'unresolved',label:null,candidates:[],evidence:[]};
 if(!pattern)return empty;
 const ids=new Set(pattern.candidateIds);
 const bound=routes.filter(r=>ids.has(r.candidateId)&&r.family===pattern.family);
 if(!ids.size||new Set(bound.map(r=>r.candidateId)).size!==ids.size)return {...empty,status:'incomplete-evidence'};
 const family=pattern.family;
 if(!Object.hasOwn(names,family)&&!['peer','blade'].includes(family))return {...empty,status:'not-applicable'};
 const evidence=bound.map(r=>{
  const gods=[...new Set(r.patternAnchors.map(a=>a.tenGod).filter(Boolean))];
  const labels=Object.hasOwn(names,family)?gods.map(g=>names[family][g]).filter(Boolean):Object.hasOwn(peerNames,r.candidateId)?[peerNames[r.candidateId]]:[];
  return {candidateId:r.candidateId,anchorIds:r.patternAnchors.map(a=>a.id),tenGods:gods,labels:[...new Set(labels)]};
 });
 const candidates=[...new Set(evidence.flatMap(e=>e.labels))];
 const complete=evidence.every(e=>e.labels.length>0&&(Object.hasOwn(names,family)?e.tenGods.every(g=>Object.hasOwn(names[family],g)):true));
 const status=!complete?'incomplete-evidence':candidates.length===1?'single-subtype-candidate':candidates.length>1?'mixed-subtype-candidates':'unresolved';
 return {status,label:status==='single-subtype-candidate'?candidates[0]:null,candidates,evidence};
}
