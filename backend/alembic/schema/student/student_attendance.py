import enum
import uuid
from datetime import date as SDate
from typing import TYPE_CHECKING
from sqlalchemy import Date, Enum as SQLEnum, ForeignKey, Index, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.class_ import Class
    from alembic.schema.academic.subject import Subject
    from alembic.schema.academic.timetable import Timetable
    from alembic.schema.student.student import Student


class AttendanceStatus(str, enum.Enum):
    PRESENT = "PRESENT"
    ABSENT = "ABSENT"
    LATE = "LATE"
    EXCUSED = "EXCUSED"


class Attendance(Base, BaseMixin):
    __tablename__ = "attendance"
    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "subject_id",
            "date",
            "timetable_id",
            name="uq_student_subject_date_timetable",
        ),
        Index("idx_attendance_date_status", "date", "status"),
    )

    student_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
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
    timetable_id: Mapped[uuid.UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("timetables.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    date: Mapped[SDate] = mapped_column(Date, nullable=False, index=True)
    status: Mapped[AttendanceStatus] = mapped_column(
        SQLEnum(AttendanceStatus, name="attendance_status_enum", create_type=True),
        nullable=False,
    )
    remarks: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # Relationships
    student: Mapped["Student"] = relationship(
        "Student", back_populates="attendance_records"
    )
    class_: Mapped["Class"] = relationship(
        "Class", back_populates="attendance_records"
    )
    subject: Mapped["Subject"] = relationship(
        "Subject", back_populates="attendance_records"
    )
    timetable: Mapped["Timetable | None"] = relationship(
        "Timetable", back_populates="attendance_records"
    )
