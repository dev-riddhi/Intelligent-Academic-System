import uuid
from typing import TYPE_CHECKING
from sqlalchemy import Boolean, ForeignKey, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.academic_year import AcademicYear
    from alembic.schema.academic.class_ import Class
    from alembic.schema.academic.subject import Subject
    from alembic.schema.employee.employee import Employee


class FacultyAssignment(Base, BaseMixin):
    __tablename__ = "faculty_assignments"
    __table_args__ = (
        UniqueConstraint(
            "employee_id",
            "subject_id",
            "class_id",
            "academic_year_id",
            name="uq_faculty_subject_class_year",
        ),
    )

    employee_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("employees.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    subject_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("subjects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    class_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("classes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    academic_year_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("academic_years.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    is_primary: Mapped[bool] = mapped_column(
        Boolean, default=True, server_default=text("true"), nullable=False
    )

    # Relationships
    employee: Mapped["Employee"] = relationship(
        "Employee", back_populates="faculty_assignments"
    )
    subject: Mapped["Subject"] = relationship(
        "Subject", back_populates="faculty_assignments"
    )
    class_: Mapped["Class"] = relationship(
        "Class", back_populates="faculty_assignments"
    )
    academic_year: Mapped["AcademicYear"] = relationship(
        "AcademicYear", back_populates="faculty_assignments"
    )
