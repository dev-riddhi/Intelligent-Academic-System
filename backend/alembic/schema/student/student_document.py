import uuid
import uuid_extension
from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import String, ForeignKey, DateTime, func, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base

if TYPE_CHECKING:
    from .student import Student


class StudentDocument(Base):
    __tablename__ = "student_documents"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    student_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("students.id", ondelete="CASCADE"), index=True)
    document_name: Mapped[str] = mapped_column(String(150))  # e.g., High School Certificate
    document_type: Mapped[str] = mapped_column(String(50))  # e.g., PDF, JPEG, PNG
    file_path: Mapped[str] = mapped_column(String(512))  # Storage location path
    uploaded_at: Mapped[datetime] = mapped_column(DateTime, default=func.now())

    # Relationships
    student: Mapped["Student"] = relationship(back_populates="documents")
