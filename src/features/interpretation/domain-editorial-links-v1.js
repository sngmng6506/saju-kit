// Opt-in editorial domain links, separate from frozen judgment.
// These do not infer efficacy, direction, or real-world outcomes.
const proposals={
 "officer-wealth-resource-support-loss":{"mechanism":"wealth-resource-combination-support-loss","domains":["wealth","career","learning"]},
 "officer-branch-output-damage":{"mechanism":"branch-output-controls-officer","domains":["career","social"]},
 "officer-branch-resource-rescue":{"mechanism":"resource-regulates-branch-output","domains":["career","learning"]},
 "blade-hidden-controller-combine-output":{"mechanism":"combination-protects-hidden-blade-controller","domains":["career","social"]},
 "blade-hidden-controller-resource-control":{"mechanism":"resource-protects-hidden-blade-controller","domains":["career","learning"]},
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
  },
  "officer-killing-mix": {
    "mechanism": "officer-killing-role-conflict",
    "domains": [
      "career",
      "social"
    ]
  },
  "officer-combine-killing": {
    "mechanism": "combination-protects-officer",
    "domains": [
      "career",
      "social"
    ]
  },
  "wealth-officer-rescue": {
    "mechanism": "officer-protects-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "wealth-food-controls-killing": {
    "mechanism": "food-controls-killing-protects-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "wealth-combine-killing": {
    "mechanism": "combination-protects-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "resource-peer-rescue": {
    "mechanism": "peer-protects-resource",
    "domains": [
      "learning",
      "relationships"
    ]
  },
  "resource-combine-wealth": {
    "mechanism": "combination-protects-resource",
    "domains": [
      "wealth",
      "learning"
    ]
  },
  "hurting-winter-metal-water-officer-exception": {
    "mechanism": "winter-output-officer-exception",
    "domains": [
      "career",
      "social"
    ]
  },
  "hurting-wealth-killing": {
    "mechanism": "output-wealth-killing-chain",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "hurting-combine-killing": {
    "mechanism": "combination-protects-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "blade-controller-damage": {
    "mechanism": "output-damages-blade-controller",
    "domains": [
      "career",
      "social"
    ]
  },
  "blade-resource-rescue": {
    "mechanism": "resource-protects-blade-controller",
    "domains": [
      "career",
      "learning"
    ]
  },
  "peer-officer": {
    "mechanism": "officer-controls-peer",
    "domains": [
      "career",
      "social"
    ]
  },
  "peer-officer-hurting": {
    "mechanism": "output-damages-peer-controller",
    "domains": [
      "career",
      "social"
    ]
  },
  "peer-wealth-killing": {
    "mechanism": "wealth-killing-pressure-on-day",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "peer-combine-hurting": {
    "mechanism": "combination-protects-officer",
    "domains": [
      "career",
      "social"
    ]
  },
  "peer-combine-killing": {
    "mechanism": "combination-protects-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "killing-food-regulation": {
    "mechanism": "food-regulates-killing",
    "domains": [
      "career",
      "social"
    ]
  },
  "blade-food-regulation": {
    "mechanism": "food-regulates-blade-controller",
    "domains": [
      "career",
      "social"
    ]
  },
  "blade-hidden-controller-damage": {
    "mechanism": "output-damages-hidden-blade-controller",
    "domains": [
      "career",
      "social"
    ]
  }
};
export function editorialDomainLink(ruleId){
 return Object.hasOwn(proposals,ruleId)?structuredClone(proposals[ruleId]):null;
}
export const editorialRuleIds=Object.freeze(Object.keys(proposals));
