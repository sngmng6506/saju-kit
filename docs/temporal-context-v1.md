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
transition instant. Dates before solar birth date reject; same civil
birth date accepted without asserting exact elapsed age or instant order.

Observe each available transit-to-natal and transit-to-transit pair
once, ten gods, branch group membership and necessary transit layers.
Repeated branches across layers are repetition, not natal self-punishment.
Group completion is membership only, not transformation or effect.
No new scores, predictions, useful-element timing or final authority.
Generic internal traversal preserves annual legacy output including
its self-punishment convention. Month stem formula shared with natal.
Native tests and TypeScript fixtures added; full native, compiler and
consumer verification pending. Frozen baseline unchanged.
