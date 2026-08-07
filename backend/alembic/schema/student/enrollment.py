import enum
import uuid
from datetime import date
from typing import TYPE_CHECKING
from sqlalchemy import Date, Enum as SQLEnum, ForeignKey, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.academic_year import AcademicYear
    from alembic.schema.academic.class_ import Class
    from alembic.schema.academic.program import Program
    from alembic.schema.student.student import Student


class EnrollmentStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    DROPPED = "DROPPED"
    SUSPENDED = "SUSPENDED"


class StudentEnrollment(Base, BaseMixin):
    __tablename__ = "student_enrollments"
    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "program_id",
            "academic_year_id",
            name="uq_student_program_year",
        ),
    )

    student_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    program_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("programs.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    academic_year_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("academic_years.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    class_id: Mapped[uuid.UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("classes.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    enrollment_date: Mapped[date] = mapped_column(
        Date, nullable=False, server_default=func.current_date()
    )
    status: Mapped[EnrollmentStatus] = mapped_column(
        SQLEnum(EnrollmentStatus, name="enrollment_status_enum", create_type=True),
        nullable=False,
        default=EnrollmentStatus.ACTIVE,
        index=True,
    )

    # Relationships
    student: Mapped["Student"] = relationship(
        "Student", back_populates="enrollments"
    )
    program: Mapped["Program"] = relationship(
        "Program", back_populates="enrollments"
    )
    academic_year: Mapped["AcademicYear"] = relationship(
        "AcademicYear", back_populates="enrollments"
    )
    class_: Mapped["Class | None"] = relationship(
        "Class", back_populates="enrollments"
    )
