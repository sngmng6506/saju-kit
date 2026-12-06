// Research-only binding of existing requirements, not a force or sufficiency verdict.
import {projectJointInterventions} from './joint-intervention-v1.mjs';
const key=JSON.stringify, ref=r=>key([r.ruleId,r.witnessId]);
const fail=()=>{throw new Error('Invalid rescue obligation evidence');};
const source='https://www.chenshupaipan.com/books/5/3878.html';
const officer={effect:'resource-effective',preserve:'officer-preserved',helper:['정인','편인'],target:['정관']};
const policies=Object.freeze({
 'food-wealth-rescue':{family:'food',threat:'food-owl',effect:'wealth-effective',preserve:'food-preserved',helper:['정재','편재'],obstacle:['편인'],target:['식신']},
 'officer-resource-rescue':{...officer,family:'officer',threat:'officer-hurting',obstacle:['상관']},
 'wealth-secondary-officer-resource-rescue':{...officer,family:'wealth',threat:'wealth-secondary-officer-damage',anchor:true,obstacle:['식신','상관']},
 'resource-secondary-officer-resource-rescue':{...officer,family:'resource',threat:'resource-secondary-officer-damage',anchor:true,obstacle:['식신','상관']}
});
export function projectRescueObligations(review,sample,capacity){
 const p=projectJointInterventions(review,sample);
 if(capacity.selectionAuthority!==false||!['diagnostic','partial'].includes(capacity.status)||!Array.isArray(capacity.occurrences))fail();
 const actors=new Map(capacity.occurrences.map(a=>[a.id,a]));
 if(actors.size!==capacity.occurrences.length)fail();
 const entries=new Map(review.rules.flatMap(q=>q.witnesses.map(w=>[ref({ruleId:q.id,witnessId:w.id}),{q,w}])));
 const requirements=new Map(),routes=[];
 const add=(route,label,identity)=>{
  const id=key(identity);
  if(!requirements.has(id))requirements.set(id,{id,identity,references:[],state:'unresolved',actualEffect:null});
  requirements.get(id).references.push({routeId:route,label});return id;
 };
 for(const r of sample.rescues){
  const id=ref(r),x=entries.get(id);if(!x)fail();
  const {q,w}=x,s=Object.hasOwn(policies,q.id)?policies[q.id]:null;
  if(!s){routes.push({routeId:id,ruleId:q.id,status:'unmapped-rule',requirements:[],unmappedConditions:[...q.unresolvedConditions]});continue;}
  if(review.family!==s.family||q.threatRuleId!==s.threat||q.conditionResolved!==false||q.effective!==null||w.effective!==null)fail();
  const t=entries.get(ref({ruleId:s.threat,witnessId:w.threatWitnessId}));
  const {helper,obstacle,target}=w.roles;
  if(!t||t.w.roles.target!==target||t.w.roles.obstacle!==obstacle||new Set([helper,obstacle,target]).size!==3)fail();
  for(const role of ['helper','obstacle','target'])if(!s[role].includes(actors.get(w.roles[role])?.tenGod))fail();
  const control=['control',helper,obstacle],pressure=['control',obstacle,target];
  if(!p.interventions.some(a=>key(a.edge)===key(control)&&a.routeIds.includes(id))||!t.w.edges.some(e=>key([e.kind,e.from,e.to])===key(pressure)))fail();
  const expected=[s.effect,s.preserve,...(s.anchor?['family-anchor-preserved']:[])];
  if(new Set(q.unresolvedConditions).size!==q.unresolvedConditions.length||expected.some(v=>!q.unresolvedConditions.includes(v)))fail();
  // Shared intervention review does not merge preservation of distinct targets.
  const req=[add(id,s.effect,['effective-intervention',control]),add(id,s.preserve,['preservation-under-threat',target,s.threat,w.threatWitnessId,control])];
  if(s.anchor){
   const opts=sample.anchorAssignments.filter(a=>ref(a.route)===id);
   if(opts.length!==1||!review.anchorIds.includes(opts[0].anchorId)||opts[0].targetId!==target||!actors.has(opts[0].anchorId))fail();
   const a=opts[0];
   req.push(add(id,'family-anchor-preserved',['preservation-under-anchor-binding',a.anchorId,target,a.basis,a.edge?[a.edge.kind,a.edge.from,a.edge.to]:null,s.threat,w.threatWitnessId,control]));
  }
  routes.push({routeId:id,ruleId:q.id,source,sourceScope:s.anchor?'engine-extension':'direct-clause',status:'mapped-review',requirements:req,unmappedConditions:q.unresolvedConditions.filter(v=>!expected.includes(v))});
 }
 return {version:'joint-rescue-obligations-research-v1',routes,requirements:[...requirements.values()],selectionAuthority:false,resolutionConfirmed:null};
}
