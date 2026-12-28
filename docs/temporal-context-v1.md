# S3 temporal observations v1

Additive neutral calendar and context APIs. getWolun(solarYear,month)
uses solar-year ordinal 1=寅 (Ipchun), 12=丑 (Sohan next Gregorian
year). Both endpoints are UTC+9 wall minutes, start inclusive, end
exclusive. Supported solar years 1899–2100 (guard year for Jan 1900).
getIlun(date) uses existing Gregorian civil-midnight classification,
not a late-Zi birth-hour rule. getTemporalPillars(target) requires explicit
UTC+09:00 wall minute, 1900–2100. Historical target timestamps must be
converted by the caller; birth clock policy is separately governed by
getSaju. 23h target is valid civil day classification, not natal-hour support.

```js
import {analyzeSaju,analyzeTemporalContext} from 'saju-kit';
const birth={y:2000,m:2,d:9,hh:12,mm:0};
const target={y:2026,m:6,d:1,hh:12,mm:0,timeBasis:'UTC+09:00'};
const r=analyzeSaju({birth,birthBasis:'verified-chart',
 modules:['temporal'],gender:'남',temporal:{target}});
const standalone=analyzeTemporalContext({birth,birthBasis:'verified-chart',
 target,gender:'남',policy:'temporal-context-v1'});
```

Separate from legacy annual useful-element transit V4. Optional gender
enables movement-minute-v6 decade bands. Missing supported birth hour
withholds decade; provisional birth withholds personal observations
but retains calendar. Before/after decade bands explicitly reported.
Decade band matches target Gregorian year, not solar year; no exact
transition instant. Targets before the normalized UTC+09:00 birth lower
bound reject (birth minute if supplied, otherwise the civil date lower
bound). Same-date targets are accepted only at or after that bound; this
does not assert exact elapsed age for unknown birth time.

Observe each available transit-to-natal and transit-to-transit pair
once, ten gods, branch group membership and necessary transit layers.
Repeated branches across layers are repetition, not natal self-punishment.
Group completion is membership only, not transformation or effect.
No new scores, predictions, useful-element timing or final authority.
Generic internal traversal preserves annual legacy output including
its self-punishment convention. Month stem formula shared with natal.
Native tests and TypeScript fixtures added; full native, compiler and
consumer verification pending. Frozen baseline unchanged.

## v2 — 교운 경계 시각 (opt-in)

`analyzeTemporalContext({...input,policy:'temporal-context-v2'})` 또는
`analyzeSaju({...input,modules:['temporal'],temporal:{target,policy:'temporal-context-v2'}})`.
v1 및 annual transit V4의 세는나이 연 단위 결과는 변경하지 않는다.
v2는 native movement-minute-v6의 순역행·절입 분 차이·간지 순서를 사용한다.

- 근거: [삼명통회 권2 논대운](https://www.shidianguji.com/book/SK1610/chapter/1kf5v6ol1vhnp)
  (전자본 원문, 3일=1년과 순역행 방향을 직접 지원; 판본 대조 미완료).
  고전의 360일·12시 환산을 현대 양력에 옮기는 규약은 현대 구현 선택이며
  고전이 동일한 양력 시각을 명시한다는 뜻이 아니다.
- 월 단위: 절입 차이 360분당 양력 1개월. 잔여 1분당 120분을
  더한다(30일 환산월). 출생시각을 법정 표준시 규칙으로 UTC+09:00에
  변환한 뒤 전체 월을 한 번 더하고 말일을 clamp한 후 잔여 분을 더한다.
  기존 고정 시주 보정과 별개이며 새 보정을 적용하지 않는다.
- 교운 경계: 최초 교운에서 120개월씩 직접 계산, 시작 포함·끝 제외.
  최초 경계 전에는 대운층을 표시하지 않는다. 역행은 절입 일치 포함,
  순행은 엄격히 다음 절입을 선택하는 기존 v6 계약을 유지한다.
- `daeun.calculation` 및 `daeun.band`는 기존 명목 연도·세는나이 필드를 보존한다.
  **v2의 실제 선택 범위는** `daeun.activeTransition.startsAt` 및
  `endsBefore`만 따른다. `daeun.transition`에는 기준 절입, 환산 분해,
  최초 경계, 10개 구간을 포함한다. 정책 식별자 `daeun-calendar-month-v1`.
  출력 시각은 입력 분 정밀도와 환산 규약에 따른 추정이며 실제 사건
  발생 시각 또는 경험적 검증 결과가 아니다.
- 미확정·범위 입력은 정확한 교운을 반환하지 않는다. 기존 달력 범위 내
  대상만 분석하며 교운표 자체는 이후 연도까지 표시될 수 있다.
- 종합 API는 별도 `preciseTemporalTargets`로 호출한다. 기존 연 단위
  행운 통변은 유지하고 별도 `preciseTemporalJudgment` 모듈에서 동일 v2
  관측을 성패구응·용신 역할·특수격 및 자평진전 행운성격변격 검토에 연결한다.
