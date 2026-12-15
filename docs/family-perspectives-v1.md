# 육친 체용·궁위 종합 분석 V1 (preview)

종합 API의 `includeFamilyPerspectives:true` 및 `kinshipConvention`을 명시하면 `modules.familyPerspectives`가 추가된다.
기존 육친 배속의 문헌별 관례를 분리하고, 각 실제 천간/지장간 occurrence를 중심으로 다른 성분의 상대 역할을 반환한다.
`includeBodyUseTransition:true`는 기존 네 천간 체용전환 엔진의 독립 결과인 `modules.bodyUseTransition`을 추가한다.
기존 육친 관례만 지정한 요청까지 포함해, 신규 옵션 없는 요청은 세 모듈 반환 형식을 유지한다.

## 반환 구조

- actors / edges: 기존 세력 엔진의 물리적 occurrence와 상대 작용력 근거
- bodyViews: 가족 상징별 상대 십성, 생조·동류·산출·재·압력, 통근, 월령, 조건부 활용 및 보호 경로. 지장간의 접근성은 미확정
- sources: 문헌 관례별 원래 육친과 대안, 부모 상호관계, 배우자와 본가 관계, 배우자 부모 상징 후보
- palaces: 연월일시별 육친 영역과 합충형해 등 접촉
- rolePalaceReferences: 상대 십성 배속의 육친성별 궁위 상태 (원국 존재 여부와 별개인 상징 기준, 실제 occurrence 연결, 지장간 십성, 통근, 십이운성, 원국 용신 문맥)
- frames: 지정된 분석 시점에 대한 대운·세운·월운·일운 상대 역할, 통근 후보, 십이운성, 궁위 접촉, 신규 완성 구조와 보호·통관 후보

## 해석 및 정책

같은 occurrence가 여러 역할에 해당할 수 있고 동일 지지의 지장간은 독립적인 인물이나 작용력으로 세지 않는다.
배우자의 부모 상징은 기존 삼명통회 절대 음양 배속을 배우자 성분에 재귀적으로 적용한 **편집적 가설**이며, 새로운 가족 명식 또는 원문에 확인된 별도 시가·처가 법칙이 아니다.
문헌 대안을 자동 확정하지 않으며, 부재는 실제 가족의 부재를 의미하지 않는다.
생시 미상은 partial, provisional-chart는 restricted로 유지한다.
행운의 결과는 입력된 시점의 관찰이며 실제 효력, 가족사, 건강, 사망, 이혼, 재산 등 사건을 판정하지 않는다.
기존 격국·억부·용신 및 세력 엔진의 정책을 변경하지 않는다.

## 요청 예

```js
analyzeComprehensiveChart({
 policy:'comprehensive-chart-v1-preview',
 birth:{y:2000,m:6,d:15,hh:8,mm:30,calendar:'solar',timezone:'Asia/Seoul'},
 birthBasis:'verified-chart',
 gender:'여',
 kinshipConvention:'classical-female-chart',
 includeBodyUseTransition:true,
 includeFamilyPerspectives:true,
 referenceDetail:'full',
 targets:[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]
});
```

검증: `node --test test/family-perspectives-v1.test.js`

## 육친성 × 육친궁 (상대 배속의 별도 검토)

배우자는 남성 관례 정재, 여성 관례 정관을 primary로 두며 편재/편관을 alternative로 분리한다. 부모는 편재/정인, 형제는 비견/겁재, 자녀는 성별 관례에 맞는 식상/관살을 병렬 검토한다. 이는 기존 절대 음양 문헌 관례를 대체하지 않는다. sourceBindings에서 같은 성분·문헌 후보 연결 여부를 확인한다.

- 배우자성의 일지, 부모성의 월지, 자녀성의 시지를 우선 검토한다. 네 지지의 상대 십이운성과 지장간 상대 십성도 함께 제공한다.
- 육친성이 원국에 없으면 symbolicReferenceOnly=true로 표시한다. 해당 천간의 상징적 십이운성은 계산 가능하나 실제 성분 ID, 세력, 가족 상태를 생성하지 않는다.
- 발견된 실제 성분만 bodyViews 및 세력 근거와 연결한다.
- nativeContext는 본인 기준 용신의 비교 문맥일 뿐, 가족 기준 용신으로 이식하지 않는다.
- 각 행운 frame의 rolePalaceTransits에 해당 육친 기준 상대 십성, 십이운성, 궁위 접촉, 정확한 상징의 도착을 제공한다. 해당 연도의 실제 길흉을 판정하지 않는다.


## 육친 성패·구응 조건 통합 (family-conditional-review-v1-preview)

`conditionalReview`는 기존 육친 모듈의 선택 옵션 안에서 반환한다. 별도의 길흉 점수나 신강·신약 확정값을 만들지 않는다.

- roleReviews: 육친성의 자기 궁과 다른 궁의 십이운성, 실제 지장간 통근 후보, 충 노출, 월지 본기 생조·동류 관측. 자기 궁에서 기반이 없더라도 다른 궁에서 기반이 관측되는 경우를 별도 검토한다.
- bodyReviews: 실제 천간/지장간 occurrence마다 체용 후보를 평가하고, 성공·실패·구응의 필요조건 및 지지/반대/미확정 관측을 함께 반환한다. 원국에 없는 상징에 대해서는 체용 후보를 생성하지 않는다.
- pressures: 동일 물리 슬롯의 지장간을 독립 공급으로 취급하지 않는다. 보호(극제 주체 제어)·통관(극제 주체→중재→대상 생조)의 방향 간선과 부수적인 극제를 연결한다.
- frames: 실제 반환된 행운 시점에 한해 육친별 십이운성, 도착 성분의 통근·합, 궁위 접촉, 생조·압박, 구응 필요조건을 보존한다. 행운 범위가 제공되지 않으면 미확정이다.

지장간의 개별 천간 오행과 기존 지지 전체 관계망의 오행을 구분한다. 육친 관계는 개별 천간으로 계산하며 지지 단위의 기존 작용력 근거는 참고 정보로만 남긴다. 불일치하는 기존 근거는 새 육친 관계의 유효한 근거로 사용하지 않는다. `nativeEdgeId`는 방향이 맞는 기존 간선의 참조이며 숨은 천간의 실제 작용을 확인하지 않는다.

십이운성은 배경 관측이지 강약 판정의 독립 점수가 아니다. 장생·건록·제왕만으로 길함을, 사·묘·절만으로 흉함을 판정하지 않는다. 월지 본기 관계는 사령 확정과 구별한다. `structural-conditions-met`는 명시된 구조적 관측 조건의 충족이며 실제 성패나 회복을 뜻하지 않는다. 실제 효력·가족 상태·독립 용신은 미확정으로 둔다.

## 종합 해설에서의 비중

종합 API의 `includeInterpretationContext: true` 옵션은 육친 모듈뿐 아니라 전체 분석 체계의 근거를 요청 내 JSON Pointer로 연결한다. 기존 기본 반환 계약은 유지된다. 육친·체용 모듈도 함께 검토하려면 각각 `includeFamilyPerspectives: true`, `includeBodyUseTransition: true`를 명시한다. 문서: [종합 해설 근거 통합](comprehensive-chart-v1.md#균형-해설-근거-통합).
