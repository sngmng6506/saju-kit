import {PATTERN_SOURCES} from '../pattern/candidate-source.js';
import {projectPatternSubtype} from './pattern-subtype-v1.js';

// General doctrinal descriptions, never evidence that a route exists in a chart.
// These are editorial explanations of the existing candidate motifs.
const profiles={
 officer:['정관격','질서와 책임을 담당하는 정관의 유지 및 보호','재성의 생관, 인성의 보호','상관의 극관, 관살 혼잡, 월령 손상'],
 killing:['편관격·칠살격','칠살의 압력을 제어하거나 인성으로 연결하는 구조','식신제살, 살인상생의 조건 검토','재성의 무제어 생살, 인성에 의한 제살 방해'],
 wealth:['재격','재성의 생성과 활용 및 일간의 감당 능력','식상생재, 재생관, 재인 배치','비겁의 쟁재, 과중한 재성, 재생살'],
 resource:['인격','인성의 생조와 보호 및 적절한 발산','관인상생, 식상 활용, 과중한 인성의 조절','필요한 인성의 손상, 과도한 생조'],
 food:['식신격','식신의 생산·표현 기능을 유지하거나 다른 작용으로 연결','식신생재, 식신제살, 조건부 살인 전환','편인의 극식, 재생살, 일간의 감당 능력 부족'],
 'hurting-officer':['상관격','상관의 발산을 재성이나 인성 및 제살 기능과 연결','상관생재, 상관패인, 조건부 제살','상관견관, 재생살, 배치와 계절의 예외'],
 blade:['양인격','강한 일간 동류 세력과 관살의 제어 관계','관살제인, 제어 역할의 보호','제어 역할 부재 또는 손상'],
 peer:['건록·월겁 계열','월령의 동류 세력과 재관식상 활용','식상생재, 관성의 비겁 조절, 제살','쟁재, 제어 및 발산 경로 부족'],
 'follow-wealth':['종재격 후보','재성 중심 흐름을 따르는 특수 구조','재성 유지, 식상 생재','독립적인 일간 생조와 재성 손상'],
 'follow-officer-killing':['종관살격 후보','관살 중심 흐름을 따르는 특수 구조','관살 유지, 재성 생관살','식상 제어 및 독립적 생조'],
 'follow-output':['종아격 후보','식상 중심의 발산을 따르는 특수 구조','식상 유지, 재성으로 연결','인성의 식상 극제'],
 'follow-prosperity':['종왕격 후보','비겁 중심의 강한 동류 흐름 유지','비겁과 인성의 유지','관살의 제어'],
 'follow-strong':['종강격 후보','인성·비겁 중심 생조 흐름 유지','인성과 비겁의 유지','재성과 관살의 반대 작용'],
 huaqi:['화기격 검토 후보','일간의 천간합과 화신 중심 구조에 대한 검토','실제 합화 및 명식 전체의 화신 일관성 확인','합의 존재만으로 화기격을 확정할 수 없음']
};
const subtypeProfiles={
 '정재격': ['정해진 교환 관계와 자원 관리','정재의 생조 경로와 일간의 감당 조건','비겁의 쟁재 및 재성의 과중 여부'],
 '편재격': ['다양한 교환 관계와 자원 운용','편재로 이어지는 식상 및 관성 경로','재성의 분산·손상 및 재생살 여부'],
 '정인격': ['지식의 수용·보호·생조','관성의 생인과 적절한 식상 발산','필요한 인성의 손상 및 과중 여부'],
 '편인격': ['선택적 수용과 전문적 탐구라는 상징','생조 필요성과 식신의 기능을 함께 검토','편인의 극식과 과중 여부'],
 '건록격': ['월령에 기반한 일간의 독립적 활동','재관식상으로 연결되는 활용 경로','동류 세력에 치우치거나 활용 경로가 부족한지 검토'],
 '월겁격': ['동류 세력과 협력·경쟁·자원 배분','식상으로의 발산과 관성의 조절','비겁의 재성 극제 여부'],
 '양인격': ['강한 동류 세력과 관살의 제어 관계','관살 제어 및 제어 역할의 보호','제어 역할의 부재·손상 여부']
};
export function describeSubtype(label){
 if(typeof label!=='string'||!Object.hasOwn(subtypeProfiles,label))return null;
 const [meaning,maintenance,pressure]=subtypeProfiles[label];
 return {label,meaning,maintenance,pressure,scope:'general-symbolic-context',independentlyValidated:false};
}

export function listPatternFamilies(){return Object.keys(profiles).map(describePatternFamily);}
export function listPatternSubtypes(){return Object.keys(subtypeProfiles).map(describeSubtype);}
export const PATTERN_KNOWLEDGE_VERSION='pattern-knowledge-v1-preview';
export function describePatternFamily(family){
 if(typeof family!=='string'||!Object.hasOwn(profiles,family))return null;
 const [label,structuralMeaning,maintenanceThemes,pressureThemes]=profiles[family];
 return {family,label,structuralMeaning,maintenanceThemes,pressureThemes,scope:'general-doctrinal-context',source:family.startsWith('follow-')||family==='huaqi'?null:family==='blade'?PATTERN_SOURCES.blade:family==='peer'?PATTERN_SOURCES.peer:PATTERN_SOURCES.outcome,independentlyValidated:false};
}
export function projectPatternKnowledge(packet,routes=[]){
 const p=packet.formation;
 const ordinary=packet.pattern;
 const special=p.family;
 const selected=special??ordinary?.family??null;
 const ids=new Set(ordinary?.candidateIds??[]);
 const evidence=special?[]:routes.filter(r=>ids.has(r.candidateId)&&r.family===selected).map(r=>({
  candidateId:r.candidateId,anchors:structuredClone(r.patternAnchors),
  support:structuredClone(r.support),damage:structuredClone(r.damage),rescue:structuredClone(r.rescue),
  regulation:structuredClone(r.regulation),exceptions:structuredClone(r.exceptions)
 }));
 const subtype=projectPatternSubtype(special?null:ordinary,routes);
 return {version:PATTERN_KNOWLEDGE_VERSION,status:selected?'conditional-description':'unresolved',
  primary:selected?describePatternFamily(selected):null,
  subtype:{...subtype,descriptions:subtype.candidates.map(describeSubtype).filter(Boolean)},
  selection:{family:selected,ordinaryApplicability:p.ordinaryApplicability,reading:ordinary?.reading??null,grounds:structuredClone(ordinary?.grounds??[]),candidateIds:[...ids]},
  ordinaryEvidence:evidence,specialEvidence:special?structuredClone(p.candidates.filter(c=>c.family===special)):[],
  alternatives:p.candidates.filter(c=>c.family!==selected).map(c=>({knowledge:describePatternFamily(c.family),evidence:structuredClone(c)})),
  effectiveConfirmed:false,empiricallyValidated:false,limitations:['general-themes-not-observed-chart-routes','family-not-subtype-confirmation','no-new-selection-or-event-prediction']};
}
