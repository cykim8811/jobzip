"""Claude 호출 래퍼 — coders.kr managed LLM 사용.

coders.yaml 의 `type: llm` 컴포넌트가 ANTHROPIC_BASE_URL / ANTHROPIC_API_KEY
를 주입한다. 진짜 Anthropic 키가 아니라 per-tenant 프록시 토큰이고, 토큰
비용은 방문자 풀에 과금된다. 따라서 호출마다 방문자 식별자(x-coders-user)를
반드시 전달해야 한다 — 안 하면 프로젝트의 익명 풀에서 빠진다(PLATFORM.md §8).
"""

from __future__ import annotations

from uuid import UUID

from anthropic import AsyncAnthropic

# coders.yaml allow-list 와 일치해야 한다.
MODEL = "claude-sonnet-4-6"

_client: AsyncAnthropic | None = None


def _get_client() -> AsyncAnthropic:
    # 지연 생성: base_url / api_key 는 환경변수(ANTHROPIC_BASE_URL /
    # ANTHROPIC_API_KEY)에서 SDK가 읽는다. import 시점에 키가 없어도(빌드·로컬)
    # 터지지 않도록 첫 호출 때 만든다.
    global _client
    if _client is None:
        _client = AsyncAnthropic()
    return _client


async def complete(
    *,
    system: str,
    prompt: str,
    coders_user: UUID | None,
    max_tokens: int = 4000,
) -> str:
    """단일 턴 생성. 방문자 식별자를 과금 헤더로 전달한다."""
    msg = await _get_client().messages.create(
        model=MODEL,
        max_tokens=max_tokens,
        system=system,
        messages=[{"role": "user", "content": prompt}],
        extra_headers=(
            {"x-coders-user": str(coders_user)} if coders_user else {}
        ),
    )
    return "".join(
        block.text for block in msg.content if getattr(block, "type", None) == "text"
    ).strip()
