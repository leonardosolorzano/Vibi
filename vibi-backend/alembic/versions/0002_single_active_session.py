"""Ensure a single active focus session per user.

Revision ID: 0002_single_active_session
Revises: 0001_initial
"""
from alembic import op
import sqlalchemy as sa

revision = "0002_single_active_session"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Older data may contain more than one active session per user. Close the
    # older duplicates as partial blocks before enforcing the rule in the DB.
    op.execute(
        """
        WITH ranked AS (
            SELECT id,
                   ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY started_at DESC) AS position
            FROM focus_sessions
            WHERE status = 'active'
        )
        UPDATE focus_sessions AS session
        SET status = 'partial',
            ended_at = NOW(),
            actual_minutes = GREATEST(
                0,
                ROUND(EXTRACT(EPOCH FROM (NOW() - session.started_at)) / 60)::int
            )
        FROM ranked
        WHERE session.id = ranked.id
          AND ranked.position > 1
        """
    )
    op.create_index(
        "uq_focus_sessions_one_active_per_user",
        "focus_sessions",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("status = 'active'"),
    )


def downgrade() -> None:
    op.drop_index(
        "uq_focus_sessions_one_active_per_user",
        table_name="focus_sessions",
    )
