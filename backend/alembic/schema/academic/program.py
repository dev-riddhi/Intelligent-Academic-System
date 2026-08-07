import uuid
from typing import TYPE_CHECKING
from sqlalchemy import CheckConstraint, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.class_ import Class
    from alembic.schema.academic.department import Department
    from alembic.schema.student.enrollment import StudentEnrollment


class Program(Base, BaseMixin):
    __tablename__ = "programs"
    __table_args__ = (
        CheckConstraint(
            "duration_years > 0", name="check_positive_program_duration"
        ),
    )

    department_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("departments.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(
        String(100), unique=True, index=True, nullable=False
    )
    code: Mapped[str] = mapped_column(
        String(20), unique=True, index=True, nullable=False
    )
    duration_years: Mapped[int] = mapped_column(Integer, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships
    department: Mapped["Department"] = relationship(
        "Department", back_populates="programs"
    )
    classes: Mapped[list["Class"]] = relationship(
        "Class", back_populates="program", cascade="all, delete-orphan"
    )
    enrollments: Mapped[list["StudentEnrollment"]] = relationship(
        "StudentEnrollment", back_populates="program"
    )
