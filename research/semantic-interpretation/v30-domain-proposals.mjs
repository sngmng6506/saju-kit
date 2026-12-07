// Research-only proposed editorial domain links, separate from frozen runtime.
// These do not infer efficacy, direction, or real-world outcomes.
const proposals={
  "resource-secondary-officer-damage": {
    "mechanism": "secondary-officer-damage-in-resource",
    "domains": [
      "career",
      "learning"
    ]
  },
  "resource-output-regulation": {
    "mechanism": "resource-output-regulation",
    "domains": [
      "career",
      "learning",
      "disposition"
    ]
  },
  "wealth-secondary-officer-damage": {
    "mechanism": "secondary-officer-damage-in-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "resource-wealth-regulation": {
    "mechanism": "excess-resource-moderation",
    "domains": [
      "wealth",
      "learning",
      "career"
    ]
  },
  "wealth-secondary-officer-resource-rescue": {
    "mechanism": "secondary-officer-protection-in-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "resource-secondary-officer-resource-rescue": {
    "mechanism": "secondary-officer-protection-in-resource",
    "domains": [
      "career",
      "learning"
    ]
  },
  "blade-controller": {
    "mechanism": "officer-killing-controls-blade",
    "domains": [
      "career",
      "social"
    ]
  }
};
export function proposedDomainLink(ruleId){
 return Object.hasOwn(proposals,ruleId)?structuredClone(proposals[ruleId]):null;
}
export const proposedRuleIds=Object.freeze(Object.keys(proposals));
