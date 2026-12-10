// Research-only: exact set comparisons within a FIXED explicitly selected
// objective tuple. Counts are hypothetical worlds, not frequencies or scores.
import assert from 'node:assert/strict';
const inc=(o,k,n=1)=>o[k]=(o[k]??0)+n;
const bin=n=>n.toString(2).replaceAll('0','').length;
const classify=(a,b)=>a===null||b===null?'unknown':a===0n?'empty-context':b===a?'no-additional-exclusion':b===0n?'decisive-exclusion':'partial-exclusion';
const read=x=>x?.satisfied==null?null:BigInt(x.satisfied);
const str=x=>x===null?null:x.toString();
export function evaluateObjectiveInformation(joint){
 const {objectives,baseline,subsets}=joint,n=objectives.length,all=(1<<n)-1;
 if(n<1||n>4||new Set(objectives.map(o=>o.id)).size!==n)throw Error('objective audit scope');
 const counts=new Map([[0,read(baseline)],...subsets.map(s=>[s.mask,read(s.counts)])]);
 if(counts.size!==all+1||!Array.from({length:all+1},(_,i)=>counts.has(i)).every(Boolean))throw Error('objective audit incomplete lattice');
 const base=counts.get(0);
 for(let m=0;m<=all;m++)for(let k=0;k<n;k++)if(!(m&(1<<k))){
 const a=counts.get(m),b=counts.get(m|(1<<k));
 if(a!==null&&b!==null&&(a<0n||b<0n||b>a))throw Error('objective audit monotonicity');
 }
 const methods=objectives.map((o,i)=>{
 const bit=1<<i,contexts=[];
 for(let mask=0;mask<=all;mask++)if(!(mask&bit)){
 const a=counts.get(mask),b=counts.get(mask|bit);
 contexts.push({mask,contextIds:objectives.filter((_,k)=>mask&(1<<k)).map(o=>o.id),state:classify(a,b),before:str(a),after:str(b),excluded:a===null||b===null?null:str(a-b)});
 }
 const solo=contexts.find(x=>x.mask===0),leaveOneOut=contexts.find(x=>x.mask===(all^bit)),informative=contexts.filter(x=>['partial-exclusion','decisive-exclusion'].includes(x.state));
 const positiveContexts=contexts.filter(x=>!['empty-context','unknown'].includes(x.state));
 const allKnown=contexts.every(x=>x.state!=='unknown');
 return {id:o.id,solo,leaveOneOut,contexts,contextSensitive:positiveContexts.some(x=>x.state==='no-additional-exclusion')&&informative.length>0,decisiveOnlyInContext:solo.state==='partial-exclusion'&&contexts.some(x=>x.mask!==0&&x.state==='decisive-exclusion'),redundantWithinAllNonemptyContexts:allKnown&&positiveContexts.length>0&&informative.length===0,actualPriority:null};
 });
 const pairs=[];
 for(let i=0;i<n;i++)for(let k=i+1;k<n;k++){
 const a=counts.get(1<<i),b=counts.get(1<<k),both=counts.get((1<<i)|(1<<k));
 const known=base!==null&&a!==null&&b!==null&&both!==null;
 let relation='unknown';
 if(known){
 if(base===0n)relation='empty-baseline';
 else if(a===0n||b===0n)relation='individual-obstruction';
 else if(a===b&&both===a)relation='equivalent-on-formation-set';
 else if(both===a)relation='left-contained-in-right';
 else if(both===b)relation='right-contained-in-left';
 else if(both===0n)relation='disjoint-nonempty';
 else relation='overlap-with-unique-exclusions';
 }
 pairs.push({ids:[objectives[i].id,objectives[k].id],relation,left:str(a),right:str(b),both:str(both),leftOnly:known?str(a-both):null,rightOnly:known?str(b-both):null,neither:known?str(base-a-b+both):null});
 }
 const exact=Array.from(counts.values()).every(x=>x!==null);
 const minConflicts=base===0n?[]:joint.minimalConflicts;
 // All nonempty maximal compatible subsets. An empty baseline is not an
 // obstruction caused by a school. Incomplete lattice => no completeness claim.
 const maximalCompatible=base===0n||!exact?null:[...counts].filter(([mask,v])=>v>0n&&!Array.from({length:n},(_,i)=>i).some(i=>!(mask&(1<<i))&&counts.get(mask|(1<<i))>0n)).map(([mask,v])=>({ids:objectives.filter((_,i)=>mask&(1<<i)).map(o=>o.id),count:str(v)}));
 return {baseline:str(base),joint:str(counts.get(all)),exact,methods,pairs,minimalConflicts:minConflicts,maximalCompatible,roleConflictCount:joint.roleConflicts.length,actualPreference:null};
}
export function createObjectiveInformationAudit(){
 const z={rows:0,nonemptyBaseline:0,emptyBaseline:0,exact:0,budget:0,fullJointNonempty:0,byTupleSize:{},methods:{},pairs:{},conflictsBySize:{},multipleMaximalCompatible:0,maximalCompatibleCount:0,roleConflictRows:0,examples:[]};
 function observe(joint,chartIndex,candidateId){
 const q=evaluateObjectiveInformation(joint);z.rows++;z.nonemptyBaseline+=Number(q.baseline!=='0');z.emptyBaseline+=Number(q.baseline==='0');z.exact+=Number(q.exact);z.budget+=Number(!q.exact);z.fullJointNonempty+=Number(q.joint!==null&&q.joint!=='0');inc(z.byTupleSize,String(q.methods.length));
 z.roleConflictRows+=Number(q.roleConflictCount>0);
 if(q.maximalCompatible){z.maximalCompatibleCount+=q.maximalCompatible.length;z.multipleMaximalCompatible+=Number(q.maximalCompatible.length>1);}
 for(const m of q.methods){
 const s=z.methods[m.id]??={rows:0,nonemptyBaseline:0,solo:{},leaveOneOut:{},contexts:{},contextsBySize:{},contextSensitive:0,decisiveOnlyInContext:0,redundantWithinAllNonemptyContexts:0,minimalConflictMembership:0};
 s.rows++;s.nonemptyBaseline+=Number(q.baseline!=='0');inc(s.solo,m.solo.state);inc(s.leaveOneOut,m.leaveOneOut.state);
 for(const x of m.contexts){inc(s.contexts,x.state);inc(s.contextsBySize[bin(x.mask)]??={},x.state);}
 s.contextSensitive+=Number(m.contextSensitive);s.decisiveOnlyInContext+=Number(m.decisiveOnlyInContext);s.redundantWithinAllNonemptyContexts+=Number(m.redundantWithinAllNonemptyContexts);s.minimalConflictMembership+=q.minimalConflicts.filter(ids=>ids.includes(m.id)).length;
 }
 for(const p of q.pairs)inc(z.pairs[p.ids.join('+')]??={},p.relation);
 for(const ids of q.minimalConflicts)inc(z.conflictsBySize,ids.length);
 if(q.minimalConflicts.some(ids=>ids.length>1)&&z.examples.length<5)z.examples.push({chartIndex,candidateId,baseline:q.baseline,joint:q.joint,minimalConflicts:q.minimalConflicts,maximalCompatible:q.maximalCompatible,methods:q.methods.map(m=>({id:m.id,solo:m.solo.state,leaveOneOut:m.leaveOneOut.state,decisiveOnlyInContext:m.decisiveOnlyInContext})),actualPreference:null});
 }
 function finish(){
 assert.equal(z.rows,z.exact+z.budget);assert.equal(z.rows,z.nonemptyBaseline+z.emptyBaseline);
 for(const m of Object.values(z.methods)){assert.equal(Object.values(m.solo).reduce((a,b)=>a+b,0),m.rows);assert.equal(Object.values(m.leaveOneOut).reduce((a,b)=>a+b,0),m.rows);}
 return {...z,scope:'one-deterministic-representative-selection-per-candidate-not-all-method-alternatives',actualPreference:null};
 }
 return {observe,finish};
}
