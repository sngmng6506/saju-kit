# saju-kit 종합 API MCP 서버

별도 배포용 어댑터입니다. 엔진에 새 판단 규칙을 추가하지 않습니다. 기존 서비스 및 라이브러리 진입점에 의존성을 추가하지 않습니다.

- Dockerfile: `deploy/mcp/Dockerfile` (빌드 컨텍스트는 저장소 루트). Node 24 이미지에서 `npm ci`와 잠금 파일로 배포 의존성을 재현하며 설치 스크립트는 실행하지 않습니다.
- 배포용 Zod는 SDK가 지원하는 4.6.7로 고정합니다(GHSA-mrhx-c7xc-m3w5의 수정 범위). 기존 16KB 요청 제한은 계속 적용합니다.
- Node.js MCP Streamable HTTP: `POST /mcp`, stateless, JSON response.
- 읽기 전용 도구 `analyze_comprehensive_chart`는 실제 `analyzeComprehensiveChart`를 실행합니다.
- `POST /api/comprehensive`: 동일 입력의 원본 종합 JSON 전체. `GET /healthz`: 엔진 정책 및 배포 커밋.
- 대상 시점은 KST로 명시하며 최대 4개, 나이·성별은 선택적 명시 입력입니다. 입력은 사주-kit 원래 달력 정책을 그대로 따릅니다.
- MCP 응답에는 최대 32KB의 원본 JSON 값 또는 실제 자식 JSON Pointer 목록이 들어갑니다. `pointer`를 지정해 필요한 값에 접근합니다. 반환되지 않은 값은 판단하지 않습니다. `offset`, `limit`은 목록 페이지 지정용입니다.
- 공개 읽기 전용 서비스: 사용자 DB/회원정보 접근 없음, 요청 본문 저장 및 앱 로그 출력 없음, 16KB 입력 제한(선언한 Content-Length가 제한을 초과하면 본문 수신·동시성 허용 전에 거절하고, 스트림 크기도 별도 검사), 전역 요청률·동시성 제한, Origin 헤더 차단(빈 값도 거절). 공개 주소를 통한 호출이 가능하므로 민감한 데이터 전송에 주의하고 Railway 사용량을 모니터링합니다. 인증이 필요한 운영에서는 OAuth를 별도로 구현해야 합니다.
- ChatGPT에서 Plugins → + → Add custom MCP server → HTTPS 서비스 주소의 `/mcp` 경로 → No authentication → Create as a plugin. 사용자 직접 설치 필요.
- Docker 빌드 중 합성 명식으로 엔진 원본 반환값과 HTTP 및 MCP 도구 반환값의 동등성을 검증합니다. 개인 출생 정보를 테스트 코드에 기록하지 않습니다.
- 명리학적 판단은 전통적 해석이며 경험적으로 검증된 미래 예측이 아닙니다.

- `preciseTemporalTargets` (최대 4개, KST)은 새로운 교운 경계 관측을
  요청한다. `targets` 및 `cycleTarget`과 동시에 지정할 수 없다.
  `/modules/preciseTemporal/frames/0/daeun/transition`에서 전체 정밀 교운표,
  `/modules/preciseTemporal/frames/0/daeun/activeTransition`에서 선택 구간을
  확인한다. 정밀 통변은 `/modules/preciseTemporalJudgment/frames/0/interpretation`,
  자평진전 행운성격변격 검토는 `/modules/preciseTemporalJudgment/frames/0/ziping`에서 조회한다. 기존 연 단위 통변은 유지한다.

- 정밀 통변 문장은 `/modules/preciseTemporalNarration/frames/0/sections/annual`과 `shortTerm`에서 조회한다. 각 문장의 근거 JSON Pointer는 종합 원본을 기준으로 한다.
