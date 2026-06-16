# jobzip

취준·이직을 위한 경험 정리 + 자소서 작성 도구. coders.kr에 배포.

## 무엇을 하나

1. **자료함** — 그동안의 경험·예전 자소서를 형식 없이 모아둔다.
2. **이력 정리** — 모은 자료를 Claude가 한 번에 합성해, 핵심 역량·경험 자산·정량
   성과로 묶은 경력 정리본을 만든다. 이직용 경력기술서/실적 보고 뼈대로도 쓴다.
3. **자소서 쓰기** — 채용공고와 문항을 붙여넣으면, 그 기관이 원하는 인재상을
   분석해 내 경력 정리본 기반의 맞춤 자소서 초안을 써준다.

## 구조

- `frontend/` — Next.js(static export) + Tailwind, nginx로 서빙. 정적 SPA가
  `/api/*`를 클라이언트에서 호출한다.
- `backend/` — FastAPI + SQLAlchemy(async) + Postgres. `materials` / `profiles`
  / `cover_letters` 테이블.
- `coders.yaml` — `web`(public) / `api` / `db`(postgres) / `ai`(managed LLM).

## coders.kr 위에서

- **로그인/식별**: 플랫폼 게이트가 `X-Coders-User`를 주입한다. 자체 OAuth 없음.
- **LLM**: `type: llm` 컴포넌트가 Claude 프록시(`ANTHROPIC_BASE_URL`/
  `ANTHROPIC_API_KEY`)를 주입한다. 내 Anthropic 키 불필요. 호출마다 백엔드가
  `x-coders-user`를 전달해 토큰 비용이 방문자 풀에 과금되게 한다
  (`backend/app/core/llm.py`).

## 로컬 개발

```sh
# backend
cd backend && uv run alembic upgrade head && uv run uvicorn app.main:app --reload

# frontend
cd frontend && pnpm install && pnpm dev
```
