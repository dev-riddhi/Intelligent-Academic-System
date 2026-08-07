import enum
import uuid
from datetime import date
from typing import TYPE_CHECKING
from sqlalchemy import CheckConstraint, Date, Enum as SQLEnum, ForeignKey, Numeric, String
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.academic_year import AcademicYear
    from alembic.schema.academic.subject import Subject
    from alembic.schema.examination.exam_result import ExamResult


class ExamType(str, enum.Enum):
    MIDTERM = "MIDTERM"
    FINAL = "FINAL"
    QUIZ = "QUIZ"
    ASSIGNMENT = "ASSIGNMENT"
    PRACTICAL = "PRACTICAL"


class Exam(Base, BaseMixin):
    __tablename__ = "exams"
    __table_args__ = (
        CheckConstraint(
            "passing_marks <= total_marks", name="check_exam_passing_marks"
        ),
        CheckConstraint(
            "total_marks > 0", name="check_exam_total_marks_positive"
        ),
    )

    subject_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("subjects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    academic_year_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("academic_years.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    exam_type: Mapped[ExamType] = mapped_column(
        SQLEnum(ExamType, name="exam_type_enum", create_type=True),
        nullable=False,
    )
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    total_marks: Mapped[float] = mapped_column(Numeric(5, 2), nullable=False)
    passing_marks: Mapped[float] = mapped_column(Numeric(5, 2), nullable=False)

    # Relationships
    subject: Mapped["Subject"] = relationship("Subject", back_populates="exams")
    academic_year: Mapped["AcademicYear"] = relationship(
        "AcademicYear", back_populates="exams"
    )
    exam_results: Mapped[list["ExamResult"]] = relationship(
        "ExamResult", back_populates="exam", cascade="all, delete-orphan"
    )
