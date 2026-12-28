# Hour exploration preview

Import `analyzeHourExploration` and `HOUR_EXPLORATION_VERSION` from `saju-kit/hour-exploration`. Supply birth date without hour/minute, explicit policy, optional maxQuestions (1–21, default 12), and optional answers ({questionId, answerId}). Re-submit the same date and question limit with answers; IDs and questions are deterministic within the same pinned version. The library recomputes evidence rather than trusting client-side candidate scores.

Outputs: calendar coverage and excluded intervals, twelve branch types (possibly more or fewer candidate charts), candidate profiles and differentiating features, questionnaire, agreement evidence and bounds, undominated candidate IDs, unanswered question IDs. Unknown responses are skipped; unknown chart labels are unresolved. No automatic birth-time selection. The mapping of support/pressure/mixed to ease/difficulty/both is an unvalidated editorial hypothesis, not a personality test or probability. A candidate is a hypothetical chart, not a verified user chart. Korean UTC+09:00 clocks support 23:00–23:29; 23:30–24:00, unsupported historical clocks, and all of Tokyo's 23h remain excluded under the existing calendar policy. No persistence, prompts or service UI.

Native and installed-package verification pending.
