import os
import jwt

SECRET_KEY = os.environ["JWT_ACCESS_SECRET"]

# Decodes a JWT and returns its username and expiration time.
def decode_token_claims(token: str) -> tuple[str, int]:
    payload = jwt.decode(
        token,
        SECRET_KEY,
        algorithms=["HS256"],
        options={"require": ["exp"]},
    )

    username = payload.get("username")
    exp = payload.get("exp")
    if not isinstance(username, str) or not username:
        raise jwt.InvalidTokenError("Missing or invalid username")
    if not isinstance(exp, int):
        raise jwt.InvalidTokenError("Missing or invalid expiration")

    return username, exp


# Decodes a JWT and returns its username.
def decode_token(token: str) -> str:
    username, _ = decode_token_claims(token)
    return username
