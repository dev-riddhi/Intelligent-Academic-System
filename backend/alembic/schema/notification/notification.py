import enum
import uuid
from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Index,
    String,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base
from alembic.schema.mixins import BaseMixin

if TYPE_CHECKING:
    from alembic.schema.employee.employee import Employee
    from alembic.schema.student.student import Student


class NotificationType(str, enum.Enum):
    INFO = "INFO"
    WARNING = "WARNING"
    ALERT = "ALERT"
    SYSTEM = "SYSTEM"
    ACADEMIC = "ACADEMIC"
    FEE = "FEE"


class Notification(Base, BaseMixin):
    __tablename__ = "notifications"
    __table_args__ = (
        Index("idx_notification_student_read", "student_id", "is_read"),
        Index("idx_notification_employee_read", "employee_id", "is_read"),
    )

    student_id: Mapped[uuid.UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("students.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    employee_id: Mapped[uuid.UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("employees.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    type: Mapped[NotificationType] = mapped_column(
        SQLEnum(NotificationType, name="notification_type_enum", create_type=True),
        nullable=False,
        default=NotificationType.INFO,
    )
    is_read: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default=text("false"), nullable=False, index=True
    )
    read_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    student: Mapped["Student | None"] = relationship(
        "Student", back_populates="notifications"
    )
    employee: Mapped["Employee | None"] = relationship(
        "Employee", back_populates="notifications"
    )
