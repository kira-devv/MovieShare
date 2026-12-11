from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.dialects.postgresql import insert
from app.models import Friends, Message
from sqlalchemy import select, or_, and_, delete


# Inserts a message and returns the saved row.
async def save_message(db: AsyncSession, sender_id: str, receiver_id: str, msg: str):
    message = Message(sender_id=sender_id, receiver_id=receiver_id, content=msg)
    db.add(message)
    await db.commit()
    await db.refresh(message)
    return message


# Returns one page of a conversation in chronological order.
async def get_conversation_page(db: AsyncSession, user_a: str, user_b: str, before: int | None, limit: int):
    stmt = select(Message).where(
        or_(
            and_(Message.sender_id == user_a, Message.receiver_id == user_b),
            and_(Message.sender_id == user_b, Message.receiver_id == user_a),
        )
    )
    if before is not None:
        stmt = stmt.where(Message.id < before)
    stmt = stmt.order_by(Message.id.desc()).limit(limit + 1)
    result = await db.execute(stmt)
    rows = result.scalars().all()
    has_more = len(rows) > limit
    return list(reversed(rows[:limit])), has_more


# Adds a friendship in both directions.
async def add_friendship(db: AsyncSession, user_a: str, user_b: str):
    stmt = insert(Friends).values(
        [
            {"username": user_a, "friend_username": user_b},
            {"username": user_b, "friend_username": user_a},
        ]
    ).on_conflict_do_nothing(
        index_elements=[Friends.username, Friends.friend_username]
    )
    await db.execute(stmt)
    await db.commit()

# Removes a friendship in both directions.
async def remove_friendship(db: AsyncSession, user_a: str, user_b: str):
    stmt = delete(Friends).where(
        or_(
            and_(Friends.username == user_a, Friends.friend_username == user_b),
            and_(Friends.username == user_b, Friends.friend_username == user_a),
        )
    )
    await db.execute(stmt)
    await db.commit()


# Returns a user's friend usernames.
async def get_friends(db: AsyncSession, username: str):
    result = await db.execute(
        select(Friends.friend_username).where(Friends.username == username)
    )
    return result.scalars().all()


# Reports whether two users are friends.
async def are_friends(db: AsyncSession, user_a: str, user_b: str) -> bool:
    result = await db.execute(
        select(Friends).where(
            and_(Friends.username == user_a, Friends.friend_username == user_b)
        )
    )
    return result.scalar_one_or_none() is not None
