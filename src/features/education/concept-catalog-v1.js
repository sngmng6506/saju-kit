// Editorial concept vocabulary, independent of any service, locale UI or LLM.
// Prerequisites describe a learning sequence, not causal or inference rules.
export const CONCEPT_CATALOG_VERSION='concept-catalog-v1-preview';
const rows=[
 ['pillars','사주팔자','출생 연·월·일·시를 간지 네 쌍으로 표현하는 전통적 체계',[],['day-master','month-command']],
 ['stem-branch','천간과 지지','십천간과 십이지지를 조합하는 간지의 두 구성 요소',[],['pillars','hidden-stems']],
 ['yin-yang','음양','천간 등의 성질을 음과 양으로 구분하는 전통적 분류',[],['five-elements','ten-gods']],
 ['five-elements','오행','목·화·토·금·수의 분류와 상생·상극 관계',['yin-yang'],['generation-control','ten-gods']],
 ['generation-control','생극','오행 간 생조와 극제의 방향 관계',['five-elements'],['mechanism','rooting']],
 ['day-master','일간','일주의 천간으로 다른 구성 요소의 관계를 정하는 기준',['pillars','stem-branch'],['ten-gods','strength']],
 ['hidden-stems','지장간','지지에 배속되는 천간의 구성',['stem-branch'],['rooting','projection','month-command']],
 ['month-command','월령','월지와 계절 환경을 해석의 기준으로 삼는 개념',['pillars','hidden-stems'],['pattern','strength']],
 ['ten-gods','십성','일간과 다른 천간의 오행 및 음양 관계에 따른 열 가지 분류',['day-master','yin-yang','generation-control'],['pattern','mechanism']],
 ['rooting','통근','천간과 지지 내부의 동류 오행 연결을 검토하는 개념',['hidden-stems','five-elements'],['strength']],
 ['projection','투간','지장간의 천간이 명식의 천간에 나타나는 관계',['hidden-stems','stem-branch'],['pattern']],
 ['combination','합','천간이나 지지의 특정 조합 관계; 합의 관찰은 합화 확정과 다름',['stem-branch'],['transformation','clash']],
 ['clash','충','지지 등에서 검토하는 전통적 충돌 관계',['stem-branch'],['combination','mechanism']],
 ['transformation','합화','합을 통해 다른 오행의 기능으로 변화한다는 조건부 해석',['combination','five-elements'],['special-pattern']],
 ['strength','신강·신약','일간의 생조·통근·계절과 발산·극제 등을 종합한 상대적 상태',['day-master','month-command','rooting','generation-control'],['balance-useful']],
 ['pattern','격국','월령과 투간 등에서 명식의 중심 구조를 해석하는 전통적 분류',['month-command','ten-gods','projection'],['formation-rescue','special-pattern','useful-god']],
 ['mechanism','복합 작용','둘 이상의 구성 요소가 생극이나 합을 통해 만드는 구조적 경로',['ten-gods','generation-control'],['formation-rescue']],
 ['formation-rescue','성패구응','격국의 성립·방해 및 방해 작용에 대한 구응 조건의 검토',['pattern','mechanism'],['assistant-god','useful-god']],
 ['special-pattern','특수격','일반격과 다른 지배적 흐름이나 합화 조건을 검토하는 격국 계열',['pattern','strength','transformation'],['useful-god']],
 ['balance-useful','억부용신','일간의 생조와 발산·극제 관계를 고려하는 용신 해석 방법',['strength'],['useful-god']],
 ['climate-useful','조후용신','계절에 따른 한난조습을 고려하는 용신 해석 방법',['month-command','five-elements'],['useful-god']],
 ['useful-god','용신','해석 방법과 목적에 따라 필요한 역할을 검토하는 개념; 학파별 정의에 차이가 있음',['pattern','balance-useful','climate-useful'],['assistant-god','favorable-adverse']],
 ['assistant-god','상신','격국의 성립·유지·구응에 기여하는 보조 역할',['formation-rescue'],['useful-god']],
 ['favorable-adverse','희신·기신','현재 해석 목적을 지원하거나 방해하는 조건부 역할',['useful-god','mechanism'],['transit']],
 ['transit','대운·세운·월운·일운','시간에 따라 추가되는 간지와 원국의 관계를 검토하는 전통적 해석',['pillars','mechanism','favorable-adverse'],[]]
];
const catalog=new Map(rows.map(([id,label,definition,prerequisites,relatedConcepts])=>[id,{id,label,definition,prerequisites,relatedConcepts,scope:'traditional-concept',empiricallyValidated:false}]));
export function getConcept(id){return catalog.has(id)?structuredClone(catalog.get(id)):null;}
export function listConcepts(){return [...catalog.values()].map(x=>structuredClone(x));}
