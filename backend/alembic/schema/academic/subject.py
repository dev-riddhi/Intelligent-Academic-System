import enum
import uuid
from typing import TYPE_CHECKING
from sqlalchemy import CheckConstraint, Enum as SQLEnum, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.department import Department
    from alembic.schema.academic.timetable import Timetable
    from alembic.schema.attendance.attendance import Attendance
    from alembic.schema.employee.faculty_assignment import FacultyAssignment
    from alembic.schema.examination.exam import Exam


class SubjectType(str, enum.Enum):
    THEORY = "THEORY"
    PRACTICAL = "PRACTICAL"
    LAB = "LAB"
    PROJECT = "PROJECT"


class Subject(Base, BaseMixin):
    __tablename__ = "subjects"
    __table_args__ = (
        CheckConstraint("credits >= 0", name="check_non_negative_credits"),
    )

    department_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("departments.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    code: Mapped[str] = mapped_column(
        String(20), unique=True, index=True, nullable=False
    )
    credits: Mapped[int] = mapped_column(Integer, nullable=False)
    subject_type: Mapped[SubjectType] = mapped_column(
        SQLEnum(SubjectType, name="subject_type_enum", create_type=True),
        nullable=False,
        default=SubjectType.THEORY,
    )

    # Relationships
    department: Mapped["Department"] = relationship(
        "Department", back_populates="subjects"
    )
    faculty_assignments: Mapped[list["FacultyAssignment"]] = relationship(
        "FacultyAssignment", back_populates="subject", cascade="all, delete-orphan"
    )
    timetables: Mapped[list["Timetable"]] = relationship(
        "Timetable", back_populates="subject", cascade="all, delete-orphan"
    )
    attendance_records: Mapped[list["Attendance"]] = relationship(
        "Attendance", back_populates="subject", cascade="all, delete-orphan"
    )
    exams: Mapped[list["Exam"]] = relationship(
        "Exam", back_populates="subject", cascade="all, delete-orphan"
    )
