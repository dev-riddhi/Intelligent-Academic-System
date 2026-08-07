from sqlalchemy import Table, Column, ForeignKey
from alembic.schema.base import Base

subject_prerequisites = Table(
    "subject_prerequisites",
    Base.metadata,
    Column("subject_id", ForeignKey("subjects.id", ondelete="CASCADE"), primary_key=True),
    Column("prerequisite_id", ForeignKey("subjects.id", ondelete="CASCADE"), primary_key=True),
)
