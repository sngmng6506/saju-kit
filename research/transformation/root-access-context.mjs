import {transformationObservation} from './request-observation.mjs';
import {observeRootContext} from '../../src/features/pattern/outcome-root-context.js';
import {observeGroundedSupply} from '../../src/features/pattern/outcome-grounded-supply.js';
import {reviewReplenishment} from '../../src/features/pattern/outcome-replenishment-review.js';
import {observeCompetition} from './competition.mjs';

export function reviewRootAccessContext({saju,request}={}){
 const observation=transformationObservation(saju,request);
 const stemForce=observation.stemForce();
 const prior={completeHour:stemForce.completeHour,stemForce,relativeForce:observation.relativeForce()};
 const root=observeRootContext(prior,observation.formation());
 const supply=observeGroundedSupply(prior,root);
 const network=reviewReplenishment(prior,root,supply);
 const expected=prior.completeHour?'diagnostic':'partial';
 const empty=reason=>({version:'root-access-context-v1',status:'invalid-evidence',reason,reviews:[],decisionAuthority:false});
 if(network.status!==expected)return empty(network.reason??'network');
 const competition=observeCompetition(['year','month','day','hour'].map(k=>saju.pillars[k]?.stem??null));
 const actors=new Map(stemForce.occurrences.map(a=>[a.id,a]));
 const paths=network.network.pathAnalysis;
 const reviews=[];
 for(const c of competition.candidates){
  const participants=[];
  for(const position of c.participants){
   const actor=actors.get('visible:'+position);
   if(!actor||!network.targets.includes(actor.graphNodeId))return empty('participant-binding');
   const row=paths.targets.find(x=>x.targetId===actor.graphNodeId);
   if(paths.status==='diagnostic'&&!row)return empty('path-coverage');
   const alternatives=row?.alternatives??[];
   participants.push({occurrenceId:actor.id,nodeId:actor.graphNodeId,
    pathStatus:paths.status,alternatives,distinctRootIds:row?.distinctRootIds??[],
    structurallyReachable:row?.structurallyReachable??null,
    effectiveRootAccess:null,effectiveRetention:null});
  }
  const sharedRootIds=participants[0].distinctRootIds.filter(id=>participants[1].distinctRootIds.includes(id));
  reviews.push({candidateId:c.id,participants,sharedRootIds,allocation:null,decisionAuthority:false});
 }
 return {version:'root-access-context-v1',status:expected,network,reviews,limitations:['hypothetical-paths-only','no-effective-root-access','no-capacity-allocation'],decisionAuthority:false};
}
