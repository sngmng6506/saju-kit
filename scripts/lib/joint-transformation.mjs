// H4: graph and bounded allocation hypotheses, never a doctrinal winner.
import {reviewStemTransformation} from './stem-transformation-review.mjs';
import {reviewSixHarmonyTransformation} from './six-harmony-transformation.mjs';
import {reviewBranchGroupTransformation} from './branch-group-transformation.mjs';
import {elementRelation} from '../../src/core/elements.js';
export const JOINT_TRANSFORMATION_VERSION='joint-transformation-research-v1';
const MAX_SCENARIOS=4096;
const unique=xs=>[...new Set(xs)].sort();
const intersect=(a,b)=>a.filter(x=>b.includes(x));
const slots=(layer,positions)=>positions.map(p=>layer+':'+p);
const state=(r,k)=>r.judgments[k]?.state??null;

function normalize(r,layer,family,version){
 const group=layer==='branch'&&family!=='six-harmony';
 const incomplete=group&&!r.structurallyComplete;
 const reason=r.target===null?'unspecified-target':incomplete?'incomplete-group':null;
 return {id:r.id,layer,family,positions:r.positions.slice(),slots:slots(layer,r.positions),target:r.target,
  canonicalGroupId:group?r.groupId:null,category:group?r.category:family,
  allocationEligible:reason===null,allocationExclusion:reason,
  localContext:{policy:version,status:state(r,group?'complete-group-context':'transformation-context'),
   cardinalContext:group?state(r,'cardinal-pair-context'):null,
   judgments:Object.fromEntries(Object.entries(r.judgments).map(([k,v])=>[k,v.state]))},
  transformation:null,selectionAuthority:false};
}
function dependency(stem,branch,stemRow,branchRow){
 const so=stemRow.observations,bo=branchRow.observations;
 // Only references to actually observed original occurrences, not inferred efficacy.
 const rootPositions=unique([
  ...so.targetRoots.map(h=>h.position),
  ...so.originalRoots.flatMap(p=>p.matches.map(h=>h.position)),
  ...so.controllers.flatMap(v=>v.roots.map(h=>h.position))
 ]);
 const branchRoots=intersect(branch.positions,rootPositions);
 const contacts=bo.targetContacts;
 const projectionPositions=unique(contacts?.projections.map(v=>v.position)??[]);
 const generatorPositions=unique(contacts?.generators.map(v=>v.position)??[]);
 const controllerPositions=unique(contacts?.controllers.map(v=>v.position)??[]);
 const originals=bo.originalHiddenReview??bo.originalHidden??[];
 const originalPositions=unique(originals.flatMap(h=>h.exactProjections??[]));
 const refs=[
  {kind:'stem-root-context',from:stem.id,to:branch.id,slots:slots('branch',branchRoots)},
  {kind:'branch-target-projection',from:branch.id,to:stem.id,slots:slots('stem',intersect(stem.positions,projectionPositions))},
  {kind:'branch-target-generator',from:branch.id,to:stem.id,slots:slots('stem',intersect(stem.positions,generatorPositions))},
  {kind:'branch-target-controller',from:branch.id,to:stem.id,slots:slots('stem',intersect(stem.positions,controllerPositions))},
  {kind:'branch-original-projection',from:branch.id,to:stem.id,slots:slots('stem',intersect(stem.positions,originalPositions))}
 ].filter(x=>x.slots.length);
 return refs;
}
function makeEdges(nodes,rows){
 const edges=[];
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
  const a=nodes[i],b=nodes[j],shared=intersect(a.slots,b.slots);
  const sameGroup=a.canonicalGroupId!==null&&a.canonicalGroupId===b.canonicalGroupId;
  const targetRelation=a.target===null||b.target===null?'unspecified':a.target===b.target?'same':'different';
  const deps=a.layer===b.layer?[]:a.layer==='stem'?dependency(a,b,rows.get(a.id),rows.get(b.id)):dependency(b,a,rows.get(b.id),rows.get(a.id));
  if(!shared.length&&!sameGroup&&!deps.length)continue;
  const kinds=[
   ...(shared.length?['shared-occurrence',targetRelation+'-target']:[]),
   ...(sameGroup?['canonical-alternative']:[]),
   ...(deps.length?['cross-layer-evidence-dependency']:[])
  ];
  edges.push({id:JSON.stringify([a.id,b.id]),left:a.id,right:b.id,kinds,sharedSlots:shared,
   targetRelation,targetElementRelation:targetRelation==='unspecified'?null:elementRelation(a.target,b.target),
   dependencies:deps,allocationExclusive:shared.length>0||sameGroup,doctrinalExclusionConfirmed:null,priority:null});
 }
 return edges;
}
function components(nodes,edges){
 const neighbors=new Map(nodes.map(n=>[n.id,[]]));
 for(const e of edges){neighbors.get(e.left).push(e.right);neighbors.get(e.right).push(e.left);}
 const seen=new Set(),out=[];
 for(const n of nodes){
  if(seen.has(n.id))continue;
  const queue=[n.id];seen.add(n.id);
  for(let i=0;i<queue.length;i++)for(const k of neighbors.get(queue[i]))if(!seen.has(k)){seen.add(k);queue.push(k);}
  const ids=queue.sort();out.push({candidateIds:ids,edgeIds:edges.filter(e=>ids.includes(e.left)&&ids.includes(e.right)).map(e=>e.id)});
 }
 return out;
}
function enumerate(nodes,edges,maxScenarios){
 const eligible=nodes.filter(n=>n.allocationEligible),exclusive=new Map(eligible.map(n=>[n.id,new Set()]));
 for(const e of edges.filter(e=>e.allocationExclusive)){
  exclusive.get(e.left)?.add(e.right);exclusive.get(e.right)?.add(e.left);
 }
 const result=[],chosen=[],occupied=new Set();let exceeded=false;
 function walk(i){
  if(exceeded)return;
  if(i===eligible.length){
   if(result.length===maxScenarios){exceeded=true;return;}
   const ids=chosen.map(n=>n.id);
   const assignments=chosen.flatMap(n=>n.slots.map(slot=>({slot,target:n.target,candidateId:n.id}))).sort((a,b)=>a.slot.localeCompare(b.slot));
   const activeDependencies=edges.filter(e=>e.dependencies.length&&ids.includes(e.left)&&ids.includes(e.right)).map(e=>e.id);
   result.push({id:JSON.stringify(ids),assumedCandidateIds:ids,assignments,activeDependencyEdgeIds:activeDependencies,confirmed:false});
   return;
  }
  walk(i+1);
  const n=eligible[i];
  if(exceeded||n.slots.some(s=>occupied.has(s))||chosen.some(c=>exclusive.get(n.id).has(c.id)))return;
  chosen.push(n);for(const s of n.slots)occupied.add(s);
  walk(i+1);
  chosen.pop();for(const s of n.slots)occupied.delete(s);
 }
 walk(0);
 return {status:exceeded?'budget-exceeded':'enumerated',maxScenarios,scenarios:exceeded?null:result,
  count:exceeded?null:result.length,complete:!exceeded};
}

export function reviewJointTransformation(saju,{maxScenarios=MAX_SCENARIOS}={}){
 if(!Number.isInteger(maxScenarios)||maxScenarios<1||maxScenarios>MAX_SCENARIOS)throw RangeError('invalid scenario budget');
 const stem=reviewStemTransformation(saju),six=reviewSixHarmonyTransformation(saju),group=reviewBranchGroupTransformation(saju);
 const rows=new Map([...stem.candidates,...six.candidates,...group.candidates].map(r=>[r.id,r]));
 const nodes=[
  ...stem.candidates.map(r=>normalize(r,'stem','stem-pair',stem.version)),
  ...six.candidates.map(r=>normalize(r,'branch','six-harmony',six.version)),
  ...group.candidates.map(r=>normalize(r,'branch',r.family,group.version))
 ].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 if(rows.size!==nodes.length)throw Error('duplicate transformation occurrence');
 const edges=makeEdges(nodes,rows),allocation=enumerate(nodes,edges,maxScenarios);
 return {version:JOINT_TRANSFORMATION_VERSION,status:stem.completeHour?'diagnostic':'partial',completeHour:stem.completeHour,nodes,edges,components:components(nodes,edges),
  allocation:{...allocation,assumption:'exclusive-full-slot-allocation-only',scope:'observed-eligible-candidates-only',
   excluded:nodes.filter(n=>!n.allocationEligible).map(n=>({id:n.id,reason:n.allocationExclusion})),
   wholeChartResolved:false,selectionAuthority:false},
  localReviews:{stem,six,group},selectedScenario:null,transformation:null,effectiveView:null,selectionAuthority:false};
}
