import uuid
import uuid_extension
from sqlalchemy import String, Integer, UUID
from sqlalchemy.orm import Mapped, mapped_column

from alembic.schema.base import Base


class Semester(Base):
    __tablename__ = "semesters"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    name: Mapped[str] = mapped_column(String(50), unique=True, index=True)  # e.g., Semester 1, Semester 2
    number: Mapped[int] = mapped_column(Integer, unique=True)  # e.g., 1, 2, 3...
