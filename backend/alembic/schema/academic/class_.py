import uuid
from typing import TYPE_CHECKING
from sqlalchemy import CheckConstraint, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.academic_year import AcademicYear
    from alembic.schema.academic.program import Program
    from alembic.schema.academic.timetable import Timetable
    from alembic.schema.attendance.attendance import Attendance
    from alembic.schema.employee.faculty_assignment import FacultyAssignment
    from alembic.schema.student.enrollment import StudentEnrollment


class Class(Base, BaseMixin):
    __tablename__ = "classes"
    __table_args__ = (
        UniqueConstraint(
            "program_id",
            "academic_year_id",
            "semester",
            "section",
            name="uq_class_program_year_sem_sec",
        ),
        CheckConstraint("semester > 0", name="check_positive_semester"),
    )

    program_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("programs.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    academic_year_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("academic_years.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    semester: Mapped[int] = mapped_column(Integer, nullable=False)
    section: Mapped[str] = mapped_column(String(10), nullable=False)

    # Relationships
    program: Mapped["Program"] = relationship("Program", back_populates="classes")
    academic_year: Mapped["AcademicYear"] = relationship(
        "AcademicYear", back_populates="classes"
    )
    enrollments: Mapped[list["StudentEnrollment"]] = relationship(
        "StudentEnrollment", back_populates="class_"
    )
    faculty_assignments: Mapped[list["FacultyAssignment"]] = relationship(
        "FacultyAssignment", back_populates="class_"
    )
    timetables: Mapped[list["Timetable"]] = relationship(
        "Timetable", back_populates="class_"
    )
    attendance_records: Mapped[list["Attendance"]] = relationship(
        "Attendance", back_populates="class_"
    )
