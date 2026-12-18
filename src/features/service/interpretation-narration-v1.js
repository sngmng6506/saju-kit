import {listPatternLiterature} from '../auxiliary/pattern-literature-v1.js';

// Presentation policy only. Source labels and frozen catalog IDs remain intact.
export const INTERPRETATION_NARRATION_VERSION='interpretation-narration-v1-preview';
const descriptive={
 'gang-hwi-sang-yeong':'병화와 임수가 함께 드러난 구조',
 'jia-fire':'갑목이 화를 만난 구조',
 'bing-geng':'병화와 경금의 관계',
 'ding-yi':'정화와 을목의 관계',
 'geng-water':'경금이 수를 만난 구조',
 'geng-fire':'경금이 화를 만난 구조',
 'xin-water':'신금 일간이 수를 만난 구조',
 'hwa-geum-ju-in':'화와 금이 함께 있는 구조',
 'hwa-to-hyeop-jap':'화와 토가 함께 있는 구조',
 'jia-yin-bing-gui':'초봄 갑목의 병화·계수 조건',
 'yi-spring-bing-gui':'봄 을목의 병화·계수 조건',
 'bing-yin-ren-geng':'초봄 병화의 임수·경금 조건',
 'ding-winter-jia-geng':'겨울 정화의 갑목·경금 조건',
 'ji-mao-jia-gui':'봄 기토의 갑목·계수 조건',
 'geng-you-ding-jia':'가을 경금의 정화·갑목 조건',
 'xin-wu-ren-ji':'한여름 신금의 임수·기토 조건',
 'ren-shen-wu-ding':'가을 임수의 무토·정화 조건',
 'gui-xu-xin-jia':'늦가을 계수의 신금·갑목 조건',
 'gui-zi-bing-xin':'겨울 계수의 병화·신금 조건',
 'ji-mul-sang-dong':'네 지지가 같은 구조',
 'wealth-protects-food':'재성이 편인을 제어하여 식신을 보호하는 관계',
 'wealth-supplies-insufficient-killing':'재성이 부족한 칠살을 돕는 조건'
};
const broad=new Set(['hwa-geum-ju-in','hwa-to-hyeop-jap']);
const commonFunctional=new Set(['officer-generates-resource','wealth-generates-officer','hurting-controls-officer','peer-controls-wealth','wealth-controls-resource','wealth-generates-killing']);
export function listInterpretationTerminology(){
 return listPatternLiterature().map(r=>{
  const provenance=r.review.nameStatus,description=descriptive[r.id];
  const conventional=commonFunctional.has(r.id);
  const sourceNamed=['attested-name','attested-variant'].includes(provenance);
  if(!description&&!sourceNamed&&!conventional)throw Error('unreviewed interpretation display label: '+r.id);
  return {id:r.id,family:r.family,displayName:description??r.name,legacyName:r.name,hanja:r.hanja,
   nameStatus:provenance,displayKind:description?'descriptive-korean':conventional?'conventional-functional':'source-attested',
   presentationRole:broad.has(r.id)?'broad-context':r.family==='functional'?'functional-context':sourceNamed?'named-context':'descriptive-context',
   showLegacyNameInMainText:!description,mayAttributeLegacyNameToClassicalText:r.display.mayAttributeNameToClassicalText,
   mayClaimFormation:false,mayClaimPersonalOutcome:false,source:{work:r.review.source.work,locator:r.review.source.locator,url:r.review.source.url},sourceLimits:r.review.limits};
 });
}
const unique=xs=>[...new Set(xs)];
const rules=[
 '월령과 일간에서 출발하여 일반격 우선 분류와 실제 성격을 구분한다.',
 '성패구응과 용법을 먼저 논하고, 서로 연결된 표면 십성은 하나의 문단에서 생극의 주체·대상·위치·조건을 함께 설명한다.',
 '상관패인·살인상생 등 명리 용어를 사용하되 글자 조합의 관측을 성격·성향·효력으로 단정하지 않는다.',
 '강약·조후·억부·격국용신을 구분한다. 미확정인 조건은 어떤 조건에서 해석이 달라지는지 설명하고 임의의 확률이나 우열을 만들지 않는다.',
 '지지 본기를 표면 대용으로 읽는 것과 지장간 투간을 구분한다. 지장간 잠재 구조는 후순위의 조건부 설명으로 둔다.',
 '문헌 명칭은 displayName을 사용하고 현대·편집 명칭은 고전 격명처럼 제시하지 않는다. 넓은 관측 조건은 독특한 격이나 길흉으로 강조하지 않는다.',
 '행운은 해당 후보와 정확한 대운·세운·월운·일운의 조건만 다룬다. 원국의 성격 확정이나 사건 예측을 하지 않는다.',
 '두 번째 해설은 첫 번째 명리 통변을 자연스러운 한국어로 풀되 새 판단을 보태지 않는다.'
];
const avoid=[
 '십성을 압박·책임·전문성·독립성 같은 심리·직무 키워드에 일대일 치환하지 않는다.',
 'A × B 표, 구조별 상투적 성격 묘사, 동일한 작용의 반복 설명을 기본 본문으로 사용하지 않는다.',
 '조건부 의견을 모두 나열하는 대신 원국 중심 해석 후 대안과 검토 조건을 연결한다.',
 '조건이 확인되지 않은 구조를 귀격·특수격·길한 성향으로 부르지 않는다.'
];
const blockDefs=[
 ['foundation','일간·월령과 격국의 중심',['foundation','primary-classification','alternative-hypotheses']],
 ['formation','성패구응과 용법',['formation-conditions','strength-and-methods','conditional-tensions']],
 ['surface','드러난 생극 관계의 종합',['surface-structure']],
 ['latent','지장간의 보완과 잠재 조건',['latent-structure']],
 ['named','문헌 및 보조 관측',['supplementary']],
 ['temporal','행운에 따른 조건 변화',['temporal']]
];
function components(n){
 if(!n)return [];
 const ids=n.patterns.map(p=>p.id),adj=new Map(ids.map(id=>[id,new Set()]));
 for(const c of n.connections){const [a,b]=c.patternIds;adj.get(a).add(b);adj.get(b).add(a);}
 const seen=new Set(),out=[];
 for(const id of ids){
  if(seen.has(id))continue;
  const queue=[id],group=[];seen.add(id);
  for(let i=0;i<queue.length;i++){const a=queue[i];group.push(a);for(const b of adj.get(a))if(!seen.has(b)){seen.add(b);queue.push(b);}}
  const groupSet=new Set(group);
  out.push({patternIds:group,patternPointers:n.patterns.flatMap((p,i)=>groupSet.has(p.id)?['/natal/patterns/'+i]:[]),
   connectionPointers:n.connections.flatMap((c,i)=>c.patternIds.every(id=>groupSet.has(id))?['/natal/connections/'+i]:[]),
   cyclePointers:n.cycles.flatMap((c,i)=>c.patternIds.every(id=>groupSet.has(id))?['/natal/cycles/'+i]:[]),actualEffect:null});
 }
 return out;
}
export function projectInterpretationNarration(r){
 const {interpretationBrief:b,interpretationPlan:p,interpretationLayers:l,interpretationInteractions:x}=r.modules;
 const catalog=new Map(listInterpretationTerminology().map(t=>[t.id,t]));
 const features=l.featuredStructures.map(f=>{
  const t=f.kind==='named-observed-structure'?catalog.get(f.id.slice('named:'.length)):f.kind==='surface-ten-god'?catalog.get(f.id.slice('surface:'.length)):null;
  if(f.kind!=='hour-uniqueness'&&!t)throw Error('feature terminology missing');
  return {featureId:f.id,claimId:f.claimId,displayName:t?.displayName??f.name,legacyName:t?.legacyName??f.name,
   presentationRole:f.kind==='surface-ten-god'?'structural-context':t?.presentationRole??'structural-context',nameStatus:t?.nameStatus??null,briefPointer:f.briefPointer,
   mayAttributeLegacyNameToClassicalText:t?.mayAttributeLegacyNameToClassicalText??false,actualFormation:null};
 });
 // Include all returned literature rows, not only V20 promoted features.
 const terms=(b.natal?.namedPatterns.items??[]).map((n,i)=>{
  const term=catalog.get(n.id);if(!term)throw Error('brief terminology missing');
  return {...term,briefPointer:'/natal/namedPatterns/items/'+i,status:n.status};
 });
 const profiles=l.deliveryProfiles.map(d=>{
  const selected=new Set(d.selectedClaimIds);
  const blocks=blockDefs.map(([id,label,sections])=>({id,label:b.natal?label:'명식과 입력 제한',claimIds:p.claims.filter(c=>selected.has(c.id)&&sections.includes(c.section)).map(c=>c.id)})).filter(bl=>bl.claimIds.length);
  if(unique(blocks.flatMap(bl=>bl.claimIds)).length!==selected.size)throw Error('narration claim coverage mismatch');
  return {id:d.id,blocks,requiredClaimIds:d.requiredClaimIds,requiredFeatureIds:d.requiredFeatureIds};
 });
 return {version:INTERPRETATION_NARRATION_VERSION,status:b.status,sourceVersion:x.version,defaultProfile:l.defaultProfile,
  stages:[{id:'traditional',label:'명리학적 종합 통변',instructions:b.natal?rules.slice(0,-1):['출생 근거가 잠정적이므로 명식과 입력 제한만 설명한다.']},
   {id:'plain-korean',label:'일반인을 위한 풀이',instructions:[rules.at(-1)]}],avoid,profiles,features,terms,
  surfaceGroups:components(x.natal),temporalFramePointers:x.frames.map((_,i)=>'/frames/'+i),
  ...(r.modules.preciseTemporalNarration?{preciseTemporalFramePointers:r.modules.preciseTemporalNarration.frames.map((_,i)=>'/modules/preciseTemporalNarration/frames/'+i)}:{}),
  limitations:['editorial-narration-not-doctrine','source-attestation-not-korean-frequency-verification','legacy-identifiers-unchanged','broad-context-not-distinctive-formation','interaction-pointers-address-interactions-packet','no-llm-call-or-free-text-validation'],selectionAuthority:false,empiricallyValidated:false,actualOutcome:null};
}
