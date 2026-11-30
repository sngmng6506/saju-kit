import {evaluateRootAccessPolicy} from './root-access-policy.mjs';
const LIMIT=4096;
const intersection=(a,b)=>[...new Set(a.filter(x=>b.includes(x)))].sort();
export function reviewJointRootAccess({context,sourceId,premises=[]}={}){
 const policy=evaluateRootAccessPolicy({context,sourceId,premises});
 const base={version:'root-access-joint-v1',decisionAuthority:false,policy};
 if(policy.status==='invalid-evidence')return {...base,status:policy.status,reviews:[]};
 const reviews=policy.reviews.map(c=>{
  const [a,b]=c.participants;
  const envelope={candidateId:c.candidateId,allocation:null,effectiveJointRetention:null};
  if(c.participants.length!==2||!a||!b)return {...envelope,status:'invalid-evidence',pairs:[],jointStatus:'unresolved'};
  if(!a.coverageComplete||!b.coverageComplete)return {...envelope,status:'partial',pairs:[],jointStatus:'unresolved'};
  if(a.alternatives.length*b.alternatives.length>LIMIT)return {...envelope,status:'unavailable',reason:'pair-budget',pairs:[],jointStatus:'unresolved'};
  const pairs=[];
  for(const [i,x] of a.alternatives.entries())for(const [j,y] of b.alternatives.entries()){
   const conditions=new Map([...x.conditions,...y.conditions].map(p=>[p.id,p]));
   const states=[...conditions.values()].map(p=>p.state);
   const status=states.includes('opposed')?'opposed':states.includes('conflicting')?'conflicting':states.every(s=>s==='supported')?'supported':'unresolved';
   pairs.push({leftAlternative:i,rightAlternative:j,status,conditions:[...conditions.values()],
    sharedRootIds:x.rootId===y.rootId?[x.rootId]:[],sharedLinkIds:intersection(x.linkIds,y.linkIds),
    sharedPremiseIds:intersection(x.conditions.map(p=>p.id),y.conditions.map(p=>p.id)),capacityConflict:null});
  }
  const jointStatus=pairs.some(p=>p.status==='supported')?'supported':pairs.some(p=>p.status==='conflicting')?'conflicting':pairs.length&&pairs.every(p=>p.status==='opposed')?'opposed':'unresolved';
  return {...envelope,status:'diagnostic',pairs,jointStatus,scope:'joint-logical-premises-not-joint-capacity'};
 });
 return {...base,status:reviews.some(r=>r.status==='invalid-evidence')?'invalid-evidence':policy.status,reviews};
}
