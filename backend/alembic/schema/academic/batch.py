import uuid
import uuid_extension
from typing import List, TYPE_CHECKING
from sqlalchemy import String, ForeignKey, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base

if TYPE_CHECKING:
    from .program import Program
    from .academic_year import AcademicYear
    from .section import Section


class Batch(Base):
    __tablename__ = "batches"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    name: Mapped[str] = mapped_column(String(100), index=True)  # e.g., B.Tech CSE 2024 Batch
    program_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("programs.id", ondelete="RESTRICT"), index=True)
    academic_year_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("academic_years.id", ondelete="RESTRICT"), index=True)

    # Relationships
    program: Mapped["Program"] = relationship(back_populates="batches")
    academic_year: Mapped["AcademicYear"] = relationship(back_populates="batches")
    sections: Mapped[List["Section"]] = relationship(back_populates="batch", cascade="all, delete-orphan")
