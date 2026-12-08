# V46-1 dynamic contact observations

Policy `dynamic-contact-v1-preview`, convention `natal-contact-sampled-v1`. Reuse native interaction context and temporal evidence; join existing natal contacts and transit contacts by exact shared position AND layer. Separate clash-on-combination, combination-on-clash, repetition, overlapping combinations and other contacts. No claim of actual activation, cancellation, or event timing. Source references provide traditional context; this is an editorial topology policy, not a complete reconstruction of 사주첩경. Explicit UTC+09:00 targets, 1–120 ordered samples. Selected luck layers only; missing layers and unknown hours remain partial. Natal endpoints retain visible and hidden ten-god vocabulary. Joint minimal layer sets, source-specific timing rules and kinship synthesis deferred.

## V46-2 복합 운의 최소 조건

`analyzeDynamicJoint`는 `dynamic-joint-v1-preview` 정책으로 V46-1과 동일한 출생·시점 입력을 받습니다. 기존 `natal-contact-sampled-v1` 관례를 사용합니다.

| 반환 필드 | 의미 |
| --- | --- |
| `base` | 변경하지 않은 V46-1 관찰 |
| `frames[].groups` | 선택된 운과 원국에서 관측한 지지 그룹 및 구성 위치 조합 |
| `frames[].contactFamilies` | 같은 원국 관계·접촉 종류·공유 위치를 갖는 접촉의 대안 |
| `frames[].jointEndpointContacts` | 같은 원국 관계의 서로 다른 위치에 대한 동시 접촉 |
| `minimalLayerSets` | 해당 구조를 관측하기에 충분한 포함관계상 최소 운 집합 |
| `necessaryLayers` | 모든 최소 집합에 공통으로 필요한 운 |
| `jointOnly` | 모든 최소 집합이 두 개 이상의 운을 요구하는지 여부 |
| `natalAvailable` | 빈 운 집합에서도 관측되는 구조인지 여부 |
| `scenarios` | 관찰 가능한 선택 운의 모든 부분집합별 구조 ID |

예를 들어 원국에 인·술이 있고 대운과 세운에 각각 오가 있으면 최소 집합은 [대운], [세운]입니다. 어느 한 운이 필수인 것은 아닙니다. 최소성은 관측 가능한 원국과 선택된 운에 상대적이며, 생시 미상이나 운 정보 누락으로 달라질 수 있습니다. 실제 합화, 해소, 작용력 또는 사건 발생은 판정하지 않습니다. 최대 네 층의 16개 부분집합을 검토합니다. V46-1의 기존 출력은 그대로 유지합니다.

## V46-3 간지 단위 복합 관계

`analyzeDynamicPillarPairs`는 `dynamic-pillar-pairs-v1-preview` 정책으로 V46-2와 동일한 입력을 받습니다. `base`는 기존 복합 운 분석입니다. `natalPairs`는 원국 내부, `frames[].pairs`는 원국–운 및 운–운의 간지 쌍을 위치별로 표시합니다.

| 신호 | 관측 조건 |
| --- | --- |
| `full-repeat` | 천간과 지지가 모두 동일 (복음의 동일 간지 관측) |
| `stem-repeat-only` / `branch-repeat-only` | 천간 또는 지지만 동일 |
| `stem-control-branch-clash` | 천간 상극과 지지충 (천극지충) |
| `stem-combine-branch-clash` | 천간합과 지지충 |
| `stem-combine-branch-combine` | 천간합과 지지 육합 |
| `same-stem-branch-clash` | 동일 천간과 지지충 |

신호는 중복될 수 있습니다. `stemRelation.direction`은 왼쪽·오른쪽 간지의 상극 방향을 유지합니다. `contactIds`와 `natalLinkIds`는 해당 시점 V46-1의 근거 ID입니다. 반음은 문헌별 정의가 달라 단일 판정으로 확정하지 않으며, `terminology.fanYin`은 `not-adjudicated`입니다. 이 정책은 구조적 대응이며 복음·반음의 길흉이나 실제 응기를 판정하지 않습니다. 잠정 명식의 개인별 관측은 비워 둡니다.

## V46-4 궁성·육친의 접촉 근거

`analyzeDynamicPalace`는 `dynamic-palace-v1-preview` 정책과 기존 동정 관례 및 `PALACE_STARS_CONVENTION`을 받습니다. 육친 배속은 선택적 `kinshipConvention`으로 명시하며 대운 계산의 성별 입력에서 추론하지 않습니다.

| 반환 필드 | 의미 |
| --- | --- |
| `palace` | 기존 팔궁 정의와 실제 천간·지장간 성분 |
| `sources` | 자평 상대 배속(남명 관례) 및 삼명통회 조항별 기본·대안 배속 |
| `frames[].contacts` | 실제 원국 위치와 층에 일치하는 운의 접촉 |
| `directActorIds` | 천간 접촉의 실제 천간 성분 |
| `contextActorIds` | 지지 접촉의 지장간 문맥 (각 지장간의 직접 작용이 아님) |
| `linkViews` | 직접 접촉 궁과 기존 관계의 다른 끝점 궁을 구분 |
| `pairViews` | V46-3 복합 간지 관계의 접촉 근거 ID |
| `roleViews` | 출처별 육친의 직접 천간, 지장간 문맥, 위치 대응 근거를 구분 |

생시 미상은 관측 가능한 궁만 연결합니다. 잠정 명식의 개인별 관측은 비워 둡니다. 육친 관례 생략 시 궁성만 제공하며 `kinshipStatus`는 `convention-required`입니다. 같은 성분의 여러 육친 상징은 별개 인물이나 독립 근거를 의미하지 않습니다. 대안 배속은 선택하지 않으며 가족 사건·관계의 질·실제 응기를 추론하지 않습니다.

## V46-5 응기 후보의 표본 구간

`analyzeDynamicTiming`은 `dynamic-timing-v1-preview` 정책으로 V46-4와 동일한 입력을 받습니다. `base`는 기존 분석을 보존합니다.

| 필드 | 의미 |
| --- | --- |
| `frames[].rows` | 신규 지지 그룹, 접촉 대안, 양 끝점 동시 접촉, 복합 간지, 궁 접촉의 시점별 근거 |
| `series[].states` | observed / not-observed / unknown |
| `runs` | 연속하여 관측된 표본의 최대 구간 |
| `onset` / `end` | 이전·다음 표본의 상태 및 관측 경계 |
| `segments` | 같은 관계 안에서 최소 운 집합과 해당 운의 간지가 유지된 표본 구간 |

첫 표본부터 관측되면 left-censored, 마지막 표본까지 관측되면 right-censored입니다. 자료 부족으로 인접 표본에서 관측되지 않으면 unknown-boundary입니다. 자료가 모두 있는 인접 비관측 표본은 sample-bracket으로 표시합니다. 생시 또는 선택 운이 누락된 상태에서 관계가 보이지 않으면 보수적으로 unknown을 반환합니다. 이미 원국에 완비된 그룹은 신규 그룹 계열에서 제외합니다. 관측 표본 사이의 지속·전환·실제 사건은 확정하지 않습니다. 동일 관계의 운 조합 변화는 별도의 사건으로 세지 않습니다.

## V46-6 종합 근거 조회

`analyzeDynamicSynthesis`는 `dynamic-synthesis-v1-preview` 정책으로 V46-5와 동일한 입력을 받습니다. `base`는 기존 응기 관측이며 `frames[].rows`는 각 관측 계열과 시점의 원본 근거 ID를 연결합니다. `selectDynamicEvidence(result, query)`의 필수 `frameIndex`는 0부터 시작합니다. 선택 조건 `seriesId`, `palaceId`, `actorId`, `tenGod`(일간 기준), `roleId`, `sourceId`는 모두 AND로 적용하며 육친 ID와 출처 ID는 같은 배속 행에서 일치해야 합니다. `actorId`와 `tenGod`를 함께 지정하면 동일한 천간 또는 지장간 성분이 두 조건을 모두 충족해야 합니다. 같은 관측 계열 안에 서로 다른 십성의 성분이 존재한다는 이유만으로 일치하지 않습니다. 다른 조건은 기존 관측 행 단위 교집합이며, 위치 대응은 육친 성분의 직접 작용을 뜻하지 않습니다.

| 근거 분류 | 의미 |
| --- | --- |
| directPalaceIds | 실제 운 접촉 궁 |
| contextPalaceIds | 기존 원국 관계의 다른 끝점 |
| groupPalaceIds | 완비 그룹의 원국 구성 궁 |
| directActorIds | 직접 천간 접촉 |
| contextActorIds | 지장간 문맥 |
| roleRefs | 출처별 육친 대응 및 접촉 종류 |

선택 패킷은 해당 시점의 관측, 관련 표본 구간, 운 정보, 원본 근거를 ID 단위로 한 번씩 담습니다. 여러 관측 계열에서 같은 접촉을 공유하더라도 독립 근거나 사건 수로 집계하지 않습니다. 그룹 구성과 간접 궁에는 직접 성분 접촉을 부여하지 않습니다. 일치 결과가 없으면 빈 관측을 반환하며 잘못된 조회 조건은 dynamic-synthesis-query 오류입니다. 표본 구간을 실제 사건 시점으로 확정하지 않습니다.

## V46 근거 연결 정합성

선택된 운의 지지 그룹은 선택 범위에서 다시 관측합니다. 제외한 운에 같은 지지가 있어도 선택된 운만으로 완비되는 그룹은 누락되지 않으며 필수 운도 선택 범위 기준입니다. 천극지충의 천간 상극은 `stem.control` 접촉으로 함께 기록합니다. 상극 방향은 해당 접촉 `slots` 순서 기준이며 실제 제압을 뜻하지 않습니다.

복합 간지의 `contactIds`와 `natalLinkIds`는 쌍 전체의 관측이고, `signalEvidence`는 각 신호를 성립시키는 정확한 접촉 및 관련 원국 관계만 연결합니다. 종합 API의 개별 복합 간지 계열은 이 신호별 근거만 사용합니다. 예를 들어 천간 반복 계열에 지지충을 자동으로 포함하지 않으며 동일 천간·지지충 계열에는 둘 다 포함합니다. 이전 preview에서 누락·혼입된 근거의 정정이며 신규 길흉 판정은 아닙니다.
