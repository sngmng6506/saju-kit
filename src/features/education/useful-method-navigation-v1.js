// Five-method review vocabulary and native useful-role labels are distinct.
// No method ranking, candidate selection or birth-specific inference.
import {listUsefulRoleMethodDescriptions,listUsefulRoleReasonDescriptions} from '../interpretation/useful-role-knowledge-v1.js';
export const USEFUL_METHOD_NAVIGATION_VERSION='useful-method-navigation-v1-preview';
const reviewMethods=[
 {id:'balance',label:'억부',nativeMeaning:'conditional-balance-direction',meaning:'일반격의 강약 가정에 따라 생조와 발산 방향을 검토',evidenceFields:['balanceBranches']},
 {id:'climate',label:'조후',nativeMeaning:'seasonal-source-requirements',meaning:'계절과 문헌 조건에 따른 조후 후보를 검토',evidenceFields:['climateRequirements']},
 {id:'pattern',label:'격국',nativeMeaning:'month-pattern-anchor-and-assistant-hypotheses',meaning:'월령의 격국 근거와 구조적 보조 역할을 구분',evidenceFields:['patternAnchors','patternAssistants']},
 {id:'mediation',label:'통관',nativeMeaning:'potential-mediator',meaning:'대립하는 오행을 연결하는 매개 경로를 검토',evidenceFields:['mediationPaths']},
 {id:'remedy',label:'병약',nativeMeaning:'potential-obstruction-remedy',meaning:'방해 요소와 이를 조절하는 후보를 검토',evidenceFields:['remedyPaths']}
];
export function getUsefulMethodNavigation(){
 return {version:USEFUL_METHOD_NAVIGATION_VERSION,reviewMethods:structuredClone(reviewMethods),
  usefulRoleMethods:listUsefulRoleMethodDescriptions(),usefulRoleReasons:listUsefulRoleReasonDescriptions(),
  scope:'editorial-navigation',methodOrder:null,selectionAuthority:false,empiricallyValidated:false,
  limitations:['review-methods-not-identical-to-useful-role-labels','pattern-anchor-not-favorable-element','candidate-membership-not-method-vote','no-new-method-precedence','no-new-selection']};
}
