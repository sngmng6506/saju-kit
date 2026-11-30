import {reviewTransformationRescues} from './rescue-context.mjs';
import {evaluateObservedTransformation} from './competition-argument.mjs';

// Structural composition only: observed paths never become efficacy evidence.
export function composeResidualArguments({base,stems}){
 const threatsByCandidate=new Map(base.base.reviews.map(r=>[r.candidateId,r]));
 const source=base.base.base.base.base;
 const propositions=[], evidence=[],coverage=[], allRescues=[], residuals=[];
 const node=(id,candidateId,kind,dependencies,support=[])=>({id,candidateId,kind,dependencies,support,opposition:[]});
 const seen=new Set();
 for(const r of base.reviews){
  if(seen.has(r.candidateId))throw Error('duplicate rescue candidate');
  seen.add(r.candidateId);
  const t=threatsByCandidate.get(r.candidateId);
  const context=source.context.candidates.find(c=>c.candidateId===r.candidateId);
  if(!t||!context)throw Error('missing candidate');
  const c=r.candidateId, cid=c+'/candidate',fid=c+'/formation';
  evidence.push({id:cid,candidateId:c,source:'core-formation-observation',observation:context.formationRef});
  propositions.push(node(cid,c,'candidate',[],[cid]),node(fid,c,'formation',[cid]));
  const ids=new Set(t.threats.map(x=>x.id));
  if(ids.size!==t.threats.length)throw Error('duplicate threat');
  for(const rescue of r.rescues){
   if(rescue.candidateId!==c||!ids.has(rescue.threatId))throw Error('invalid rescue binding');
   allRescues.push(rescue);
  }
  const residualIds=[];
  for(const threat of t.threats){
   if(threat.candidateId!==c)throw Error('invalid threat binding');
   const tid=JSON.stringify(['threat',threat.id]),rid=JSON.stringify(['residual',threat.id]);
   const rescues=r.rescues.filter(x=>x.threatId===threat.id);
   const rescueIds=rescues.map(x=>JSON.stringify(['rescue',x.id]));
   propositions.push(node(tid,c,'threat',[cid]));
   rescues.forEach((x,i)=>propositions.push(node(rescueIds[i],c,'rescue',[tid])));
   propositions.push(node(rid,c,'residual',[tid,...rescueIds]));
   residualIds.push(rid);
   residuals.push({candidateId:c,threatId:threat.id,scope:threat.scope,propositionId:rid,
    rescueIds:rescues.map(x=>x.id),residualStatus:'unresolved',
    reasons:['injury-efficacy-unresolved',...(rescues.length?['rescue-efficacy-unresolved']:['no-rescue-route-enumerated'])]});
  }
  coverage.push({candidateId:c,threatIds:t.threats.map(x=>JSON.stringify(['threat',x.id])),complete:false,basis:'partial-natal-mechanism-enumeration'});
  propositions.push(node(c+'/maintenance',c,'maintenance',[fid,...residualIds]));
 }
 if(seen.size!==threatsByCandidate.size)throw Error('candidate coverage mismatch');
 const resources=new Map();
 for(const r of allRescues)for(const slot of new Set(r.resources)){
  if(!resources.has(slot))resources.set(slot,[]);
  resources.get(slot).push(r);
 }
 const sharedResources=[...resources].filter(([,rs])=>rs.length>1).map(([slot,rs])=>({
  slot,rescueIds:rs.map(r=>r.id),threatIds:[...new Set(rs.map(r=>r.threatId))],
  candidateIds:[...new Set(rs.map(r=>r.candidateId))],allocation:null
 }));
 const graph=evaluateObservedTransformation({stems,policy:'transformation-residual-v1',propositions,evidence,coverage});
 return {version:'transformation-residual-v1',residuals,sharedResources,graph,coverageComplete:false,decisionAuthority:false};
}
export function reviewTransformationResiduals({saju}={}){
 const base=reviewTransformationRescues({saju});
 const stems=['year','month','day','hour'].map(k=>saju.pillars[k]?.stem??null);
 return {...composeResidualArguments({base,stems}),base};
}
