// V30+ supplemental descriptions, intentionally outside frozen V28 catalog.
const descriptions={
  "officer-wealth-resource-support-loss": [
    "재인합에 따른 정관 지원 손실 검토",
    "재성과 인성의 합으로 정관의 생조 및 보호 경로가 제한될 가능성; 정관 자체의 직접 손상이나 합의 효력은 미확정"
  ],
  "officer-branch-output-damage": [
    "지지 식상 집합의 정관 손상 검토",
    "일간이 생하는 지지 집합 오행이 정관을 극하는 경로; 합화 및 집합 작용력은 미확정이며 식신·상관의 음양 구분은 부여하지 않음"
  ],
  "officer-branch-resource-rescue": [
    "인성의 지지 식상 집합 조절 검토",
    "인성이 정관을 극하는 지지 집합 오행을 제어하는 구응 후보; 집합 작용 및 실제 정관 보존은 미확정"
  ],
  "blade-hidden-controller-combine-output": [
    "양인격 지장간 관살의 합에 의한 보호 검토",
    "인성이 관살을 극하는 식상과 합하여 지장간 관살의 제어 기능을 보존하는 후보; 합의 효력과 지장간 접근은 미확정"
  ],
  "blade-hidden-controller-resource-control": [
    "양인격 지장간 관살의 인성 보호 검토",
    "인성이 관살을 극하는 식상을 제어하여 지장간 관살을 보호하는 후보; 인성 작용력과 지장간 접근은 미확정"
  ],
  "officer-combine-hurting": [
    "합상호관 검토",
    "인성이 상관과 합하여 정관 보호를 검토하는 후보; 합의 효력 및 경쟁 합은 미확정"
  ],
  "killing-combine-resource": [
    "합인제살 기능 보존 검토",
    "재성이 식상 제어를 방해하는 인성과 합하는 후보; 식상의 제살 기능 보존 및 합의 효력은 미확정"
  ],
  "peer-group-output-wealth": [
    "지지 집합 식상생재 검토",
    "일간이 생하는 월지 포함 지지 집합 오행이 재성을 생하는 경로; 합화와 실제 생재는 미확정"
  ],
  "peer-group-output-projection": [
    "지지 집합 식상 투출 맥락 검토",
    "월지 포함 지지 집합과 동일 오행의 투출을 관찰하는 후보; 투출의 실제 기능 및 합화는 미확정"
  ],
  "peer-officer-killing-mix": [
    "건록·월겁 관살혼잡 검토",
    "정관과 칠살이 일간을 제어하는 경로의 공존; 실제 혼잡과 상대 작용력은 미확정"
  ],
  "peer-combine-killing-preserve-officer": [
    "합살유관 검토",
    "겁재가 칠살과 합하여 정관의 제어 역할을 보존하는 후보; 경쟁 합과 잔여 칠살 검토 필요"
  ],
  "peer-food-controls-killing-preserve-officer": [
    "식신제살 유관 검토",
    "식신이 칠살을 제어하여 정관을 보존하는 후보; 정관에 대한 부수적 극제 및 잔여 칠살 검토 필요"
  ]
};
const links={
  "officer-wealth-resource-support-loss": {
    "mechanism": "wealth-resource-combination-support-loss",
    "domains": [
      "wealth",
      "career",
      "learning"
    ]
  },
  "officer-branch-output-damage": {
    "mechanism": "branch-output-controls-officer",
    "domains": [
      "career",
      "social"
    ]
  },
  "officer-branch-resource-rescue": {
    "mechanism": "resource-regulates-branch-output",
    "domains": [
      "career",
      "learning"
    ]
  },
  "blade-hidden-controller-combine-output": {
    "mechanism": "combination-protects-hidden-blade-controller",
    "domains": [
      "career",
      "social"
    ]
  },
  "blade-hidden-controller-resource-control": {
    "mechanism": "resource-protects-hidden-blade-controller",
    "domains": [
      "career",
      "learning"
    ]
  },
  "officer-combine-hurting": {
    "mechanism": "combination-protects-officer",
    "domains": [
      "career",
      "social"
    ]
  },
  "killing-combine-resource": {
    "mechanism": "combination-preserves-output-control",
    "domains": [
      "wealth",
      "career",
      "learning"
    ]
  },
  "peer-group-output-wealth": {
    "mechanism": "group-output-generates-wealth",
    "domains": [
      "wealth",
      "career"
    ]
  },
  "peer-group-output-projection": {
    "mechanism": "group-output-projection",
    "domains": [
      "career",
      "disposition"
    ]
  },
  "peer-officer-killing-mix": {
    "mechanism": "officer-killing-role-conflict",
    "domains": [
      "career",
      "social"
    ]
  },
  "peer-combine-killing-preserve-officer": {
    "mechanism": "combination-preserves-officer",
    "domains": [
      "career",
      "social"
    ]
  },
  "peer-food-controls-killing-preserve-officer": {
    "mechanism": "food-controls-killing-preserves-officer",
    "domains": [
      "career",
      "social"
    ]
  }
};
export function describeDomainExtension(ruleId){if(!Object.hasOwn(descriptions,ruleId))return null;const [label,meaning]=descriptions[ruleId];return {label,meaning,scope:'traditional-structural-description'};}
export function domainExtensionLink(ruleId){return Object.hasOwn(links,ruleId)?structuredClone(links[ruleId]):null;}
