import uuid
from datetime import datetime

import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class User(Base):
    """App-local user, keyed on the platform's coders_id.

    coders.kr already knows who this visitor is (they signed in via
    `mcp.coders.kr/sso/login`); we keep a row in our own DB the first
    time we see them so app-local data can FK against a stable local UUID.
    """

    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        sa.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    coders_id: Mapped[uuid.UUID] = mapped_column(
        sa.UUID(as_uuid=True), unique=True, nullable=False, index=True
    )
    display_name: Mapped[str] = mapped_column(sa.String(64), nullable=False)
    first_seen_at: Mapped[datetime] = mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now()
    )
    last_seen_at: Mapped[datetime] = mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()
    )

    materials: Mapped[list["Material"]] = relationship(
        back_populates="owner", cascade="all, delete-orphan"
    )
    cover_letters: Mapped[list["CoverLetter"]] = relationship(
        back_populates="owner", cascade="all, delete-orphan"
    )


# kind 값: 사용자가 때려넣는 원자료의 종류.
MATERIAL_KINDS = ("experience", "cover_letter")


class Material(Base):
    """사용자가 그대로 붙여넣는 원자료 한 덩어리.

    경험(프로젝트/활동/수상/직무경험)이든 예전에 쓴 자소서든, 가공하지 않은
    텍스트를 그대로 보관한다. 이력 정리(Profile)와 자소서 작성의 재료가 된다.
    """

    __tablename__ = "materials"

    id: Mapped[uuid.UUID] = mapped_column(
        sa.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    owner_id: Mapped[uuid.UUID] = mapped_column(
        sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # "experience" | "cover_letter"
    kind: Mapped[str] = mapped_column(sa.String(32), nullable=False)
    title: Mapped[str] = mapped_column(sa.String(200), nullable=False, default="")
    content: Mapped[str] = mapped_column(sa.Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), index=True
    )

    owner: Mapped[User] = relationship(back_populates="materials")


class Profile(Base):
    """자료 전체를 Claude가 합성한 '경력 정리본'. 사용자당 하나.

    content 는 마크다운. organize 를 다시 호출하면 통째로 갱신된다.
    """

    __tablename__ = "profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    content: Mapped[str] = mapped_column(sa.Text, nullable=False)
    # 합성 당시 반영한 원자료 개수 — UI에서 "n개 자료 기준" 표시용.
    source_count: Mapped[int] = mapped_column(sa.Integer, nullable=False, default=0)
    updated_at: Mapped[datetime] = mapped_column(
        sa.DateTime(timezone=True),
        server_default=sa.func.now(),
        onupdate=sa.func.now(),
    )


class CoverLetter(Base):
    """채용공고 + 문항으로 생성한 맞춤 자소서 초안."""

    __tablename__ = "cover_letters"

    id: Mapped[uuid.UUID] = mapped_column(
        sa.UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    owner_id: Mapped[uuid.UUID] = mapped_column(
        sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    company: Mapped[str] = mapped_column(sa.String(200), nullable=False, default="")
    position: Mapped[str] = mapped_column(sa.String(200), nullable=False, default="")
    job_posting: Mapped[str] = mapped_column(sa.Text, nullable=False, default="")
    question: Mapped[str] = mapped_column(sa.Text, nullable=False)
    answer: Mapped[str] = mapped_column(sa.Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        sa.DateTime(timezone=True), server_default=sa.func.now(), index=True
    )

    owner: Mapped[User] = relationship(back_populates="cover_letters")
