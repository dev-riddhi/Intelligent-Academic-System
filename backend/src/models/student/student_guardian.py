import uuid
import uuid_extension
from typing import TYPE_CHECKING
from sqlalchemy import String, ForeignKey, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ...database import Base

if TYPE_CHECKING:
    from .student import Student


class StudentGuardian(Base):
    __tablename__ = "student_guardians"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    mother_name: Mapped[str] = mapped_column(String(100),nullable=True)
    father_name: Mapped[str] = mapped_column(String(100),nullable=True)
    mother_phone: Mapped[str] = mapped_column(String(100),nullable=True)
    father_phone: Mapped[str] = mapped_column(String(100),nullable=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    occupation: Mapped[str | None] = mapped_column(String(100), nullable=True)

    # Relationships
    student: Mapped["Student"] = relationship(back_populates="guardians")
