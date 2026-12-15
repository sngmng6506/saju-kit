# 육친 체용·궁위 종합 분석 V1 (preview)

종합 API의 `kinshipConvention`을 명시하면 `modules.familyPerspectives`가 추가된다.
기존 육친 배속의 문헌별 관례를 분리하고, 각 실제 천간/지장간 occurrence를 중심으로 다른 성분의 상대 역할을 반환한다.
`includeBodyUseTransition:true`는 기존 네 천간 체용전환 엔진의 독립 결과인 `modules.bodyUseTransition`을 추가한다.
기존 옵션 없는 요청의 반환 형식은 유지한다.

## 반환 구조

- actors / edges: 기존 세력 엔진의 물리적 occurrence와 상대 작용력 근거
- bodyViews: 가족 상징별 상대 십성, 생조·동류·산출·재·압력, 통근, 월령, 조건부 활용 및 보호 경로. 지장간의 접근성은 미확정
- sources: 문헌 관례별 원래 육친과 대안, 부모 상호관계, 배우자와 본가 관계, 배우자 부모 상징 후보
- palaces: 연월일시별 육친 영역과 합충형해 등 접촉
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
 referenceDetail:'full',
 targets:[{y:2027,m:6,d:15,hh:12,mm:0,timeBasis:'UTC+09:00'}]
});
```

검증: `node --test test/family-perspectives-v1.test.js`
