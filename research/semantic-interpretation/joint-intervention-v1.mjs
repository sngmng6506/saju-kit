// Research-only: exact new intervention identity, not capacity or efficacy.
const refKey=r=>JSON.stringify([r.ruleId,r.witnessId]);
const edgeKey=e=>JSON.stringify(e.kind==='combine'?[e.kind,...[e.from,e.to].sort()]:[e.kind,e.from,e.to]);
const fail=()=>{throw new Error('Invalid joint intervention evidence');};
export function projectJointInterventions(review,sample){
 if(sample.netEffectConfirmed!==null)fail();
 const entries=new Map(review.rules.flatMap(q=>q.witnesses.map(w=>[refKey({ruleId:q.id,witnessId:w.id}),{q,w}])));
 const routes=[sample.support,...sample.rescues],chosen=new Set(routes.map(refKey)),inventory=new Map(),byRoute=new Map();
 if(chosen.size!==routes.length)fail();
 const add=(e,r)=>{
  const k=edgeKey(e),id=refKey(r);
  if(!inventory.has(k))inventory.set(k,{edge:JSON.parse(k),refs:new Set()});
  inventory.get(k).refs.add(id);byRoute.get(id).add(k);
 };
 const helpers=new Map();
 for(const r of routes){
  const id=refKey(r),x=entries.get(id);if(!x||r.effective!==null)fail();
  const {q,w}=x;byRoute.set(id,new Set());
  const t=q.kind==='rescue'?entries.get(refKey({ruleId:q.threatRuleId,witnessId:w.threatWitnessId})):null;
  if((q.kind==='rescue')!==sample.rescues.some(z=>refKey(z)===id)||q.kind==='rescue'&&t?.q.kind!=='damage')fail();
  const inherited=new Set((t?.w.edges??[]).map(edgeKey));
  for(const e of w.edges)if(!inherited.has(edgeKey(e)))add(e,r);
  const options=sample.anchorAssignments.filter(a=>refKey(a.route)===id);
  if(options.length>1)fail();
  for(const a of options)if(a.edge){
   const matches=b=>b.anchorId===a.anchorId&&(b.targetId??null)===a.targetId&&(b.basis??null)===a.basis&&b.edge&&edgeKey(b.edge)===edgeKey(a.edge);
   if(!(w.anchorBindings??[]).some(matches))fail();
   if(!(t?.w.anchorBindings??[]).some(matches))add(a.edge,r);
  }
  if(w.roles?.helper){const h=w.roles.helper;if(!helpers.has(h))helpers.set(h,[]);helpers.get(h).push(id);}
 }
 if(sample.anchorAssignments.some(a=>!chosen.has(refKey(a.route))))fail();
 const shared=[...inventory.values()].filter(x=>x.refs.size>1);
 const owner=new Map(sample.sharedRelations.map(x=>[edgeKey(x.edge),new Set(x.references.filter(r=>['witness','anchor-option'].includes(r.origin)).map(r=>refKey(r.route)))]));
 for(const x of shared){const s=owner.get(JSON.stringify(x.edge));if(!s||s.size!==x.refs.size||[...s].some(id=>!x.refs.has(id)))fail();}
 for(const [k,s] of owner)if(s.size>1&&(!inventory.has(k)||inventory.get(k).refs.size!==s.size))fail();
 const rescueIds=new Set(sample.rescues.map(refKey));
 const groups=[...helpers].filter(([,ids])=>ids.length>1).map(([helperId,ids])=>{
  const perRescue=ids.filter(id=>rescueIds.has(id)).map(id=>({routeId:id,actions:[...byRoute.get(id)].filter(k=>{const [kind,a,b]=JSON.parse(k);return a===helperId||kind==='combine'&&b===helperId;}).sort()}));
  const union=new Set(perRescue.flatMap(r=>r.actions));
  const common=perRescue.length>=2?[...union].filter(k=>perRescue.every(r=>r.actions.includes(k))).sort():[];
  return {helperId,perRescue,distinctActions:[...union].sort(),commonActions:common,
   classification:perRescue.length<2?'not-multi-rescue':perRescue.some(r=>!r.actions.length)?'incomplete-outgoing-inventory':common.length===union.size?'same-outgoing-actions':common.length?'mixed-outgoing-actions':'no-common-outgoing-action',capacityConfirmed:null};
 });
 const contacts=sample.contacts.map(c=>{
  const k=edgeKey(c.edge),a=refKey(c.fromRoute),b=refKey(c.toRoute);
  if(a===b||!byRoute.get(a)?.has(k)||!byRoute.has(b)||c.effectConfirmed!==null)fail();
  return {action:k,fromRoute:a,toRoute:b,classification:byRoute.get(b).has(k)?'shared-intervention-contact':'distinct-cross-route-contact',effectConfirmed:null};
 });
 return {groups,interventions:[...inventory.values()].map(x=>({edge:x.edge,routeIds:[...x.refs].sort()})),sharedActionCount:shared.length,contacts,competitionConfirmed:null,netEffectConfirmed:null,selectionAuthority:false};
}
