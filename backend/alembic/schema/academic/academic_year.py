from datetime import date
from typing import TYPE_CHECKING
from sqlalchemy import Boolean, CheckConstraint, Date, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.class_ import Class
    from alembic.schema.academic.timetable import Timetable
    from alembic.schema.employee.faculty_assignment import FacultyAssignment
    from alembic.schema.examination.exam import Exam
    from alembic.schema.student.enrollment import StudentEnrollment


class AcademicYear(Base, BaseMixin):
    __tablename__ = "academic_years"
    __table_args__ = (
        CheckConstraint("end_date > start_date", name="check_academic_year_dates"),
    )

    name: Mapped[str] = mapped_column(
        String(50), unique=True, index=True, nullable=False
    )
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date] = mapped_column(Date, nullable=False)
    is_current: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default=text("false"), nullable=False, index=True
    )

    # Relationships
    enrollments: Mapped[list["StudentEnrollment"]] = relationship(
        "StudentEnrollment", back_populates="academic_year"
    )
    classes: Mapped[list["Class"]] = relationship(
        "Class", back_populates="academic_year"
    )
    faculty_assignments: Mapped[list["FacultyAssignment"]] = relationship(
        "FacultyAssignment", back_populates="academic_year"
    )
    timetables: Mapped[list["Timetable"]] = relationship(
        "Timetable", back_populates="academic_year"
    )
    exams: Mapped[list["Exam"]] = relationship(
        "Exam", back_populates="academic_year"
    )
