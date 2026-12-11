from sqlalchemy import Column, Integer, String, DateTime, UniqueConstraint, Index, func
from app.database import Base


# Chat message records with a conversation index.
class Message(Base):
    __tablename__ = "messages"
    __table_args__ = (
        Index("ix_messages_conversation", "sender_id", "receiver_id", "id"),
    )

    id = Column(Integer, primary_key=True)
    sender_id = Column(String, nullable=False)
    receiver_id = Column(String, nullable=False)
    content = Column(String, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

# Friendship links between users.
class Friends(Base):
    __tablename__ = "friends"
    __table_args__ = (UniqueConstraint("username", "friend_username"),)

    id = Column(Integer, primary_key=True)
    username = Column(String, nullable=False)
    friend_username = Column(String, nullable=False)
