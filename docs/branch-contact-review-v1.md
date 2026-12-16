# 지지 접촉 검토 V1 (preview)

종합 명식 API에서 `includeBranchContactReview: true`와 `targets`를 함께 요청한다. `targets` 없이 요청하면 입력 오류를 반환한다. 단독 호출은 `analyzeBranchContactReview({birth,birthBasis,targets,gender?,kinshipConvention?})`이다. 기본 응답과 기존 모듈은 변경하지 않는다.

## 목적

기존 결과는 행운 지지와 원국 지지의 충·합·형·해·파·원진을 **관측 신호**까지만 반환한다. 이 모듈은 접촉 하나를 열어서 통변에 필요한 구성 요소를 보여 준다. 구성 요소는 지장간 대응, 창고 지지끼리의 충, 배우자성의 도달, 충의 무게를 바꾸는 학설 변수다. 효력은 판정하지 않는다.

## 출력

- `frames[].transitPillars`: 표본 시각의 대운·세운·월운·일운 간지. 대운은 `gender`가 있고 시주가 확정된 경우에만 계산하고, 없으면 `missingLayers`에 남긴다.
- `contacts[]`: 행운 층위 × 원국 궁위의 쌍 신호(충, 육합, 해, 파, 원진, 상형, 자형). 삼형·삼합·방합 후보의 쌍 관측은 `groups`에서 완성 여부로 다룬다.
  - `hiddenPairs`(충일 때만): `kr-residual-middle-principal-v1` 지장간을 여기·중기·본기끼리 짝짓고 오행 관계와 십성을 표시한다. 한쪽에 해당 층이 없으면 `reason: 'role-absent'`이다.
  - `storage`(충일 때만): 진술축미끼리 충돌할 때 각 창고의 오행과 일간 기준 십성군(peer/output/wealth/officer/resource)을 표시한다. 창고 배속은 [Pattern outcome evidence v5](pattern-outcome-evidence-v5.md)와 같다. `opened`, `released`, `damaged`는 항상 null이다.
  - `spouseStarArrivals`: `kinshipConvention`을 명시했고 일지에 충·육합이 생긴 경우에만 반환한다. 행운 지지의 지장간 중 해당 관례의 배우자성(남: 재성, 여: 관성)을 나열한다. 실제 인물은 지정하지 않는다.
  - `context`(충일 때만): 원국과 행운에서 같은 지지의 출현 수, 같은 시점의 육합 접촉 ID, 적용될 수 있는 학설 변수 ID. `conditionResolved`는 false이다.
- `groups[]`: 원국과 행운 지지를 합쳐야 완성되는 삼형·삼합·방합. `completedBy`는 원국에 없어 행운이 채운 지지이고, 변화나 성립은 확정하지 않는다.

## 문헌 근거와 학설 변수

| ID | 주장 | 등급·이문 | 처리 |
| --- | --- | --- | --- |
| `storage-earth-clash` | 창고 지지의 충이 흙을 움직여 격국을 무너뜨릴 수 있음 | **B · 단일 사례** | 『자평진전』 「논잡기여하취용」 갑목 진월 사례의 `戌與辰沖 二者爲朋沖而土動`. 창고 충을 관측으로 표시하고 손상 여부는 유보한다. |
| `storage-opening-folk` | 충하면 창고가 열려 내용물이 발현됨(沖開) | **D · 원전 미확인** | 널리 쓰이는 설이지만 이 프로젝트에서 원전을 확인하지 못했다. 채택하지 않고 변수로만 표시한다. |
| `hidden-role-alignment` | 충은 같은 층의 지장간끼리 부딪침 | **D · 관례 의존** | 현대 한국 관례. 지장간 배속 버전이 바뀌면 짝도 바뀐다. |
| `harmony-relieves-clash` | 같은 시점의 육합이 충을 완화(貪合忘沖) | **D · 원전 미확인** | 동시 육합을 ID로만 연결한다. 완화 여부는 선택하지 않는다. |
| `multiplicity` | 출현 수 차이가 충의 무게를 바꿈(이충일 등) | **D · 학파 이견** | 출현 수만 반환한다. 수는 세력이나 확률이 아니다. |

학파 합의 여부는 감사하지 않았다. 등급 기준은 [문헌 근거 감사](classical-judgment-quality-audit-v1.md#r1-문헌-근거-감사--인수격-재극인)를 따른다.

## 제한

`selectionAuthority`와 `empiricallyValidated`는 false이고, `actualEffect`와 `actualOutcome`은 null이다. 표본 시각 하나의 관측이며 일운은 그날에만 해당한다. 가설 원국(`provisional-chart`)은 `restricted`이고 frame이 없다. 사건, 길흉, 확률은 예측하지 않는다.

## 검증

`test/branch-contact-review-v1.test.js`는 다음을 확인한다. 충의 지장간 대응과 층 누락, 창고 충의 오행과 십성군, 배우자성의 관례 의존, 동시 육합 연결과 출현 수, 행운이 완성하는 삼형, 대운 누락 시 partial, provisional 제한, 종합 API 기본 응답 불변과 입력 오류, 입력 불변. 경험적 예측 타당성은 검증하지 않았다.
