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
// Record the observed original inputs that may be touched by another
// allocation. These are review obligations, not recalculated effects.
function contextRefs(n,row){
 const o=row.observations,refs=[];
 const add=(kind,layer,positions)=>{const s=slots(layer,unique(positions));if(s.length)refs.push({kind,slots:s});};
 if(n.target!==null)add('month-context','branch',['month']);
 if(n.layer==='stem'){
  add('stem-root-context','branch',[...o.targetRoots.map(h=>h.position),...o.originalRoots.flatMap(p=>p.matches.map(h=>h.position)),...o.controllers.flatMap(v=>v.roots.map(h=>h.position))]);
  add('stem-target-projection','stem',o.targetVisible.map(v=>v.position));
  add('stem-original-support','stem',o.dayPeers.map(v=>v.position));
  add('stem-target-controller','stem',o.controllers.map(v=>v.position));
  add('stem-interference-contact','stem',[...o.interveningControls.map(x=>x.from),...o.mediation]);
 }else{
  const c=o.targetContacts,originals=o.originalHiddenReview??o.originalHidden??[];
  add('branch-target-root','branch',c?.roots.map(h=>h.position)??[]);
  add('branch-outside-root','branch',originals.flatMap(h=>(h.outsideRoots??[]).map(r=>r.position)));
  add('branch-target-projection','stem',c?.projections.map(v=>v.position)??[]);
  add('branch-target-generator','stem',c?.generators.map(v=>v.position)??[]);
  add('branch-target-controller','stem',c?.controllers.map(v=>v.position)??[]);
  add('branch-original-projection','stem',originals.flatMap(h=>[...h.exactProjections,...(h.sameElementProjections??[])]));
  // Zi-Chou source opposition reads these visible stems even if not exact projections.
  add('branch-visible-water-context','stem',n.family==='six-harmony'&&row.members.includes('자')&&row.members.includes('축')?o.visibleWaterStems.map(v=>v.position):[]);
 }
 return refs;
}
function dependency(from,to,row){
 return contextRefs(from,row).map(r=>({kind:r.kind,from:from.id,to:to.id,slots:intersect(r.slots,to.slots)})).filter(r=>r.slots.length);
}
function makeEdges(nodes,rows){
 const edges=[];
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
  const a=nodes[i],b=nodes[j],shared=intersect(a.slots,b.slots);
  const sameGroup=a.canonicalGroupId!==null&&a.canonicalGroupId===b.canonicalGroupId;
  const targetRelation=a.target===null||b.target===null?'unspecified':a.target===b.target?'same':'different';
  const deps=[...dependency(a,b,rows.get(a.id)),...dependency(b,a,rows.get(b.id))];
  if(!shared.length&&!sameGroup&&!deps.length)continue;
  const kinds=[
   ...(shared.length?['shared-occurrence',targetRelation+'-target']:[]),
   ...(sameGroup?['canonical-alternative']:[]),
   ...(deps.length?[a.layer===b.layer?'same-layer-evidence-dependency':'cross-layer-evidence-dependency']:[])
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
