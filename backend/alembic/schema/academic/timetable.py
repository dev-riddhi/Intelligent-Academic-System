import enum
import uuid
from datetime import time
from typing import TYPE_CHECKING
from sqlalchemy import CheckConstraint, Enum as SQLEnum, ForeignKey, Index, String, Time
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.academic_year import AcademicYear
    from alembic.schema.academic.class_ import Class
    from alembic.schema.academic.subject import Subject
    from alembic.schema.attendance.attendance import Attendance
    from alembic.schema.employee.employee import Employee


class DayOfWeek(str, enum.Enum):
    MONDAY = "MONDAY"
    TUESDAY = "TUESDAY"
    WEDNESDAY = "WEDNESDAY"
    THURSDAY = "THURSDAY"
    FRIDAY = "FRIDAY"
    SATURDAY = "SATURDAY"
    SUNDAY = "SUNDAY"


class Timetable(Base, BaseMixin):
    __tablename__ = "timetables"
    __table_args__ = (
        CheckConstraint("end_time > start_time", name="check_timetable_times"),
        Index("idx_timetable_class_day", "class_id", "day_of_week"),
    )

    class_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("classes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    subject_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("subjects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    faculty_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("employees.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    academic_year_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("academic_years.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    day_of_week: Mapped[DayOfWeek] = mapped_column(
        SQLEnum(DayOfWeek, name="day_of_week_enum", create_type=True),
        nullable=False,
    )
    start_time: Mapped[time] = mapped_column(Time, nullable=False)
    end_time: Mapped[time] = mapped_column(Time, nullable=False)
    room_number: Mapped[str | None] = mapped_column(String(50), nullable=True)

    # Relationships
    class_: Mapped["Class"] = relationship("Class", back_populates="timetables")
    subject: Mapped["Subject"] = relationship(
        "Subject", back_populates="timetables"
    )
    faculty: Mapped["Employee"] = relationship(
        "Employee", back_populates="timetables"
    )
    academic_year: Mapped["AcademicYear"] = relationship(
        "AcademicYear", back_populates="timetables"
    )
    attendance_records: Mapped[list["Attendance"]] = relationship(
        "Attendance", back_populates="timetable"
    )
