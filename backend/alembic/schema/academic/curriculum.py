import uuid
import uuid_extension
from typing import List, TYPE_CHECKING
from sqlalchemy import String, ForeignKey, Table, Column, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base

if TYPE_CHECKING:
    from .program import Program
    from .academic_year import AcademicYear
    from .subject import Subject

# Association table linking Curriculum, Subject, and Semester
curriculum_subjects = Table(
    "curriculum_subjects",
    Base.metadata,
    Column("curriculum_id", ForeignKey("curriculums.id", ondelete="CASCADE"), primary_key=True),
    Column("subject_id", ForeignKey("subjects.id", ondelete="CASCADE"), primary_key=True),
    Column("semester_id", ForeignKey("semesters.id", ondelete="RESTRICT"), primary_key=True),
)


class Curriculum(Base):
    __tablename__ = "curriculums"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    name: Mapped[str] = mapped_column(String(100), index=True)  # e.g., B.Tech CSE Curriculum 2024
    program_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("programs.id", ondelete="RESTRICT"), index=True)
    academic_year_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("academic_years.id", ondelete="RESTRICT"), index=True)

    # Relationships
    program: Mapped["Program"] = relationship(back_populates="curriculums")
    academic_year: Mapped["AcademicYear"] = relationship(back_populates="curriculums")
    subjects: Mapped[List["Subject"]] = relationship(
        secondary=curriculum_subjects, back_populates="curriculums"
    )
