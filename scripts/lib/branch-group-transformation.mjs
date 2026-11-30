// H3: group occurrence review only. Core owns canonical group membership.
import {createElementObservation} from '../../src/core/element-structure.js';
import {observeInteractionContext} from '../../src/core/interaction-context.js';
import {observeFormationEvidence} from '../../src/core/formation-evidence.js';
import {evaluateArguments} from '../../src/features/pattern/outcome-argumentation.js';
import {transformationInventory,targetContacts} from './transformation-inventory.mjs';
export const GROUP_TRANSFORMATION_VERSION='branch-group-transformation-research-v1';
const groupTypes=new Set(['branch.threeHarmony','branch.threeHarmonyCandidate','branch.seasonalHarmony','branch.seasonalHarmonyCandidate']);
const family=f=>f.type.startsWith('branch.threeHarmony')?'three-harmony':'seasonal-harmony';
const groupId=f=>family(f)+':'+f.members.join('');
const clauses={
 'complete-membership':{source:null,basis:'three distinct canonical branches are observed; not conversion'},
 'cardinal-pair-context':{source:null,basis:'two distinct three-harmony members include the cardinal; research context, not a full group'},
 'noncardinal-pair-review':{source:null,basis:'missing cardinal is an incomplete observation, not proof of zero action'},
 'seasonal-pair-review':{source:null,basis:'two seasonal members are incomplete; not automatically a three-harmony half-group'},
 'complete-supported-context':{source:'DT_GROUP',basis:'operational month support, visible target and substantial target root proxy for group context; source cases discuss group usage, not literal conversion'},
 'partial-supported-context':{source:null,basis:'same support observations for a cardinal pair, on a separate axis'},
 'clash-contact':{source:null,basis:'overlapping clash requires review; not cancellation'},
 'other-disruption-contact':{source:null,basis:'other observed disruption requires review; not cancellation'},
 'shared-occurrence-contact':{source:null,basis:'overlapping formation requires joint review; not independent force'},
 'target-controller-contact':{source:null,basis:'visible control contact requires damage review; no confirmed damage'},
 'original-projection-contact':{source:null,basis:'original non-target hidden stem is visibly projected; no confirmed retention'}
};
export function reviewBranchGroupTransformation(saju,{includeArgumentInput=false}={}){
 const obs=createElementObservation(saju),structure=obs.structure(),context=observeInteractionContext(obs.pillars,structure,obs.relations());
 const e=observeFormationEvidence(obs.pillars,structure,context),inventory=transformationInventory(saju);
 const groups=e.formations.filter(f=>groupTypes.has(f.type));
 // Same canonical family has one identity, possibly multiple occurrence selections.
 const candidates=groups.map(f=>{
  const complete=f.flags.structurallyComplete,kind=family(f),cardinal=f.members[1];
  const participants=f.positions.map(position=>({position,branch:inventory.pillars[position].branch,hidden:inventory.hidden.filter(h=>h.position===position)}));
  const present=participants.map(p=>p.branch),missing=f.members.filter(b=>!present.includes(b));
  const cardinalPositions=participants.filter(p=>p.branch===cardinal).map(p=>p.position);
  const category=complete?'complete':kind==='three-harmony'?(cardinalPositions.length?'cardinal-half-candidate':'noncardinal-pair-candidate'):'seasonal-pair-candidate';
  const contacts=targetContacts(inventory,f.target);
  const originalHidden=participants.flatMap(p=>p.hidden.filter(h=>h.element!==f.target).map(h=>({...h,
   exactProjections:inventory.visible.filter(v=>v.stem===h.stem).map(v=>v.position),
   outsideRoots:inventory.hidden.filter(r=>!f.positions.includes(r.position)&&r.element===h.element)})));
  const allMemberOccurrences=Object.entries(inventory.pillars).filter(([,p])=>p!==null&&f.members.includes(p.branch)).map(([position,p])=>({position,branch:p.branch}));
  const alternatives=groups.filter(g=>g.id!==f.id&&groupId(g)===groupId(f)).map(g=>({id:g.id,positions:g.positions}));
  // Complete groups subsume their raw pair evidence; never promote pair rows to separate effects.
  const subsumedPairs=complete?structure.formations.filter(p=>p.type===f.type+'Candidate'&&p.members.join()===f.members.join()&&p.positions.every(pos=>f.positions.includes(pos))).map(p=>({id:p.type+':'+p.positions.join('-'),positions:p.positions,matched:p.matched,missing:p.missing})):[];
  const disturbances=context.disruptions.filter(d=>d.positions.some(p=>f.positions.includes(p))).map(d=>({...d,affectedPositions:d.positions.filter(p=>f.positions.includes(p))}));
  const overlaps=[...f.sameTargetOverlaps,...f.competingOverlaps];
  const observations={participants,allMemberOccurrences,alternatives,subsumedPairs,cardinal,cardinalPositions,missing,monthIncluded:f.positions.includes('month'),cardinalIsMonth:cardinalPositions.includes('month'),
   contiguous:f.flags.contiguous,monthRelation:f.monthRelation,seasonRelation:f.seasonRelation,monthSupports:f.flags.monthSupports,targetContacts:contacts,originalHidden,disturbances,overlaps};
  const propositions=[],evidence=[],rules=[];
  const literal=(propositionId,sign='for')=>({propositionId,sign});
  const prop=(id,level)=>{propositions.push({id,kind:id,level,subject:f.id});return id;};
  const h=id=>prop(id,'structural-hypothesis');
  const fact=(id,condition,field)=>{
   prop(id,'observation');if(condition)evidence.push({id:'fact:'+id,...literal(id),applicability:'observed',refs:[{owner:'group-observation',id:f.id,field}]});return id;
  };
  const rule=(id,premises,conclusion)=>rules.push({id,policyId:GROUP_TRANSFORMATION_VERSION,premises:premises.map(p=>literal(p)),conclusion:literal(conclusion),applicability:'observed',refs:[{owner:'group-source-clause',id,field:'basis'}]});
  const completeFact=fact('complete-members',complete,'participants'),half=fact('cardinal-half',category==='cardinal-half-candidate','cardinalPositions'),noncardinal=fact('noncardinal-pair',category==='noncardinal-pair-candidate','missing'),seasonal=fact('seasonal-pair',category==='seasonal-pair-candidate','missing');
  const month=fact('month-support',f.flags.monthSupports,'monthSupports'),projection=fact('visible-target',contacts.projections.length>0,'targetContacts.projections'),root=fact('substantial-root',contacts.substantialRoots.length>0,'targetContacts.substantialRoots');
  rule('complete-membership',[completeFact],h('complete-group-observed'));
  rule('cardinal-pair-context',[half],h('cardinal-pair-observed'));
  const incomplete=h('incomplete-group-review');
  rule('noncardinal-pair-review',[noncardinal],incomplete);rule('seasonal-pair-review',[seasonal],incomplete);
  rule('complete-supported-context',[completeFact,month,projection,root],h('complete-group-context'));
  rule('partial-supported-context',[half,month,projection,root],h('cardinal-pair-context'));
  const disruption=h('disturbance-review');
  rule('clash-contact',[fact('clash',disturbances.some(d=>d.type==='branch.clash'),'disturbances')],disruption);
  rule('other-disruption-contact',[fact('other-disruption',disturbances.some(d=>d.type!=='branch.clash'),'disturbances')],disruption);
  rule('shared-occurrence-contact',[fact('overlap',overlaps.length>0,'overlaps')],h('joint-formation-review'));
  rule('target-controller-contact',[fact('controller',contacts.controllers.length>0,'targetContacts.controllers')],h('target-damage-review'));
  rule('original-projection-contact',[fact('original-projected',originalHidden.some(h=>h.exactProjections.length>0),'originalHidden')],h('original-retention-review'));
  const argumentInput={scope:e.completeHour?'complete':'partial',propositions,evidence,rules};
  const proof=evaluateArguments(argumentInput);
  return {id:f.id,groupId:groupId(f),family:kind,category,positions:f.positions,members:f.members,target:f.target,structurallyComplete:complete,observations,evidence,proof,...(includeArgumentInput?{argumentInput}:{}),
   judgments:Object.fromEntries(proof.judgments.filter(j=>j.level==='structural-hypothesis').map(j=>[j.id,j])),combinationAction:null,transformation:null,originalElementRetention:null,effectiveView:null,selectionAuthority:false};
 });
 const canonicalGroups=[...new Set(candidates.map(c=>c.groupId))].map(id=>{
  const rows=candidates.filter(c=>c.groupId===id);
  return {id,family:rows[0].family,members:rows[0].members,target:rows[0].target,structurallyComplete:rows.some(c=>c.structurallyComplete),candidateIds:rows.map(c=>c.id),transformation:null};
 });
 return {version:GROUP_TRANSFORMATION_VERSION,status:e.completeHour?'diagnostic':'partial',completeHour:e.completeHour,canonicalGroups,candidates,
 sourceRegistry:{DT_GROUP:{section:'方局',url:'https://yiology.net/books/%E5%91%BD/%E5%85%AB%E5%AD%97%E5%91%BD%E7%90%86/%E6%BB%B4%E5%A4%A9%E9%AB%93%E9%98%90%E5%BE%AE/11'}},
 sourceClauses:JSON.parse(JSON.stringify(clauses)),selectionAuthority:false,effectiveView:null};
}
