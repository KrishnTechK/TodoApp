from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from database.sql.database import get_db
from core.authentication import decode_token
from models.UserDB import UserDB


## SECURITY SCHEMES

# Strict: token required
security = HTTPBearer()

# Optional: token optional (bootstrap admin)
security_optional = HTTPBearer(auto_error=False)

# STRICT AUTH (TOKEN REQUIRED)
async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    # Extract token
    token = credentials.credentials

    # Decode token
    payload = decode_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    # Get subject
    username = payload.get("sub")
    if not username:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload"
        )

    # Fetch user
    result = await db.execute(
        select(UserDB).where(UserDB.username == username)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    # Save user info for decorators
    request.state.user = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "role": user.role
    }

    return user

## OPTIONAL AUTH (BOOTSTRAP ADMIN)
async def get_current_user_optional(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security_optional),
    db: AsyncSession = Depends(get_db)
):
    # No token → allowed
    if not credentials:
        return None

    payload = decode_token(credentials.credentials)
    if not payload:
        return None

    username = payload.get("sub")
    if not username:
        return None

    result = await db.execute(
        select(UserDB).where(UserDB.username == username)
    )
    user = result.scalar_one_or_none()

    if user:
        request.state.user = {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role
        }
    
    request.state.user = user

    return user
