import uuid
import uuid_extension
from typing import TYPE_CHECKING
from sqlalchemy import String, Integer, ForeignKey, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base

if TYPE_CHECKING:
    from .department import Department
    from .program import Program


class Course(Base):
    __tablename__ = "courses"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    name: Mapped[str] = mapped_column(String(100), index=True)
    code: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    credits: Mapped[int] = mapped_column(Integer, default=3)
    department_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("departments.id", ondelete="RESTRICT"), index=True)
    program_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("programs.id", ondelete="RESTRICT"), index=True)

    # Relationships
    department: Mapped["Department"] = relationship(back_populates="courses")
    program: Mapped["Program"] = relationship(back_populates="courses")
