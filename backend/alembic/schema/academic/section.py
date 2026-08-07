import uuid
import uuid_extension
from typing import TYPE_CHECKING
from sqlalchemy import String, ForeignKey, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from alembic.schema.base import Base

if TYPE_CHECKING:
    from .batch import Batch


class Section(Base):
    __tablename__ = "sections"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid_extension.uuid7)
    name: Mapped[str] = mapped_column(String(50), index=True)  # e.g., Section A
    batch_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("batches.id", ondelete="CASCADE"), index=True)

    # Relationships
    batch: Mapped["Batch"] = relationship(back_populates="sections")
