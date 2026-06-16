"""자료함(materials) 엔드포인트.

경험·예전 자소서 원자료의 CRUD. 모두 로그인한 본인 것만 다룬다.
플랫폼 게이트가 익명 POST/DELETE 를 이미 막지만(§2), 본인 소유 확인은
앱에서 직접 한다(defense-in-depth + 로컬 dev).
"""

from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import delete, desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.identity import require_identity
from app.models import MATERIAL_KINDS, Material
from app.routes.users import upsert_local_user

router = APIRouter(prefix="/api", tags=["materials"])


class MaterialOut(BaseModel):
    id: str
    kind: str
    title: str
    content: str
    created_at: str


def _to_out(m: Material) -> MaterialOut:
    return MaterialOut(
        id=str(m.id),
        kind=m.kind,
        title=m.title,
        content=m.content,
        created_at=m.created_at.isoformat(),
    )


@router.get("/materials", response_model=list[MaterialOut])
async def list_materials(
    coders_id: UUID = Depends(require_identity),
    session: AsyncSession = Depends(get_session),
) -> list[MaterialOut]:
    user = await upsert_local_user(session, coders_id)
    res = await session.execute(
        select(Material)
        .where(Material.owner_id == user.id)
        .order_by(desc(Material.created_at))
    )
    return [_to_out(m) for m in res.scalars().all()]


class MaterialIn(BaseModel):
    kind: str = Field(default="experience")
    title: str = Field(default="", max_length=200)
    content: str = Field(min_length=1, max_length=20000)


@router.post("/materials", response_model=MaterialOut, status_code=201)
async def create_material(
    body: MaterialIn,
    coders_id: UUID = Depends(require_identity),
    session: AsyncSession = Depends(get_session),
) -> MaterialOut:
    kind = body.kind if body.kind in MATERIAL_KINDS else "experience"
    user = await upsert_local_user(session, coders_id)
    m = Material(
        owner_id=user.id,
        kind=kind,
        title=body.title.strip(),
        content=body.content.strip(),
    )
    session.add(m)
    await session.flush()
    await session.refresh(m)
    return _to_out(m)


@router.delete("/materials/{material_id}", status_code=204)
async def delete_material(
    material_id: UUID,
    coders_id: UUID = Depends(require_identity),
    session: AsyncSession = Depends(get_session),
) -> None:
    user = await upsert_local_user(session, coders_id)
    res = await session.execute(
        delete(Material)
        .where(Material.id == material_id, Material.owner_id == user.id)
        .returning(Material.id)
    )
    if res.scalar_one_or_none() is None:
        raise HTTPException(404, "material not found")
