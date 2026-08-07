import enum
import uuid
from datetime import date
from typing import TYPE_CHECKING
from sqlalchemy import Boolean, Date, Enum as SQLEnum, ForeignKey, String, text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.academic.department import Department
    from alembic.schema.academic.timetable import Timetable
    from alembic.schema.employee.employee_refresh_token import EmployeeRefreshToken
    from alembic.schema.employee.faculty_assignment import FacultyAssignment
    from alembic.schema.notification.notification import Notification


class EmploymentType(str, enum.Enum):
    FULL_TIME = "FULL_TIME"
    PART_TIME = "PART_TIME"
    CONTRACT = "CONTRACT"
    ADJUNCT = "ADJUNCT"


class Employee(Base, BaseMixin):
    __tablename__ = "employees"

    # Authentication & Credentials
    user_name: Mapped[str] = mapped_column(
        String(50), unique=True, index=True, nullable=False
    )
    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, server_default=text("true"), nullable=False, index=True
    )
    is_verified: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default=text("false"), nullable=False
    )

    # Employee Profile Details
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    phone_number: Mapped[str | None] = mapped_column(String(20), nullable=True)
    employee_code: Mapped[str] = mapped_column(
        String(50), unique=True, index=True, nullable=False
    )
    department_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("departments.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    designation: Mapped[str] = mapped_column(String(100), nullable=False)
    joining_date: Mapped[date] = mapped_column(Date, nullable=False)
    employment_type: Mapped[EmploymentType] = mapped_column(
        SQLEnum(EmploymentType, name="employment_type_enum", create_type=True),
        nullable=False,
        default=EmploymentType.FULL_TIME,
    )
    is_faculty: Mapped[bool] = mapped_column(
        Boolean, default=True, server_default=text("true"), nullable=False, index=True
    )

    # Relationships
    refresh_tokens: Mapped[list["EmployeeRefreshToken"]] = relationship(
        "EmployeeRefreshToken", back_populates="employee", cascade="all, delete-orphan"
    )
    department: Mapped["Department"] = relationship(
        "Department", back_populates="employees"
    )
    faculty_assignments: Mapped[list["FacultyAssignment"]] = relationship(
        "FacultyAssignment", back_populates="employee", cascade="all, delete-orphan"
    )
    timetables: Mapped[list["Timetable"]] = relationship(
        "Timetable", back_populates="faculty", cascade="all, delete-orphan"
    )
    notifications: Mapped[list["Notification"]] = relationship(
        "Notification", back_populates="employee", cascade="all, delete-orphan"
    )
