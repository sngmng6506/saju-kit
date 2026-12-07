// Editorial navigation only; an objective description is not a chart finding.
import {listFunctionalObjectiveDescriptions,describeMechanismRule} from '../interpretation/mechanism-knowledge-v1.js';
const related={
 'killing-resource-functional-transition':{tenGodScopes:[['식신'],['편관'],['정인','편인']],motifs:[{family:'food',motifId:'food-to-killing-resource'}],ruleIds:['killing-food','resource-killing','killing-resource-blocks-food']},
 'positioned-food-wealth-killing':{tenGodScopes:[['식신'],['정재','편재'],['편관']],motifs:[{family:'food',motifId:'food-wealth-killing'}],ruleIds:['food-wealth','wealth-killing','killing-food','wealth-food-controls-killing']},
 'excess-resource-moderation':{tenGodScopes:[['정재','편재'],['정인','편인']],motifs:[{family:'resource',motifId:'heavy-resource-wealth'}],ruleIds:['resource-wealth']}
};
export const FUNCTIONAL_OBJECTIVE_NAVIGATION_VERSION='functional-objective-navigation-v1-preview';
export function listFunctionalObjectiveNavigation(){
 return listFunctionalObjectiveDescriptions().map(description=>{
  const link=related[description.objectiveId];
  return {version:FUNCTIONAL_OBJECTIVE_NAVIGATION_VERSION,description,
   tenGodScopes:structuredClone(link?.tenGodScopes??[]),
   relatedMotifs:structuredClone(link?.motifs??[]),
   mechanisms:(link?.ruleIds??[]).map(ruleId=>({ruleId,conceptId:'mechanism:'+ruleId,knowledge:describeMechanismRule(ruleId)})),
   scope:'editorial-navigation',effective:null,selectionAuthority:false,empiricallyValidated:false,
   limitations:['related-not-observed','not-exhaustive-participant-list','motif-link-not-rule-equivalence','no-new-priority-or-efficacy','source-text-not-independently-reverified']};
 });
}
export function getFunctionalObjectiveNavigation(objectiveId){
 return listFunctionalObjectiveNavigation().find(o=>o.description.objectiveId===objectiveId)??null;
}
