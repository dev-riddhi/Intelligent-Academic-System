from typing import TYPE_CHECKING
from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.program import Program
    from alembic.schema.academic.subject import Subject
    from alembic.schema.employee.employee import Employee


class Department(Base, BaseMixin):
    __tablename__ = "departments"

    name: Mapped[str] = mapped_column(
        String(100), unique=True, index=True, nullable=False
    )
    code: Mapped[str] = mapped_column(
        String(20), unique=True, index=True, nullable=False
    )
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships
    programs: Mapped[list["Program"]] = relationship(
        "Program", back_populates="department", cascade="all, delete-orphan"
    )
    employees: Mapped[list["Employee"]] = relationship(
        "Employee", back_populates="department"
    )
    subjects: Mapped[list["Subject"]] = relationship(
        "Subject", back_populates="department", cascade="all, delete-orphan"
    )
