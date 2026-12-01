import {generationPremiseIds,reviewGenerationJointScenario} from './generation-joint-scenario.mjs';
import {reviewGenerationResourceContext} from './generation-resource-context.mjs';
import {partitionGenerationPremises,composeGenerationScenario} from './generation-scenario-composition.mjs';

function generationInventory({recipientContext,replenishment}={}){
 const ids=generationPremiseIds(recipientContext?.actions),variables=replenishment?.network?.variables;
 if(!ids||!Array.isArray(variables))return null;
 const generationIds=[...ids.elementIds,...ids.edgeIds],resourceIds=Array.from(variables,v=>v?.id),all=[...generationIds,...resourceIds];
 if(all.some(id=>typeof id!=='string'||!id.trim())||new Set(all).size!==all.length)return null;
 return {generationIds,resourceIds};
}
export function integratedGenerationPremiseIds(input){
 const ids=generationInventory(input);
 return ids?[...ids.generationIds,...ids.resourceIds]:null;
}

// Run both existing owners from the same input and the same assumption inventory.
// No independent scenario reports may be supplied by the caller.
export function reviewIntegratedGenerationScenario({recipientContext,replenishment,sourceId,premises=[]}={}){
 const bad=reason=>({version:'generation-integrated-scenario-v1',status:'invalid-evidence',reason,actions:[],decisionAuthority:false,actualSupply:null,actualReception:null,actualBenefit:null,allocation:null});
 const ids=generationInventory({recipientContext,replenishment});
 if(!ids)return bad('premise-inventory');
 const partition=partitionGenerationPremises({sourceId,premises,...ids});
 if(partition.status!=='bound')return bad(partition.reason);
 const generation=reviewGenerationJointScenario({recipientContext,sourceId,premises:partition.generationPremises});
 if(!['diagnostic','partial'].includes(generation.status))return bad(generation.reason??'generation-owner');
 const result=reviewGenerationResourceContext({recipientContext,replenishment,sourceId,premises:partition.resourcePremises});
 if(!['diagnostic','partial'].includes(result.status))return bad(result.reason??'resource-owner');
 const {sharing,...resource}=result;
 const composition=composeGenerationScenario({completeHour:recipientContext.completeHour,edgeIds:recipientContext.actions.map(a=>a.edgeId),partition,generation,resource});
 if(composition.status==='invalid-evidence')return composition;
 return {...composition,generation,resource,sharing};
}
