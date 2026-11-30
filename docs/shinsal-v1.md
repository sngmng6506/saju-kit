# S4 — Shinsal observations v1

An independent traditional lookup policy, not a strength or fortune model.
No rule grants effective force, auspiciousness, event, health, personality,
special formation or final useful-element authority.

| Rule | Basis | Target convention |
| --- | --- | --- |
| Twelve shinsal | year branch and day branch separately | 12 branches, forward from growth branch = jisal; all available natal positions including basis |
| Dohwa / hamji | same as twelve-year-sal | alias of nyeonsal in this policy, no extra hit |
| Cheon-eul | day stem | two branches; Jia/Wu/Geng Chou/Wei convention, not day/night or yin/yang selection |
| Munchang | day stem | modern ten-stem lookup, not all ancient Wenxing variants |
| Taegeuk | day stem | modern lookup, Geng/Xin Yin/Hai, not variants using year stem or Yin/Mao |
| Yangin | day stem | only five yang stems, Wu same as Bing; no yin blade |
| Gongmang | day pillar | two missing branches of its ten-day cycle, other natal positions; no cancellation |
| Goegang | day pillar only | four classical day pillars; no special formation ruling |
| Baekho | each available pillar | modern Korean seven-pillar convention; not attributed to ancient text or restricted to day |

Sources consulted 2026-11-30:
- [San Ming Tong Hui vol. 3 (Siku edition)](https://zh.wikisource.org/wiki/三命通會_(四庫全書本)/卷03) — Tianyi variants.
- [San Ming Tong Hui vol. 3](https://zh.wikisource.org/wiki/三命通會/卷三) — xun void and yang blade; other variants exist.
- [San Ming Tong Hui vol. 6](https://zh.wikisource.org/zh-hant/三命通會/卷六) — four Goegang days.
- [Twelve shinsal modern Korean sequence](https://kk-flow.com/data/twelve-sinsal.html), [alternative day basis](https://taegeukk.tistory.com/179). Existing movement V6 jisal/yeokma lookups reused, not changed.
- [Modern Munchang table](https://origin.seowoongwan.com/dict/sinsal/munchang), [modern Taegeuk table](https://www.astralnex.com/wiki/ko/bazi/fate-stars/tai-ji-noble), [differing Taegeuk convention](https://www.dk-saju.com/sinsal/태극귀인).
- [Modern Korean Baekho all-pillar convention](https://origin.seowoongwan.com/dict/sinsal/baekho), [day-only convention](https://dongnebosal.com/learn-sinsal.html).

Only correspondence facts implemented; no copied interpretive passages.
Modern sources are evidence of conventions, not independent classical
or empirical validation. Other school variants, additional stars and
transit shinsal not included. No impact on existing movement score.

Use analyzeShinsal({saju,birthBasis:'verified-chart',policy:'shinsal-observations-v1'})
or analyzeSaju({birth,birthBasis:'verified-chart',modules:['shinsal']}).
Rules include exact basis and target coverage, even zero matches. A
missing hour yields partial coverage (including the top-level omission of
an hour-specific Baekho rule). Provisional charts withhold observations.
Two basis references to one branch are not two independent confirmations.
Type declarations and native exhaustive lookup tests included.
