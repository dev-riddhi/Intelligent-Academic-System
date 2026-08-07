import uuid
import uuid_extension
from datetime import date
from typing import TYPE_CHECKING
from sqlalchemy import String, ForeignKey, Date, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base

if TYPE_CHECKING:
    from .student import Student
    from ..academic.program import Program
    from ..academic.academic_year import AcademicYear


class StudentEnrollment(Base):
    __tablename__ = "student_enrollments"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    program_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("programs.id", ondelete="RESTRICT"), index=True)
    academic_year_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("academic_years.id", ondelete="RESTRICT"), index=True)
    enrollment_date: Mapped[date] = mapped_column(Date, default=date.today)
    status: Mapped[str] = mapped_column(String(50), default="active")  # active, completed, dropped, suspended

    # Relationships
    student: Mapped["Student"] = relationship(back_populates="enrollments")
    program: Mapped["Program"] = relationship()
    academic_year: Mapped["AcademicYear"] = relationship()
