import asyncio
import time
from fastapi import (
    APIRouter,
    WebSocket,
    WebSocketDisconnect,
    Depends,
    HTTPException,
    Cookie,
    Request,
    Query,
)
import httpx
import re
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db, AsyncSessionLocal
from app import service
from app.auth import decode_token, decode_token_claims
from pydantic import BaseModel


router = APIRouter()


def validate_username(username: str):
    if not re.fullmatch(r"[A-Za-z0-9_]{4,20}", username):
        raise HTTPException(status_code=400, detail="Invalid username")


# Tracks active WebSocket connections per user.
class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, set[WebSocket]] = {}

    # Reports whether a user has an open socket.
    def is_online(self, username: str) -> bool:
        return username in self.active_connections

    # Accepts and registers a socket, reporting if it is the user's first.
    async def connect(self, username: str, websocket: WebSocket) -> bool:
        await websocket.accept()
        
        first_connection = username not in self.active_connections
        self.active_connections.setdefault(username, set()).add(websocket)
        return first_connection

    # Removes a socket, reporting if it was the user's last.
    def disconnect(self, username: str, websocket: WebSocket) -> bool:
        connections = self.active_connections.get(username, set())
        connections.discard(websocket)
        if not connections:
            self.active_connections.pop(username, None)
            return True
        return False

    # Sends a payload to all of a user's sockets.
    async def send_to_user(self, username: str, payload: dict):
        for ws in list(self.active_connections.get(username, set())):
            try:
                await ws.send_json(payload)
            except Exception:
                self.disconnect(username, ws)

    # Broadcasts a user's online status to their friends.
    async def broadcast_status(self, username: str, friends: list[str], online: bool):
        for friend in friends:
            await self.send_to_user(
                friend, {"kind": "status", "username": username, "online": online}
            )

    # Saves a message and delivers it to both users.
    async def send_private_message(self, from_username: str, to_username: str, message: str):
        async with AsyncSessionLocal() as db:
            saved_message = await service.save_message(db, from_username, to_username, message)
    
        payload = {
            "kind": "message",
            "id": saved_message.id,
            "from": from_username,
            "to": to_username,
            "content": message,
            "timestamp": saved_message.timestamp.isoformat(),
        }
    
        for username in (to_username, from_username):
            await self.send_to_user(username, payload)

    # Broadcasts a friendship event to a user.
    async def send_friend_update(self, username: str, kind: str, friend_username: str, initiator: str):
        payload = {"kind": kind, "username": friend_username, "initiator": initiator}
        await self.send_to_user(username, payload)


manager = ConnectionManager()


# Decodes the auth cookie and returns the username.
def get_current_user(auth_token: str | None = Cookie(default=None)) -> str:
    if not auth_token:
        raise HTTPException(401, "Not logged in")
    try:
        return decode_token(auth_token)
    except Exception:
        raise HTTPException(401, "Invalid token")


@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    auth_token = websocket.cookies.get("auth_token")
    if not auth_token:
        await websocket.accept()
        await websocket.close(code=4001)
        return
    try:
        current_user, exp = decode_token_claims(auth_token)
    except Exception:
        await websocket.accept()
        await websocket.close(code=4001)
        return

    async with AsyncSessionLocal() as db:
        friends = await service.get_friends(db, current_user)

    if time.time() >= exp:
        await websocket.accept()
        await websocket.close(code=4001)
        return

    first_connection = await manager.connect(current_user, websocket)

    online = []
    for friend in friends:
        if manager.is_online(friend):
            online.append(friend)
        
    try:
        await websocket.send_json({"kind": "online_list", "usernames": online})

        if first_connection:
            await manager.broadcast_status(current_user, friends, True)

        while True:
            seconds_left = exp - time.time()
            if seconds_left <= 0:
                await websocket.close(code=4001)
                break

            try:
                data = await asyncio.wait_for(
                    websocket.receive_json(),
                    timeout=seconds_left,
                )
            except asyncio.TimeoutError:
                await websocket.close(code=4001)
                break
            except (ValueError, KeyError):
                await websocket.send_json({"kind": "error", "message": "Invalid message format"})
                continue

            if time.time() >= exp:
                await websocket.close(code=4001)
                break

            to_user = str(data.get("to", "")).strip() if isinstance(data, dict) else ""
            content = str(data.get("content", "")).strip() if isinstance(data, dict) else ""
            if not to_user or not content or len(content) > 1000:
                await websocket.send_json({"kind": "error", "message": "Message must be 1 to 1000 characters"})
                continue
            try:
                async with AsyncSessionLocal() as db:
                    allowed = await service.are_friends(db, current_user, to_user)
                if not allowed:
                    await websocket.send_json({"kind": "error", "message": "You can only message your friends"})
                    continue
                if time.time() >= exp:
                    await websocket.close(code=4001)
                    break
                await manager.send_private_message(current_user, to_user, content)
            except SQLAlchemyError:
                await websocket.send_json({
                    "kind": "error",
                    "message": "Chat is temporarily unavailable",
                })
                continue
    except WebSocketDisconnect:
        pass
    finally:
        last_connection = manager.disconnect(current_user, websocket)
        if last_connection:
            async with AsyncSessionLocal() as db:
                friends = await service.get_friends(db, current_user)
            await manager.broadcast_status(current_user, friends, False)


# Returns one page of messages shared with the other user.
@router.get("/chat/conversations/{other_user}/messages")
async def get_messages(
    other_user: str,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    before: int | None = Query(default=None, ge=-(2**31), le=2**31 - 1),
    limit: int = Query(default=10, ge=1, le=100),
):
    rows, has_more = await service.get_conversation_page(
        db, current_user, other_user, before, limit
    )
    response = [
        {
            "id": message.id,
            "sender_id": message.sender_id,
            "receiver_id": message.receiver_id,
            "content": message.content,
            "timestamp": message.timestamp.isoformat(),
        }
        for message in rows
    ]

    return {
        "messages": response,
        "oldest_id": rows[0].id if rows else None,
        "has_more": has_more,
    }


@router.get("/chat/friends")
async def list_friends(
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    friends = await service.get_friends(db, current_user)
    return {"friends": [{"username": u} for u in friends]}

# Request body carrying the friend's username.
class AddFriendIn(BaseModel):
    user_b: str

# Adds a friend after validating and verifying the user.
@router.post("/chat/friends/add")
async def add_friend_route(
    request: Request,
    friendship: AddFriendIn,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_b = friendship.user_b
    validate_username(user_b)

    if user_b == current_user:
        raise HTTPException(status_code=400, detail="You cannot add yourself")

    if await service.are_friends(db, current_user, user_b):
        raise HTTPException(status_code=409, detail="Already friends")

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"http://backend-profile:8080/api/profile/{user_b}",
                cookies=request.cookies,
            )
    except httpx.RequestError:
        raise HTTPException(status_code=502, detail="Profile service unreachable")

    if response.status_code in (400, 404):
        raise HTTPException(status_code=404, detail="User is not registered")

    if response.status_code != 200:
        raise HTTPException(status_code=502, detail="Could not verify user")

    await service.add_friendship(db, current_user, user_b)
    await manager.send_friend_update(current_user, "friend_added", user_b, current_user)
    await manager.send_friend_update(user_b, "friend_added", current_user, current_user)
    await manager.send_to_user(
        current_user,
        {"kind": "status", "username": user_b, "online": manager.is_online(user_b)},
    )
    await manager.send_to_user(
        user_b,
        {"kind": "status", "username": current_user, "online": manager.is_online(current_user)},
    )
    return {"status": "ok"}

# Removes a friendship and the shared conversation.
@router.post("/chat/friends/delete")
async def delete_friend_route(
    friendship: AddFriendIn,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    user_b = friendship.user_b
    if not user_b:
        raise HTTPException(status_code=400, detail="Username required")
    validate_username(user_b)
    if user_b == current_user:
        raise HTTPException(status_code=400, detail="You cannot delete yourself")
    
    if not await service.are_friends(db, current_user, user_b):
        raise HTTPException(status_code=409, detail="You are not friends")
    
    await service.remove_friendship(db, current_user, user_b)
    # await service.delete_conversation(db, current_user, user_b)
    await manager.send_friend_update(current_user, "friend_removed", user_b, current_user)
    await manager.send_friend_update(friendship.user_b, "friend_removed", current_user, current_user)
    return {"status": "ok"}



# Reports whether the user is friends with another.
@router.post("/chat/friends/check")
async def friends_check(
    user_b: str,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    validate_username(user_b)
    is_friend = await service.are_friends(db, current_user, user_b)
    return {"is_friend": is_friend}
