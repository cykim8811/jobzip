"""이력 정리(profile) 엔드포인트.

GET  /api/profile          — 저장된 경력 정리본(없으면 null).
POST /api/profile/organize — 자료함 전체를 Claude로 합성해서 저장 후 반환.
"""

from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import desc, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.identity import optional_identity, require_identity
from app.core.llm import complete
from app.models import Material, Profile
from app.prompts import ORGANIZE_SYSTEM, organize_prompt
from app.routes.users import upsert_local_user

router = APIRouter(prefix="/api", tags=["profile"])

_KIND_LABEL = {"experience": "경험 메모", "cover_letter": "예전 자소서"}


class ProfileOut(BaseModel):
    content: str
    source_count: int
    updated_at: str


@router.get("/profile", response_model=ProfileOut | None)
async def get_profile(
    coders_id: UUID = Depends(require_identity),
    session: AsyncSession = Depends(get_session),
) -> ProfileOut | None:
    user = await upsert_local_user(session, coders_id)
    res = await session.execute(select(Profile).where(Profile.user_id == user.id))
    p = res.scalar_one_or_none()
    if p is None:
        return None
    return ProfileOut(
        content=p.content,
        source_count=p.source_count,
        updated_at=p.updated_at.isoformat(),
    )


def _materials_block(materials: list[Material]) -> str:
    chunks: list[str] = []
    for i, m in enumerate(materials, 1):
        label = _KIND_LABEL.get(m.kind, m.kind)
        head = f"### 자료 {i} · {label}"
        if m.title:
            head += f" · {m.title}"
        chunks.append(f"{head}\n{m.content}")
    return "\n\n".join(chunks)


@router.post("/profile/organize", response_model=ProfileOut)
async def organize(
    coders_id: UUID = Depends(require_identity),
    coders_user: UUID | None = Depends(optional_identity),
    session: AsyncSession = Depends(get_session),
) -> ProfileOut:
    user = await upsert_local_user(session, coders_id)
    res = await session.execute(
        select(Material)
        .where(Material.owner_id == user.id)
        .order_by(desc(Material.created_at))
    )
    materials = list(res.scalars().all())
    if not materials:
        raise HTTPException(400, "자료함에 경험이나 자소서를 먼저 추가해 주세요.")

    content = await complete(
        system=ORGANIZE_SYSTEM,
        prompt=organize_prompt(_materials_block(materials)),
        coders_user=coders_user,
        max_tokens=4000,
    )

    await session.execute(
        pg_insert(Profile)
        .values(user_id=user.id, content=content, source_count=len(materials))
        .on_conflict_do_update(
            index_elements=["user_id"],
            set_={"content": content, "source_count": len(materials)},
        )
    )
    res = await session.execute(select(Profile).where(Profile.user_id == user.id))
    p = res.scalar_one()
    return ProfileOut(
        content=p.content,
        source_count=p.source_count,
        updated_at=p.updated_at.isoformat(),
    )
