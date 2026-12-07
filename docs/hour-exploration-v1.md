# Hour exploration preview

Import `analyzeHourExploration` and `HOUR_EXPLORATION_VERSION` from `saju-kit/hour-exploration`. Supply birth date without hour/minute, explicit policy, optional maxQuestions (1–21, default 12), and optional answers ({questionId, answerId}). Re-submit the same date and question limit with answers; IDs and questions are deterministic within the same pinned version. The library recomputes evidence rather than trusting client-side candidate scores.

Outputs: calendar coverage and excluded intervals, twelve branch types (possibly more or fewer candidate charts), candidate profiles and differentiating features, questionnaire, agreement evidence and bounds, undominated candidate IDs, unanswered question IDs. Unknown responses are skipped; unknown chart labels are unresolved. No automatic birth-time selection. The mapping of support/pressure/mixed to ease/difficulty/both is an unvalidated editorial hypothesis, not a personality test or probability. A candidate is a hypothetical chart, not a verified user chart. 23:00–24:00 and unsupported historical clocks remain excluded. No persistence, prompts or service UI.

Native and installed-package verification pending.
