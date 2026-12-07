// Editorial navigation index, not an occurrence or eligibility inference.
// Group membership is a search expansion, not a claim of individual efficacy.
import {describeTenGod} from '../interpretation/ten-god-knowledge-v1.js';
import {listMechanismRules} from '../interpretation/mechanism-knowledge-v1.js';
export const TEN_GOD_NAVIGATION_VERSION='ten-god-navigation-v1-preview';
const groups={
 "B": [
  "비견",
  "겁재"
 ],
 "J": [
  "겁재"
 ],
 "E": [
  "식신",
  "상관"
 ],
 "F": [
  "식신"
 ],
 "H": [
  "상관"
 ],
 "W": [
  "정재",
  "편재"
 ],
 "C": [
  "정관",
  "편관"
 ],
 "O": [
  "정관"
 ],
 "K": [
  "편관"
 ],
 "I": [
  "정인",
  "편인"
 ],
 "P": [
  "편인"
 ]
};
const links={
 "officer-wealth": "W O",
 "wealth-officer": "W O",
 "officer-resource": "O I",
 "resource-officer": "O I",
 "resource-killing": "K I",
 "officer-hurting": "H O",
 "officer-killing-mix": "O K",
 "officer-resource-rescue": "I H O",
 "officer-combine-killing": "K O",
 "wealth-food": "F W",
 "food-wealth": "F W",
 "wealth-peer": "B W",
 "wealth-killing": "W K",
 "killing-wealth": "W K",
 "wealth-food-mediation": "B E W",
 "wealth-officer-rescue": "O B W",
 "wealth-food-controls-killing": "F K W",
 "wealth-combine-killing": "K W",
 "resource-wealth": "W I",
 "resource-peer-rescue": "J W I",
 "resource-combine-wealth": "W I",
 "food-owl": "P F",
 "food-wealth-rescue": "W P F",
 "killing-food": "F K",
 "killing-resource-blocks-food": "I E K",
 "killing-wealth-removes-resource": "W I E K",
 "hurting-wealth": "H W",
 "hurting-resource": "H I",
 "hurting-officer-conflict": "H O",
 "hurting-winter-metal-water-officer-exception": "H O W I",
 "hurting-wealth-killing": "H W K",
 "hurting-combine-killing": "K W",
 "blade-controller": "C",
 "blade-controller-damage": "E C",
 "blade-resource-rescue": "I E C",
 "peer-officer": "O B",
 "peer-wealth-output": "E W",
 "peer-officer-hurting": "H O",
 "peer-wealth-killing": "W K",
 "peer-combine-hurting": "H O",
 "peer-combine-killing": "K W",
 "resource-secondary-officer-damage": "E O I",
 "wealth-secondary-officer-damage": "E O W",
 "resource-secondary-officer-resource-rescue": "I E O",
 "wealth-secondary-officer-resource-rescue": "I E O W",
 "resource-output-regulation": "I E",
 "resource-wealth-regulation": "W I",
 "killing-food-regulation": "F K",
 "blade-food-regulation": "F K",
 "blade-hidden-controller-damage": "E C"
};
export function getTenGodMechanismNavigation(tenGod){
 const knowledge=describeTenGod(tenGod);
 if(!knowledge)return null;
 const mechanisms=listMechanismRules().flatMap(rule=>{
  const matchedScopes=(links[rule.ruleId]??'').split(' ').filter(key=>groups[key]?.includes(tenGod));
  return matchedScopes.length?[{...rule,conceptId:'mechanism:'+rule.ruleId,matchedScopes:matchedScopes.map(key=>({tenGods:[...groups[key]],scope:groups[key].length===1?'specific-ten-god':'ten-god-group'})),actualEffect:null}]:[];
 });
 return {version:TEN_GOD_NAVIGATION_VERSION,knowledge,mechanisms,scope:'editorial-navigation',empiricallyValidated:false,limitations:['related-not-observed','group-link-not-specific-eligibility','not-exhaustive-participant-list','no-new-selection','source-text-not-independently-reverified']};
}
