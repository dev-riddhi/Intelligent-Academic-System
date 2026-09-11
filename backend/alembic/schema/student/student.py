import enum
import uuid
from datetime import date
from typing import TYPE_CHECKING
from sqlalchemy import Boolean, Date, Enum as SQLEnum, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.student.student_attendance import Attendance
    from alembic.schema.examination.exam_result import ExamResult
    from alembic.schema.finance.fee_payment import FeePayment
    from alembic.schema.notification.notification import Notification
    from alembic.schema.student.enrollment import StudentEnrollment
    from alembic.schema.student.student_refresh_token import StudentRefreshToken


class GenderEnum(str, enum.Enum):
    MALE = "MALE"
    FEMALE = "FEMALE"
    OTHER = "OTHER"


class Student(Base, BaseMixin):
    __tablename__ = "students"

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

    # Student Profile Details
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    phone_number: Mapped[str | None] = mapped_column(String(20), nullable=True)
    student_code: Mapped[str] = mapped_column(
        String(50), unique=True, index=True, nullable=False
    )
    roll_number: Mapped[str] = mapped_column(
        String(50), unique=True, index=True, nullable=False
    )
    date_of_birth: Mapped[date] = mapped_column(Date, nullable=False)
    gender: Mapped[GenderEnum] = mapped_column(
        SQLEnum(GenderEnum, name="gender_enum", create_type=True),
        nullable=False,
    )
    blood_group: Mapped[str | None] = mapped_column(String(10), nullable=True)
    guardian_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    guardian_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Relationships
    refresh_tokens: Mapped[list["StudentRefreshToken"]] = relationship(
        "StudentRefreshToken", back_populates="student", cascade="all, delete-orphan"
    )
    enrollments: Mapped[list["StudentEnrollment"]] = relationship(
        "StudentEnrollment", back_populates="student", cascade="all, delete-orphan"
    )
    attendance_records: Mapped[list["Attendance"]] = relationship(
        "Attendance", back_populates="student", cascade="all, delete-orphan"
    )
    exam_results: Mapped[list["ExamResult"]] = relationship(
        "ExamResult", back_populates="student", cascade="all, delete-orphan"
    )
    fee_payments: Mapped[list["FeePayment"]] = relationship(
        "FeePayment", back_populates="student", cascade="all, delete-orphan"
    )
    notifications: Mapped[list["Notification"]] = relationship(
        "Notification", back_populates="student", cascade="all, delete-orphan"
    )
