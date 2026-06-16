"""자소서 작성(cover letters) 엔드포인트.

POST /api/letters/generate — 채용공고 + 문항 → 경력 정리본 기반 맞춤 초안 생성·저장.
GET  /api/letters          — 내가 생성한 초안 목록.
GET  /api/letters/{id}     — 단건.
DELETE /api/letters/{id}   — 삭제.
"""

from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import delete, desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.identity import optional_identity, require_identity
from app.core.llm import complete
from app.models import CoverLetter, Profile
from app.prompts import WRITE_SYSTEM, write_prompt
from app.routes.users import upsert_local_user

router = APIRouter(prefix="/api", tags=["letters"])


class LetterOut(BaseModel):
    id: str
    company: str
    position: str
    job_posting: str
    question: str
    answer: str
    created_at: str


def _to_out(c: CoverLetter) -> LetterOut:
    return LetterOut(
        id=str(c.id),
        company=c.company,
        position=c.position,
        job_posting=c.job_posting,
        question=c.question,
        answer=c.answer,
        created_at=c.created_at.isoformat(),
    )


class GenerateIn(BaseModel):
    company: str = Field(default="", max_length=200)
    position: str = Field(default="", max_length=200)
    job_posting: str = Field(default="", max_length=20000)
    question: str = Field(min_length=1, max_length=2000)


@router.post("/letters/generate", response_model=LetterOut, status_code=201)
async def generate(
    body: GenerateIn,
    coders_id: UUID = Depends(require_identity),
    coders_user: UUID | None = Depends(optional_identity),
    session: AsyncSession = Depends(get_session),
) -> LetterOut:
    user = await upsert_local_user(session, coders_id)

    res = await session.execute(select(Profile).where(Profile.user_id == user.id))
    profile = res.scalar_one_or_none()
    profile_block = (
        profile.content
        if profile
        else "(아직 경력 정리본이 없음 — 일반적인 모범 답안 수준으로 작성하되, "
        "경험이 필요한 자리는 [대괄호] 플레이스홀더로 남길 것)"
    )

    answer = await complete(
        system=WRITE_SYSTEM,
        prompt=write_prompt(profile_block, body.job_posting, body.question),
        coders_user=coders_user,
        max_tokens=3000,
    )

    c = CoverLetter(
        owner_id=user.id,
        company=body.company.strip(),
        position=body.position.strip(),
        job_posting=body.job_posting.strip(),
        question=body.question.strip(),
        answer=answer,
    )
    session.add(c)
    await session.flush()
    await session.refresh(c)
    return _to_out(c)


@router.get("/letters", response_model=list[LetterOut])
async def list_letters(
    coders_id: UUID = Depends(require_identity),
    session: AsyncSession = Depends(get_session),
) -> list[LetterOut]:
    user = await upsert_local_user(session, coders_id)
    res = await session.execute(
        select(CoverLetter)
        .where(CoverLetter.owner_id == user.id)
        .order_by(desc(CoverLetter.created_at))
    )
    return [_to_out(c) for c in res.scalars().all()]


@router.get("/letters/{letter_id}", response_model=LetterOut)
async def get_letter(
    letter_id: UUID,
    coders_id: UUID = Depends(require_identity),
    session: AsyncSession = Depends(get_session),
) -> LetterOut:
    user = await upsert_local_user(session, coders_id)
    res = await session.execute(
        select(CoverLetter).where(
            CoverLetter.id == letter_id, CoverLetter.owner_id == user.id
        )
    )
    c = res.scalar_one_or_none()
    if c is None:
        raise HTTPException(404, "letter not found")
    return _to_out(c)


@router.delete("/letters/{letter_id}", status_code=204)
async def delete_letter(
    letter_id: UUID,
    coders_id: UUID = Depends(require_identity),
    session: AsyncSession = Depends(get_session),
) -> None:
    user = await upsert_local_user(session, coders_id)
    res = await session.execute(
        delete(CoverLetter)
        .where(CoverLetter.id == letter_id, CoverLetter.owner_id == user.id)
        .returning(CoverLetter.id)
    )
    if res.scalar_one_or_none() is None:
        raise HTTPException(404, "letter not found")
